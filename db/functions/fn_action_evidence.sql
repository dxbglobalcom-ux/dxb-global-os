create or replace function os.fn_action_evidence(proposal os.action_requests) returns table (
  issue pg_catalog.text, manifest_hash pg_catalog.text, screening_id pg_catalog.uuid, ruling_at pg_catalog.int8, evidence_hash pg_catalog.text)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
declare
  maker pg_catalog.record;
  policy os.completion_profiles%rowtype;
  needed pg_catalog.text[];
  checks pg_catalog.text;
  reading pg_catalog.record;
  gates pg_catalog.text;
  reviewed pg_catalog.record;
  corrections pg_catalog.text;
  executions pg_catalog.text;
begin
  -- The gate freezes one exact output, never a later version of its name.
  issue := 'version';
  select a.part_id, a.run_id, a.name, a.hash, a.made_by, v.checked, p.status_event_id, p.rule,
         (select pg_catalog.max(e.number) from os.desk_entries e
           where e.job_id = a.job_id and e.part_id = a.part_id and e.kind = 'spec') as spec
    into maker
    from os.fn_artifacts(proposal.job_id) v
    join os.artifacts a on a.job_id = proposal.job_id and a.number = v.number
    join os.parts p on p.id = a.part_id
   where v.number = proposal.artifact and v.in_force;
  if not found then return next; return; end if;
  manifest_hash := maker.hash;
  issue := 'quality';
  if maker.checked is distinct from 'passed' or maker.spec is null then return next; return; end if;

  select p.* into policy from os.job_completion_terms t
    join os.completion_profiles p on p.id = t.profile_id
   where t.job_id = proposal.job_id and p.trial in ('site', 'client_program') and p.acceptance
     and (proposal.purpose = 'sample' or p.final);
  if not found or maker.rule is distinct from (case when policy.trial = 'client_program' then 'program.build'
                       when proposal.purpose = 'sample' then 'site.merge' else 'final.build' end)
    then return next; return; end if;
  select pg_catalog.array_agg(t.rule) into needed from pg_catalog.unnest(policy.check_rules) t(rule)
   where (t.rule = 'final.check') = (proposal.purpose = 'final');
  if needed is null then return next; return; end if;
  checks := os.fn_action_checks(proposal, maker.part_id, needed);
  if checks is null then return next; return; end if;

  -- Only the latest successful checker can publish an execution for
  -- the case bound to these exact producer instructions.
  if policy.trial = 'client_program' then
    select os.fn_action_frame(array['executions', pg_catalog.count(*)::pg_catalog.text]) ||
           pg_catalog.string_agg(os.fn_action_frame(array[x.case_id::pg_catalog.text,
             x.call_id::pg_catalog.text, x.actual_hash]), '' order by x.call_id)
      into executions from os.program_inputs i
      join os.program_executions x on x.job_id = i.job_id and x.spec = i.spec and x.case_id = i.case_id
      join os.parts p on p.id = x.part_id and p.rule = 'program.check' and p.status = 'done'
      join os.part_dependencies d on d.needs_id = p.id and d.part_id = proposal.part_id
      join os.artifact_checks c on c.run_id = x.run_id and c.artifact = x.artifact and c.passed
     where i.job_id = proposal.job_id and i.spec = maker.spec and i.purpose = 'check'
       and x.artifact = proposal.artifact and x.manifest_hash = maker.hash and x.matched
       and x.run_id = (select r.id from os.runs r where r.part_id = p.id order by r.number desc limit 1);
    if executions is null then return next; return; end if;
  else
    executions := os.fn_action_frame(array['executions', '0']);
  end if;

  issue := 'screen';
  if not exists (
    select 1 from os.parts p
      join os.screenings s on s.part_id = p.id and s.subject = 'order'
      left join os.screening_answers a on a.screening_id = s.id
     where p.job_id = proposal.job_id and p.rule = 'halal.screen' and p.status = 'done'
       and s.run_id = (select r.id from os.runs r where r.part_id = p.id order by r.number desc limit 1)
       and (s.answer = 'passed' or a.allowed)
  ) then return next; return; end if;
  select s.id, s.ruling_at, s.part_id, s.run_id, p.status_event_id into reading
    from os.delivery_reads b
    join os.screenings s on s.run_id = b.run_id and s.subject = 'delivery'
    left join os.screening_answers a on a.screening_id = s.id
    join os.parts p on p.id = b.part_id and p.rule = 'delivery.screen' and p.status = 'done'
    join os.part_dependencies d on d.part_id = proposal.part_id and d.needs_id = b.part_id
    join os.part_dependencies m on m.part_id = b.part_id and m.needs_id = maker.part_id
    join os.runs r on r.id = b.run_id and r.outcome = 'done'
   where b.substantive and b.job_id = proposal.job_id and b.artifact = proposal.artifact and b.manifest_hash = maker.hash
     and b.ordinal = (select pg_catalog.max(x.ordinal) from os.delivery_reads x
                       where x.job_id = b.job_id and x.artifact = b.artifact)
     and not exists (select 1 from os.delivery_faults f
                      where f.job_id = b.job_id and f.artifact = b.artifact and f.ordinal >= b.ordinal)
     and s.ruling_at = (select pg_catalog.max(x.number) from os.rulings x)
     and (s.answer = 'passed' or a.allowed)
     and s.screened_by <> proposal.requested_by and s.screened_by = b.reader_id
     and not exists (select 1 from os.artifacts x where x.job_id = b.job_id and x.name = maker.name
                       and x.made_by = s.screened_by)
     and not exists (select 1 from os.runs x where x.part_id = b.part_id and x.number > r.number)
     and not exists (
       select 1 from os.screenings other left join os.screening_answers ans on ans.screening_id = other.id
        where other.job_id = b.job_id and other.artifact = b.artifact and other.ruling_at = s.ruling_at
          and (other.answer = 'refused' or (other.answer = 'asked' and ans.allowed is not true))
     );
  if not found then return next; return; end if;
  screening_id := reading.id;
  ruling_at := reading.ruling_at;

  issue := 'corrections';
  if array(select c.correction_id from os.fn_open_corrections(proposal.job_id) c order by c.correction_id)
     <> array(select i.correction_id from os.correction_inputs i
               where i.job_id = proposal.job_id and i.spec = maker.spec order by i.correction_id)
    then return next; return; end if;
  select os.fn_action_frame(array['corrections', pg_catalog.count(*)::pg_catalog.text]) ||
         coalesce(pg_catalog.string_agg(os.fn_action_frame(array[c.id::pg_catalog.text,
           c.sending::pg_catalog.text, c.digest, i.spec::pg_catalog.text]), '' order by c.id), '')
    into corrections from os.correction_inputs i join os.job_corrections c on c.id = i.correction_id
   where i.job_id = proposal.job_id and i.spec = maker.spec;

  issue := 'choice';
  gates := os.fn_action_gates(proposal, maker.part_id, maker.spec, policy.choice);
  if gates is null then return next; return; end if;
  select * into strict reviewed from os.fn_action_desk(proposal);
  issue := reviewed.issue;
  if issue is not null then return next; return; end if;

  if proposal.purpose = 'final' then
    issue := 'no_result';
    if not exists (
      select 1 from os.desk_entries e
       where e.job_id = proposal.job_id and e.run_id = proposal.run_id and e.kind = 'result'
         and not e.closes and not exists (
           select 1 from os.desk_entries n where n.job_id = e.job_id and n.replaces = e.number
         )
    ) or exists (
      select 1 from os.parts p where p.job_id = proposal.job_id and p.id <> proposal.part_id
        and (p.status not in ('done', 'failed') or (p.mandatory and p.status <> 'done'))
    ) then return next; return; end if;
  end if;
  issue := null;
  evidence_hash := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
    reviewed.proof || gates || os.fn_action_frame(array['work', '1', maker.part_id::pg_catalog.text,
      maker.run_id::pg_catalog.text, maker.status_event_id::pg_catalog.text]) || checks ||
    os.fn_action_frame(array['reading', '1', reading.part_id::pg_catalog.text, reading.run_id::pg_catalog.text,
      reading.status_event_id::pg_catalog.text, reading.id::pg_catalog.text, reading.ruling_at::pg_catalog.text]) ||
    corrections || executions, 'UTF8')), 'hex');
  return next;
end
$door$;
revoke all on function os.fn_action_evidence(os.action_requests) from public;
comment on function os.fn_action_evidence(os.action_requests) is 'door of doors: compute one ordered proof for proposal, decision and dispatch from the same standing facts';
