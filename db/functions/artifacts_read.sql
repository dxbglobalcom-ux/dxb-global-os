-- Hold the job while reading the versions so that an end cannot pass this reader.
create or replace function os.artifacts_read(run pg_catalog.uuid) returns table (
  number pg_catalog.int4, name pg_catalog.text, version pg_catalog.int4, about pg_catalog.text,
  hash pg_catalog.text, part pg_catalog.uuid, made_by pg_catalog.uuid, in_force pg_catalog.bool,
  latest pg_catalog.int4, checked pg_catalog.text, chosen pg_catalog.bool, approved pg_catalog.bool)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  opener  pg_catalog.uuid;
  parent  pg_catalog.uuid;
begin
  if artifacts_read.run is null then
    raise exception 'os.artifacts_read: name a run' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.artifacts_read: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.artifacts_read: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Only these two facts are fixed before the waits. A foreign run never holds the job.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = artifacts_read.run;
  if not found then
    raise exception 'os.artifacts_read: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.artifacts_read: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    perform a.part from os.fn_run_may_act(artifacts_read.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.artifacts_read:');
  end;
  return query select v.* from os.fn_artifacts(parent) v order by v.number;
end
$door$;
revoke all on function os.artifacts_read(pg_catalog.uuid) from public;
grant execute on function os.artifacts_read(pg_catalog.uuid) to os_engine;
comment on function os.artifacts_read(pg_catalog.uuid) is 'door: list the versions of the current run’s job';
