-- Starting twice must give two different lives, even when neither session saw an engine.
-- A restart keeps all the looks already counted. Time away adds none.
create or replace function os.engine_start() returns pg_catalog.int8
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  started pg_catalog.timestamptz;
  current_life pg_catalog.int8;
begin
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.engine_start: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.engine_start: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  started := pg_catalog.clock_timestamp();
  insert into os.engines (principal_id, life, looks, started_at, looked_at)
  values (service, 1, 0, started, started)
  on conflict (principal_id) do nothing;
  if found then
    return 1;
  end if;

  -- Take the time after the last start or sweep lets go.
  perform e.principal_id from os.engines e where e.principal_id = service for no key update;
  started := pg_catalog.clock_timestamp();
  update os.engines e set life = e.life + 1, started_at = started, looked_at = started
   where e.principal_id = service
   returning e.life into current_life;
  return current_life;
end
$door$;
revoke all on function os.engine_start() from public;
grant execute on function os.engine_start() to os_engine;
comment on function os.engine_start() is 'door: begin a new life of the engine and return its number';
