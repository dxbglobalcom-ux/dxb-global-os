create or replace function os.fn_action_worker(run pg_catalog.uuid) returns pg_catalog.uuid
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid := os.fn_actor();
  parent pg_catalog.uuid;
  opener pg_catalog.uuid;
begin
  if service is null then
    raise exception 'os.fn_action_worker: the session has no principal' using errcode = '42501';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.fn_action_worker: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = $1;
  if not found then
    raise exception 'os.fn_action_worker: name an existing run' using errcode = '22023';
  end if;
  if opener <> service then
    raise exception 'os.fn_action_worker: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  return parent;
end
$door$;
revoke all on function os.fn_action_worker(pg_catalog.uuid) from public;
comment on function os.fn_action_worker(pg_catalog.uuid) is 'door of doors: check the fixed run opener before holding the job for an action or a read';
