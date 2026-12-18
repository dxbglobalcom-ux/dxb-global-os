create or replace function os.fn_action_checks(proposal os.action_requests, maker pg_catalog.uuid, rules pg_catalog.text[]) returns pg_catalog.text
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
declare
  proof pg_catalog.text;
begin
  -- All rounds define the obligation. Only checks of the current
  -- producer fulfil it. The sample and the final have separate gates.
  with direct as materialized (
    select p.id, p.rule, p.kind, p.seat_role_id, p.status_event_id, p.status,
           exists (select 1 from os.part_dependencies dep where dep.part_id = p.id and dep.needs_id = maker) as current_round
      from os.part_dependencies d join os.parts p on p.id = d.needs_id
     where d.part_id = proposal.part_id and p.mandatory and p.kind in ('check', 'walk')
       and p.rule not in ('delivery.screen', 'halal.screen')
  ), checks as materialized (
    select d.*, r.id as run_id
      from direct d cross join lateral (
        select x.id, x.outcome from os.runs x where x.part_id = d.id order by x.number desc limit 1
      ) r
      join os.artifact_checks c on c.run_id = r.id and c.job_id = proposal.job_id and c.artifact = proposal.artifact
      join os.artifacts v on v.job_id = c.job_id and v.number = c.artifact
     where d.current_round and d.status = 'done' and r.outcome = 'done' and c.passed and c.checked_by <> v.made_by
  )
  select os.fn_action_frame(array['checks', pg_catalog.count(*)::pg_catalog.text]) ||
         pg_catalog.string_agg(os.fn_action_frame(array[c.id::pg_catalog.text, c.run_id::pg_catalog.text,
           c.status_event_id::pg_catalog.text]), '' order by c.id, c.run_id)
    into proof from checks c
   where not exists (
           select 1 from pg_catalog.unnest(rules) required(rule)
            where not exists (select 1 from checks x where x.rule = required.rule)
         ) and not exists (
           select 1 from direct d where not exists (
             select 1 from checks x where x.rule = d.rule and x.kind = d.kind and x.seat_role_id = d.seat_role_id
               and (not d.current_round or x.id = d.id)
           )
         ) and not exists (
           select 1 from os.part_dependencies dep join os.parts p on p.id = dep.part_id
            where dep.needs_id = maker and p.mandatory and p.kind in ('check', 'walk')
              and p.rule not in ('delivery.screen', 'halal.screen')
              and not exists (select 1 from checks x where x.id = p.id)
         );
  return proof;
end
$door$;
revoke all on function os.fn_action_checks(os.action_requests, pg_catalog.uuid, pg_catalog.text[]) from public;
comment on function os.fn_action_checks(os.action_requests, pg_catalog.uuid, pg_catalog.text[]) is 'door of doors: require complete independent checks for this producer against every direct rule and the pinned trial';
