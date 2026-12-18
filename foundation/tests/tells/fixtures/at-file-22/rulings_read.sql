-- Return the number of the whole reading with every ruling, even if the
-- last change was to a ruling this worker cannot see.
create or replace function os.rulings_read(run pg_catalog.uuid) returns table (
  ruling_at pg_catalog.int8, key pg_catalog.text, version pg_catalog.int4, covers pg_catalog.text,
  refuses pg_catalog.bool, marked pg_catalog.bool)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  opener  pg_catalog.uuid;
  parent  pg_catalog.uuid;
  child   pg_catalog.uuid;
  own_work pg_catalog.bool;
begin
  if rulings_read.run is null then
    raise exception 'os.rulings_read: name a run' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.rulings_read: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.rulings_read: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Only these two facts are fixed before the waits. A foreign run never holds the job.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = rulings_read.run;
  if not found then
    raise exception 'os.rulings_read: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.rulings_read: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    select a.part into strict child from os.fn_run_may_act(rulings_read.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.rulings_read:');
  end;

  if not exists (select 1 from os.parts p where p.id = child and p.rule = 'halal.screen') then
    raise exception 'os.rulings_read: screen.other_part: only the screening part may act here' using errcode = 'OS001';
  end if;
  select j.own into strict own_work from os.jobs j where j.id = parent;

  -- Both stable functions see the same versions, even across a signing.
  return query
    with marks as (
      select m.ruling_at, m.rulings
        from os.fn_screen(array(select t.words from os.fn_order_texts(parent) t), own_work) m
    )
    select (select m.ruling_at from marks m), r.key, r.version, r.covers, r.refuses,
           r.id in (select pg_catalog.unnest(m.rulings) from marks m)
      from os.fn_rulings_in_force() r
     where r.reach in ('all', case when own_work then 'own' else 'client' end)
     order by r.key collate pg_catalog."C";
  if not found then
    raise exception 'os.rulings_read: screen.no_rulings: no ruling reaches this job' using errcode = 'OS001';
  end if;
end
$door$;
revoke all on function os.rulings_read(pg_catalog.uuid) from public;
grant execute on function os.rulings_read(pg_catalog.uuid) to os_engine;
comment on function os.rulings_read(pg_catalog.uuid) is 'door: give the screening worker only the rulings that reach this job';
