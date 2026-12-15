-- An overlapping call says nothing about which model it replaces. The worker must name
-- that attempt and it must have ended in this very run.
create or replace function os.attempt_start(run pg_catalog.uuid, model pg_catalog.uuid, replaces pg_catalog.uuid) returns pg_catalog.uuid
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  parent  pg_catalog.uuid;
  active_model pg_catalog.bool;
  made    pg_catalog.uuid;
begin
  if run is null or model is null then
    raise exception 'os.attempt_start: name a run and a model' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.attempt_start: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.attempt_start: the session has no principal' using errcode = 'insufficient_privilege';
  end if;
  -- Keep the rule and its explanation under the name the caller asked.
  begin
    select a.job into parent from os.fn_run_may_act(run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.attempt_start:');
  end;

  select m.status = 'active' into active_model from os.models m where m.id = model;
  if not found then
    raise exception 'os.attempt_start: the model has no row' using errcode = 'invalid_parameter_value';
  end if;
  if not active_model then
    raise exception 'os.attempt_start: run.model_not_active: the model cannot be used' using errcode = 'OS001';
  end if;
  if replaces is not null and not exists (
    select 1 from os.run_attempts a where a.id = replaces and a.run_id = run and a.ended_at is not null
  ) then
    raise exception 'os.attempt_start: name an ended attempt of this run' using errcode = 'invalid_parameter_value';
  end if;

  made := pg_catalog.gen_random_uuid();
  insert into os.run_attempts (id, run_id, model_id, replaces_id, started_at)
  values (made, run, model, replaces, pg_catalog.clock_timestamp());
  perform os.fn_look('os:job:' || parent::pg_catalog.text);
  return made;
end
$door$;
revoke all on function os.attempt_start(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid) from public;
grant execute on function os.attempt_start(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid) to os_engine;
comment on function os.attempt_start(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid) is 'door: begin a model call and return its id';
