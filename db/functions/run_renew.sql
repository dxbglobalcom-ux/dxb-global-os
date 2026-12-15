-- Only the worker beats. The sweep counts looks, so time asleep costs no part.
-- There is no job lock here and no broadcast for a beat.
create or replace function os.run_renew(run pg_catalog.uuid) returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
begin
  if run is null then
    raise exception 'os.run_renew: name a run' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.run_renew: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.run_renew: the session has no principal' using errcode = 'insufficient_privilege';
  end if;
  -- Keep the rule and its explanation under the name the caller asked.
  begin
    perform os.fn_run_may_act(run);
  exception when sqlstate 'OS001' or invalid_parameter_value then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.run_renew:');
  end;

  update os.runs r set renewed_at = pg_catalog.clock_timestamp(), renewed_look = e.looks
    from os.engines e where r.id = run and e.principal_id = service;
end
$door$;
revoke all on function os.run_renew(pg_catalog.uuid) from public;
grant execute on function os.run_renew(pg_catalog.uuid) to os_engine;
comment on function os.run_renew(pg_catalog.uuid) is 'door: record the beat of a worker that may still act';
