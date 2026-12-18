-- The private argument to the two transition doors is evidence, never authority.
-- It names the exact request that just finished its own owner's run.
create or replace function os.fn_request_witness(request pg_catalog.uuid, part pg_catalog.uuid, run pg_catalog.uuid,
  actor pg_catalog.uuid, purpose pg_catalog.text) returns pg_catalog.bool
  language sql security definer set search_path = pg_catalog, pg_temp
as $door$
  select exists (
    select 1 from os.action_requests q
      join os.parts p on p.id = q.part_id
      join os.jobs j on j.id = q.job_id
      join os.runs r on r.id = q.run_id
      join os.engines e on e.principal_id = r.opened_by and e.life = r.life
      join os.principals s on s.id = q.requested_by and s.agent_id = r.agent_id
      join os.agents a on a.id = s.agent_id and a.status = 'active'
     where q.id = $1 and q.part_id = $2 and q.run_id = $3 and q.requested_by = $4
       and q.purpose = $5 and q.effect = 'delivery' and j.status = 'working'
       and r.opened_by = os.fn_actor() and s.id = j.owner_id and p.agent_id = s.agent_id
       and p.rule = case $5 when 'sample' then 'client.approval' when 'final' then 'delivery.final' end
       and os.fn_current_fact(q.xmin, q.requested_at)
  )
$door$;
revoke all on function os.fn_request_witness(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text) from public;
comment on function os.fn_request_witness(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text) is 'door of doors: bind a private delivery end to this run and transaction';
