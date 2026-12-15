-- A worker may report only its own answer or a seat that broke. Unlike a new act, an end
-- must still close the run if the job ended or the agent lost authority while it worked.
create or replace function os.run_end(run pg_catalog.uuid, outcome pg_catalog.text) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  parent  pg_catalog.uuid;
  holder  pg_catalog.uuid;
  current_run pg_catalog.bool;
  became  pg_catalog.text;
  recorded pg_catalog.text;
begin
  if run is null or run_end.outcome is null or run_end.outcome not in ('done', 'failed', 'broken') then
    raise exception 'os.run_end: name a run and a valid worker outcome' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.run_end: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.run_end: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Read only the fixed job key before both locks. A renewal can hold the run
  -- while a new engine starts, so even the life must be read after the second wait.
  select r.job_id into parent from os.runs r where r.id = run;
  if not found then
    raise exception 'os.run_end: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  perform r.id from os.runs r where r.id = run for no key update;

  select r.opened_by, r.ended_at is null and r.life = e.life into holder, current_run
    from os.runs r join os.engines e on e.principal_id = r.opened_by where r.id = run;
  if holder <> service then
    raise exception 'os.run_end: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  if not current_run then
    raise exception 'os.run_end: run.not_current: the run or its engine has ended' using errcode = 'OS001';
  end if;

  select e.ended_as, e.became into strict recorded, became from os.fn_run_over(run, run_end.outcome) e;
  if recorded in ('job_ended', 'withdrawn') then
    return recorded;
  end if;
  return became;
end
$door$;
revoke all on function os.run_end(pg_catalog.uuid, pg_catalog.text) from public;
grant execute on function os.run_end(pg_catalog.uuid, pg_catalog.text) to os_engine;
comment on function os.run_end(pg_catalog.uuid, pg_catalog.text) is 'door: end a worker’s run and say what became of its part or why the answer was set aside';
