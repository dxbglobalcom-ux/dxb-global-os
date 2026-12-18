create or replace function os.actions_read(run pg_catalog.uuid) returns table (
  request pg_catalog.uuid, part pg_catalog.uuid, effect pg_catalog.text, purpose pg_catalog.text, artifact pg_catalog.int4, manifest_hash pg_catalog.text,
  action_hash pg_catalog.text, previous pg_catalog.uuid, status pg_catalog.text, reason pg_catalog.text, sent_at pg_catalog.timestamptz)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  parent pg_catalog.uuid;
begin
  begin
    parent := os.fn_action_worker($1);
    perform 1 from os.fn_run_may_act($1);
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.regexp_replace(sqlerrm, '^os[.](fn_run_may_act|fn_action_worker):', 'os.actions_read:');
  end;
  return query
    select a.id, a.part_id, a.effect, a.purpose, a.artifact, a.manifest_hash, a.action_hash, a.previous,
           os.fn_action_status(a.id), v.reason, r.sent_at
      from os.action_requests a
      left join os.action_voids v on v.request_id = a.id
      left join os.delivery_receipts r on r.request_id = a.id
     where a.job_id = parent order by a.number;
end
$door$;
revoke all on function os.actions_read(pg_catalog.uuid) from public;
grant execute on function os.actions_read(pg_catalog.uuid) to os_engine;
comment on function os.actions_read(pg_catalog.uuid) is 'door: list the outward history visible to a current worker without contact or client text';
