-- A tool is given to the role of the part, including where the engine works without an agent.
-- Its use belongs to the whole run, which can span several model calls.
create or replace function os.call_start(run pg_catalog.uuid, tool pg_catalog.uuid, artifact pg_catalog.int4 default null) returns pg_catalog.uuid
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  parent  pg_catalog.uuid;
  child   pg_catalog.uuid;
  made    pg_catalog.uuid;
begin
  if run is null or tool is null then
    raise exception 'os.call_start: name a run and a tool' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.call_start: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.call_start: the session has no principal' using errcode = 'insufficient_privilege';
  end if;
  -- Keep the rule and its explanation under the name the caller asked.
  begin
    select a.job, a.part into parent, child from os.fn_run_may_act(run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.call_start:');
  end;

  if not exists (select 1 from os.tools t where t.id = tool) then
    raise exception 'os.call_start: the tool has no row' using errcode = 'invalid_parameter_value';
  end if;
  if not exists (
    select 1 from os.parts p join os.seat_role_tools g on g.seat_role_id = p.seat_role_id
     where p.id = child and g.tool_id = tool
  ) then
    raise exception 'os.call_start: run.tool_not_given: this role cannot use the tool' using errcode = 'OS001';
  end if;

  -- A maker may measure its own work before the run ends.
  if call_start.artifact is not null and not exists (
    select 1 from os.artifacts v where v.job_id = parent and v.number = call_start.artifact
  ) then
    raise exception 'os.call_start: artifact.no_such: this job has no such version' using errcode = 'OS001';
  end if;

  made := pg_catalog.gen_random_uuid();
  insert into os.tool_calls (id, run_id, tool_id, started_at, job_id, artifact)
  values (made, run, tool, pg_catalog.clock_timestamp(),
          case when call_start.artifact is not null then parent end, call_start.artifact);
  perform os.fn_look('os:job:' || parent::pg_catalog.text);
  return made;
end
$door$;
revoke all on function os.call_start(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4) from public;
grant execute on function os.call_start(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4) to os_engine;
comment on function os.call_start(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.int4) is 'door: begin a tool call and return its id';
