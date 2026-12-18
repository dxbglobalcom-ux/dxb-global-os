-- A received version remains the client's result if a different part
-- later publishes a newer version. Withdrawing the producer's own run,
-- its checks or its reading is a different matter.
create or replace function os.fn_completion_delivery(proposal os.action_requests, policy os.completion_profiles)
  returns pg_catalog.bool
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  maker pg_catalog.uuid;
  instructions pg_catalog.int4;
  quality pg_catalog.text[];
begin
  select a.part_id, e.number into maker, instructions from os.artifacts a
    join os.runs r on r.id = a.run_id and r.outcome = 'done'
    join os.parts p on p.id = a.part_id and p.status = 'done'
    join os.desk_entries e on e.job_id = a.job_id and e.part_id = p.id and e.kind = 'spec' and not e.closes
   where a.job_id = proposal.job_id and a.number = proposal.artifact and a.hash = proposal.manifest_hash
     and p.rule = case when proposal.purpose = 'final' then 'final.build'
                       when policy.trial = 'site' then 'site.merge' else 'program.build' end
     and not exists (select from os.runs later where later.part_id = p.id and later.number > r.number)
     and not exists (select from os.desk_entries later where later.job_id = a.job_id and later.replaces = e.number)
     and e.written_at <= r.claimed_at;
  if not found or not exists (
    select from os.delivery_receipts s
      join os.releases a on a.request_id = s.request_id and a.approved
      join os.parts gate on gate.id = s.part_id and gate.status = 'done' and gate.mandatory
     where s.request_id = proposal.id and a.action_hash = proposal.action_hash
       and gate.rule = case when proposal.purpose = 'sample' then 'client.approval' else 'delivery.final' end
       and not exists (select from os.action_voids v where v.request_id = s.request_id)
  ) then return false; end if;
  if not exists (
    select from os.screenings s join os.delivery_reads b on b.run_id = s.run_id and b.substantive
      join os.parts p on p.id = s.part_id and p.rule = 'delivery.screen' and p.status = 'done'
      join os.runs r on r.id = s.run_id and r.outcome = 'done'
      left join os.screening_answers a on a.screening_id = s.id
     where s.id = proposal.screening_id and s.subject = 'delivery' and (s.answer = 'passed' or a.allowed)
       and not exists (select from os.runs later where later.part_id = p.id and later.number > r.number)
       and exists (select from os.part_dependencies d where d.part_id = p.id and d.needs_id = maker)
       and exists (select from os.part_dependencies d where d.part_id = proposal.part_id and d.needs_id = p.id)
  ) or not exists (
    select from os.fn_artifacts(proposal.job_id) v where v.number = proposal.artifact and v.checked = 'passed'
  ) then return false; end if;
  quality := array(select c.rule from pg_catalog.unnest(policy.check_rules) c(rule)
                    where (c.rule = 'final.check') = (proposal.purpose = 'final'));
  if pg_catalog.cardinality(quality) = 0 or os.fn_action_checks(proposal, maker, quality) is null
     or os.fn_action_gates(proposal, maker, instructions, policy.choice) is null then
    return false;
  end if;
  if proposal.purpose = 'final' and not exists (
    select from os.desk_entries e where e.job_id = proposal.job_id and e.run_id = proposal.run_id
       and e.kind = 'result' and not e.closes and not exists (
         select from os.desk_entries later where later.job_id = e.job_id and later.replaces = e.number)
  ) then return false; end if;
  return true;
end
$door$;
revoke all on function os.fn_completion_delivery(os.action_requests, os.completion_profiles) from public;
comment on function os.fn_completion_delivery(os.action_requests, os.completion_profiles)
  is 'door of doors: verify a received version against its own producer, checks, screening and inputs';
