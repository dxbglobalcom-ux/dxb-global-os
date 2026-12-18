-- Only the sweep calls this door after locking one candidate. Re-read
-- everything that can change under that lock. An ineligible job must
-- leave the sweep free to inspect its next candidate.
create or replace function os.fn_job_complete(job pg_catalog.uuid, actor pg_catalog.uuid) returns pg_catalog.bool
  language plpgsql security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
declare
  policy os.completion_profiles;
  sample os.action_requests;
  delivered os.action_requests;
  accepted_ask pg_catalog.uuid;
  checked_call pg_catalog.uuid;
  used_call pg_catalog.uuid;
  version_number pg_catalog.int4;
  manifest pg_catalog.text;
  instructions pg_catalog.int4;
begin
  if $2 is null or $2 is distinct from os.fn_actor() then
    raise exception 'os.fn_job_complete: the engine must act as itself' using errcode = 'insufficient_privilege';
  end if;
  select f.* into policy from os.jobs j
    join os.job_completion_terms t on t.job_id = j.id
    join os.completion_profiles f on f.id = t.profile_id
   where j.id = $1 and j.status = 'working' and j.own = (f.trial = 'internal_program')
     and not exists (select from os.job_completions c where c.job_id = j.id)
   for no key update of j skip locked;
  if not found then return false; end if;

  if exists (
    select from os.parts p where p.job_id = $1 and
      (p.status not in ('done','failed') or (p.mandatory and p.status <> 'done') or p.request_id is not null)
  ) or exists (
    select from os.runs r where r.job_id = $1 and r.ended_at is null
  ) or exists (
    select from pg_catalog.unnest(policy.required_rules) n(rule) where not exists (
      select from os.parts p where p.job_id = $1 and p.rule = n.rule and p.origin = 'class' and p.mandatory
                              and p.status = 'done')
  ) then return false; end if;

  if os.fn_reply_pending($1) or exists (select from os.fn_open_corrections($1)) or exists (
    select from os.action_requests r where r.job_id = $1
       and (os.fn_action_status(r.id) in ('sent','not_sent','rejected','void')) is not true
  ) or exists (
    select from os.asks q where q.job_id = $1
       and not exists (select from os.choices c where c.ask_id = q.id)
       and not exists (select from os.approvals a where a.ask_id = q.id)
  ) or exists (
    select from os.screenings s where s.job_id = $1 and s.answer = 'asked'
       and not exists (select from os.screening_answers a where a.screening_id = s.id)
  ) or not exists (
    select from os.parts p join os.screenings s on s.part_id = p.id and s.subject = 'order'
      left join os.screening_answers a on a.screening_id = s.id
     where p.job_id = $1 and p.rule = 'halal.screen' and p.status = 'done'
       and s.run_id = (select r.id from os.runs r where r.part_id = p.id order by r.number desc limit 1)
       and (s.answer = 'passed' or a.allowed)
  ) then return false; end if;

  if policy.trial = 'internal_program' then
    -- This path needs the effective program, its independent pass and
    -- a second successful execution on the recipient's own fixture.
    select x.artifact, x.manifest_hash, x.spec, x.call_id into version_number, manifest, instructions, used_call
      from os.program_executions x
      join os.fn_artifacts($1) v on v.number = x.artifact and v.in_force and v.checked = 'passed'
      join os.desk_entries e on e.job_id = x.job_id and e.number = x.spec and e.part_id = v.part
     where x.job_id = $1 and x.purpose = 'use' and x.actor_id = policy.recipient_id and x.matched
       and not exists (select from os.desk_entries later where later.job_id = $1 and later.replaces = e.number)
       and x.call_id = os.fn_program_pass($1, x.artifact, x.spec, 'use')
     order by x.artifact desc limit 1;
    if not found then return false; end if;
    checked_call := os.fn_program_pass($1, version_number, instructions, 'check');
    if checked_call is null or not exists (
      select from os.program_executions c
        join os.program_executions u on u.call_id = used_call
        join os.runs r on r.id = c.run_id join os.tool_calls t on t.id = u.call_id
        join os.part_dependencies d on d.part_id = u.part_id and d.needs_id = c.part_id
       where c.call_id = checked_call and c.actor_id <> u.actor_id and r.ended_at <= t.started_at
    ) then return false; end if;
  else
    -- Select the newest confirmed sample before asking whether that
    -- exact sending has been answered. Never fall back to an older yes.
    select q.* into sample from os.action_requests q join os.delivery_receipts s on s.request_id = q.id
     where q.job_id = $1 and q.purpose = 'sample' order by q.number desc limit 1;
    if not found then return false; end if;
    select q.id into accepted_ask from os.asks q join os.approvals a on a.ask_id = q.id
     where q.sending = sample.id and a.artifact = sample.artifact and a.approved
       and os.fn_gate_met(q.part_id) = a.artifact;
    if not found or os.fn_completion_delivery(sample, policy) is not true then return false; end if;
    if policy.final then
      select q.* into delivered from os.action_requests q join os.delivery_receipts s on s.request_id = q.id
       where q.job_id = $1 and q.purpose = 'final' and q.number > sample.number order by q.number desc limit 1;
      if not found or os.fn_completion_delivery(delivered, policy) is not true then return false; end if;
    else
      delivered := sample;
    end if;
    version_number := delivered.artifact;
    manifest := delivered.manifest_hash;
    if policy.trial = 'client_program' then
      select e.number into instructions from os.desk_entries e join os.artifacts v
        on v.job_id = e.job_id and v.part_id = e.part_id
       where e.job_id = $1 and e.kind = 'spec' and v.number = version_number
         and not exists (select from os.desk_entries later where later.job_id = $1 and later.replaces = e.number);
      checked_call := os.fn_program_pass($1, version_number, instructions, 'check');
      if checked_call is null then return false; end if;
    end if;
  end if;

  insert into os.job_completions
    (job_id, company_id, artifact, manifest_hash, kind, sending, ask_id, check_call, use_call, actor_id, completed_at)
  values
    ($1, policy.company_id, version_number, manifest, policy.settlement, delivered.id, accepted_ask,
     checked_call, used_call, $2, pg_catalog.clock_timestamp());
  if policy.acceptance then perform os.job_transition($1, 'delivered', $2, null, null); end if;
  perform os.job_transition($1, 'closed', $2, null, null);
  notify os_wake;
  return true;
end
$door$;
revoke all on function os.fn_job_complete(pg_catalog.uuid, pg_catalog.uuid) from public;
comment on function os.fn_job_complete(pg_catalog.uuid, pg_catalog.uuid)
  is 'door of doors: prove and complete a configured job in a single sweep transaction';
