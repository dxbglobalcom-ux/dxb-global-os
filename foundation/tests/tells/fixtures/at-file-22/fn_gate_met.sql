-- Look at the newest question first. A refusal or a question still open
-- leaves this gate unmet even when an earlier answer was yes.
create or replace function os.fn_gate_met(part pg_catalog.uuid) returns pg_catalog.int4
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select coalesce(c.picked, a.artifact)
    from (
      select q.id from os.asks q where q.part_id = $1 order by q.number desc limit 1
    ) latest
    left join os.choices c on c.ask_id = latest.id
    left join os.approvals a on a.ask_id = latest.id and a.approved
$door$;
revoke all on function os.fn_gate_met(pg_catalog.uuid) from public;
comment on function os.fn_gate_met(pg_catalog.uuid) is 'door of doors: give the version chosen or approved on the latest question of a gate';
