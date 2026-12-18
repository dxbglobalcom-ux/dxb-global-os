create or replace function os.fn_action_check(proposal os.action_requests, stage pg_catalog.text) returns pg_catalog.text
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
declare
  disposition pg_catalog.text := os.fn_action_status(proposal.id);
  current_job os.jobs%rowtype;
  route pg_catalog.record;
  proof pg_catalog.record;
  decision pg_catalog.bool;
begin
  -- A receiver outcome always has precedence. In particular an
  -- interrupted effect cannot be voided because its route changed.
  if disposition in ('sent', 'not_sent', 'executing', 'unknown', 'void', 'rejected') then
    return disposition;
  end if;
  select j.* into strict current_job from os.jobs j where j.id = proposal.job_id;
  if current_job.status not in ('working', 'waiting') or exists (
    select 1 from os.action_requests x
     where x.effect = proposal.effect and x.line = proposal.line and x.previous = proposal.id
  ) then return 'job'; end if;
  if proposal.action_hash is distinct from os.fn_action_hash(proposal)
     or proposal.rule_revision <> 1 or proposal.class is distinct from os.fn_action_rule(proposal.effect)
     or proposal.handler <> 'test' or not exists (select 1 from os.action_handlers h where h.slug = proposal.handler)
    then return 'authority'; end if;
  select r.approved into decision from os.releases r where r.request_id = proposal.id;
  if stage = 'dispatch' and disposition = 'pending' then return 'pending'; end if;
  if stage <> 'dispatch' and disposition <> 'pending' then return disposition; end if;
  if stage = 'question' and (decision is not null or proposal.class <> 'gated') then return 'defer'; end if;
  if stage <> 'question' and proposal.class = 'gated' and decision is not true then return 'authority'; end if;
  if proposal.effect = 'probe' then
    if not exists (
      select 1 from os.parts p join os.runs r on r.part_id = p.id and r.id = proposal.run_id
       where p.id = proposal.part_id and p.origin = 'class' and p.rule = 'test.probe' and p.lane = 'machine'
         and p.agent_id is null and r.agent_id is null and proposal.requested_by = r.opened_by
    ) then return 'authority'; end if;
    return case when current_job.status = 'waiting' and current_job.waits_on <> 'need' then 'defer' else 'eligible' end;
  end if;

  if not exists (
    select 1 from os.delivery_accounts a
      join os.principals s on s.id = a.owner_id
      join os.parts p on p.id = proposal.part_id and p.agent_id = s.agent_id and p.seat_role_id = a.seat_role_id
      join os.runs r on r.id = proposal.run_id and r.agent_id = s.agent_id
     where a.company_id = proposal.company_id and a.client_id = proposal.client_id
       and a.owner_id = proposal.requested_by and a.owner_id = current_job.owner_id
       and p.origin = 'class' and p.mandatory and p.kind = 'work' and p.lane = 'seat'
       and ((proposal.purpose = 'sample' and p.rule = 'client.approval' and p.request_id = proposal.id
             and p.status = 'waiting' and r.outcome = 'paused')
         or (proposal.purpose = 'final' and p.rule = 'delivery.final' and p.status = 'done' and r.outcome = 'done'
             and not exists (select 1 from os.runs x where x.part_id = p.id and x.number > r.number)))
  ) then return 'job'; end if;
  select * into route from os.fn_action_route(proposal.job_id, pg_catalog.clock_timestamp());
  if not found or route.issue is not null or
     (route.client_id, route.deal_id, route.authority_id, route.contact_id, route.party_id,
      route.channel_id, route.use_id, route.endpoint_hash, route.destination_hash)
       is distinct from
     (proposal.client_id, proposal.deal_id, proposal.authority_id, proposal.contact_id, proposal.party_id,
      proposal.channel_id, proposal.use_id, proposal.endpoint_hash, proposal.destination_hash)
    then return 'authority'; end if;
  if os.fn_reply_pending(proposal.job_id) then return 'defer'; end if;
  select * into strict proof from os.fn_action_evidence(proposal);
  if proof.issue is not null then
    return case when proof.issue in ('version', 'screen', 'choice', 'check') then proof.issue
                when proof.issue = 'quality' then 'check' else 'desk' end;
  end if;
  if proof.manifest_hash is distinct from proposal.manifest_hash then return 'version'; end if;
  if proof.screening_id is distinct from proposal.screening_id or proof.ruling_at is distinct from proposal.ruling_at
    then return 'screen'; end if;
  if proof.evidence_hash is distinct from proposal.evidence_hash or exists (
    select 1 from os.part_dependencies d join os.parts p on p.id = d.needs_id
     where d.part_id = proposal.part_id and p.status <> 'done'
  ) then return 'desk'; end if;

  if stage <> 'dispatch' or current_job.waits_on = 'release' then
    if current_job.status <> 'waiting' or current_job.waits_on is distinct from 'release' or not exists (
      select 1 from os.events e where e.id = current_job.status_event_id and e.job_id = current_job.id
        and e.payload ->> 'request' = proposal.id::pg_catalog.text
    ) then return 'job'; end if;
  elsif current_job.status = 'waiting' and current_job.waits_on <> 'need' then
    return 'defer';
  end if;
  return 'eligible';
end
$door$;
revoke all on function os.fn_action_check(os.action_requests, pg_catalog.text) from public;
comment on function os.fn_action_check(os.action_requests, pg_catalog.text) is 'door of doors: evaluate the frozen request in one snapshot, with no locks or writes';
