-- The screening run gets the whole order, even when no ruling reaches it.
create or replace function os.order_read(run pg_catalog.uuid) returns table (
  place pg_catalog.int4, name pg_catalog.text, words pg_catalog.text)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  opener  pg_catalog.uuid;
  parent  pg_catalog.uuid;
  child   pg_catalog.uuid;
begin
  if order_read.run is null then
    raise exception 'os.order_read: name a run' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.order_read: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.order_read: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Only these two facts are fixed before the waits. A foreign run never holds the job.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = order_read.run;
  if not found then
    raise exception 'os.order_read: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.order_read: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    select a.part into strict child from os.fn_run_may_act(order_read.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.order_read:');
  end;

  if not exists (select 1 from os.parts p where p.id = child and p.rule = 'halal.screen') then
    raise exception 'os.order_read: screen.other_part: only the screening part may act here' using errcode = 'OS001';
  end if;
  return query select t.place, t.name, t.words from os.fn_order_texts(parent) t;
end
$door$;
revoke all on function os.order_read(pg_catalog.uuid) from public;
grant execute on function os.order_read(pg_catalog.uuid) to os_engine;
comment on function os.order_read(pg_catalog.uuid) is 'door: give the screening worker the original order in full';
