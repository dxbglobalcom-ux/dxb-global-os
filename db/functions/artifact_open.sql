-- An overtaken version can still be an input, identified by its number and hash.
create or replace function os.artifact_open(run pg_catalog.uuid, artifact pg_catalog.int4) returns table (hash pg_catalog.text, files pg_catalog.text)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  opener  pg_catalog.uuid;
  parent  pg_catalog.uuid;
begin
  if artifact_open.run is null or artifact_open.artifact is null then
    raise exception 'os.artifact_open: name a run and a version' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.artifact_open: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.artifact_open: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Only these two facts are fixed before the waits. A foreign run never holds the job.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = artifact_open.run;
  if not found then
    raise exception 'os.artifact_open: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.artifact_open: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    perform a.part from os.fn_run_may_act(artifact_open.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.artifact_open:');
  end;
  return query select v.hash, v.files from os.artifacts v
    where v.job_id = parent and v.number = artifact_open.artifact;
  if not found then
    raise exception 'os.artifact_open: artifact.no_such: this job has no such version' using errcode = 'OS001';
  end if;
end
$door$;
revoke all on function os.artifact_open(pg_catalog.uuid, pg_catalog.int4) from public;
grant execute on function os.artifact_open(pg_catalog.uuid, pg_catalog.int4) to os_engine;
comment on function os.artifact_open(pg_catalog.uuid, pg_catalog.int4) is 'door: give the hash and file list of one version on the current job';
