-- Return the number of the whole reading with every ruling, even if the
-- last change was to a ruling this worker cannot see.
create or replace function os.rulings_read(run pg_catalog.uuid, artifact pg_catalog.int4 default null,
  contents pg_catalog.bytea[] default null) returns table (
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
  acting pg_catalog.uuid;
  screen_rule pg_catalog.text;
  manifest pg_catalog.text;
  checked pg_catalog.record;
  bound pg_catalog.int8;
  revision pg_catalog.int8;
  hits pg_catalog.uuid[] := '{}';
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
    select a.part, a.actor into strict child, acting from os.fn_run_may_act(rulings_read.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.rulings_read:');
  end;

  select p.rule, j.own into strict screen_rule, own_work from os.parts p
    join os.jobs j on j.id = p.job_id where p.id = child;
  if screen_rule is null or screen_rule not in ('halal.screen', 'delivery.screen') then
    raise exception 'os.rulings_read: screen.other_part: only the screening part may act here' using errcode = 'OS001';
  end if;
  if (screen_rule = 'delivery.screen') <> (rulings_read.artifact is not null) or
     (rulings_read.artifact is null) <> (rulings_read.contents is null) or rulings_read.artifact < 1 then
    raise exception 'os.rulings_read: give a version and its bytes only for a delivery' using errcode = '22023';
  end if;
  if screen_rule = 'delivery.screen' then
    if exists (select from os.delivery_faults f where f.run_id = rulings_read.run) then
      raise exception 'os.rulings_read: screen.reported: this reading failed' using errcode = 'OS001';
    end if;
    manifest := os.fn_content_version(rulings_read.run, rulings_read.artifact, 'rulings_read');
    select b.ruling_at into bound from os.delivery_reads b where b.run_id = rulings_read.run;
    checked := os.fn_content_files(parent, rulings_read.artifact, rulings_read.contents, 'rulings_read');

    -- The shared lock on the signer keeps this revision in force.
    -- An opaque bundle has no fields to feed to the matcher.
    select pg_catalog.max(r.number) into revision from os.rulings r;
    if bound is not null and bound <> revision then
      raise exception 'os.rulings_read: screen.rulings_moved: use a fresh reading run' using errcode = 'OS001';
    end if;
    if pg_catalog.cardinality(checked.texts) > 0 then
      select m.rulings into strict hits from os.fn_screen(checked.texts, own_work) m;
    end if;
    return query
      select revision, r.key, r.version, r.covers, r.refuses, r.id = any(hits)
        from os.fn_rulings_in_force() r
       where r.reach in ('all', case when own_work then 'own' else 'client' end)
       order by r.key collate pg_catalog."C";
    if not found then
      raise exception 'os.rulings_read: screen.no_rulings: no ruling reaches this job' using errcode = 'OS001';
    end if;
    if bound is null then
      insert into os.delivery_reads (job_id, part_id, run_id, artifact, manifest_hash, ruling_at, reader_id,
                                     substantive, read_at, ordinal)
      values (parent, child, rulings_read.run, rulings_read.artifact, manifest, revision, acting,
              checked.substantive, pg_catalog.clock_timestamp(), os.fn_content_ordinal(parent));
    end if;
    return;
  end if;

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
revoke all on function os.rulings_read(pg_catalog.uuid, pg_catalog.int4, pg_catalog.bytea[]) from public;
grant execute on function os.rulings_read(pg_catalog.uuid, pg_catalog.int4, pg_catalog.bytea[]) to os_engine;
comment on function os.rulings_read(pg_catalog.uuid, pg_catalog.int4, pg_catalog.bytea[]) is 'door: give the screening worker only the rulings that reach this job';
