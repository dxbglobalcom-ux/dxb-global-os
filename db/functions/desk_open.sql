-- A worker may inspect even a superseded entry. Show the next link, not the
-- last, so it can follow every correction. A check sees only its own history.
create or replace function os.desk_open(run pg_catalog.uuid, entry pg_catalog.int4) returns table (
  kind pg_catalog.text, part pg_catalog.uuid, from_part pg_catalog.uuid, outcome pg_catalog.text,
  stands pg_catalog.bool, written_at pg_catalog.timestamptz, headline pg_catalog.text, body pg_catalog.text,
  replaces pg_catalog.int4, replaced_by pg_catalog.int4, closes pg_catalog.bool,
  inputs pg_catalog.int4[], places pg_catalog.text[], reasons pg_catalog.text[], desk_at pg_catalog.int4,
  artifacts pg_catalog.int4[])
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  opener pg_catalog.uuid;
  parent pg_catalog.uuid;
  child  pg_catalog.uuid;
  input_cost pg_catalog.int4;
begin
  if desk_open.run is null or desk_open.entry is null or desk_open.entry < 1 then
    raise exception 'os.desk_open: name a run and a positive entry number' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.desk_open: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.desk_open: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Job and opener are fixed. Refuse a foreign run before waiting for either row.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = desk_open.run;
  if not found then
    raise exception 'os.desk_open: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.desk_open: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    select a.part into strict child from os.fn_run_may_act(desk_open.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.desk_open:');
  end;

  -- Keep the result test identical in all three readings. A later run can finish
  -- without ever replacing the earlier result.
  select e.kind, e.part_id, e.from_part_id, e.written_at, e.headline, e.body, e.replaces,
         (select s.number from os.desk_entries s where s.job_id = parent and s.replaces = e.number),
         e.closes,
             case when e.kind in ('result', 'handover') then r.outcome end as outcome,
             case when e.kind = 'result' then
               not e.closes and not exists (
                 select 1 from os.desk_entries s where s.job_id = parent and s.replaces = e.number
               ) and r.outcome is not distinct from 'done' and exists (
                 select 1 from os.parts p where p.job_id = parent and p.id = e.part_id and p.status = 'done'
               ) and not exists (
                 select 1 from os.runs later where later.job_id = parent and later.part_id = e.part_id
                  and later.number > r.number
               )
             end as stands
    into desk_open.kind, desk_open.part, desk_open.from_part, desk_open.written_at, desk_open.headline,
         desk_open.body, desk_open.replaces, desk_open.replaced_by, desk_open.closes, desk_open.outcome, desk_open.stands
    from os.desk_entries e left join os.runs r on r.job_id = parent and r.id = e.run_id
   where e.job_id = parent and e.number = desk_open.entry;
  if not found then
    raise exception 'os.desk_open: desk.no_such_entry: this desk has no such entry' using errcode = 'OS001';
  end if;
  if desk_open.kind = 'handover' and desk_open.part <> child and exists (
    select 1 from os.parts p where p.job_id = parent and p.id = child and p.kind in ('check', 'walk')
  ) then
    raise exception 'os.desk_open: desk.not_yours: a check cannot read another part''s handover' using errcode = 'OS001';
  end if;

  select pg_catalog.array_agg(i.entry order by i.number), pg_catalog.array_agg(i.place order by i.number),
         pg_catalog.array_agg(i.why order by i.number), pg_catalog.array_agg(i.artifact order by i.number),
         coalesce(pg_catalog.sum(80 + coalesce(pg_catalog.char_length(i.place), 0) + pg_catalog.char_length(i.why)), 0)
    into desk_open.inputs, desk_open.places, desk_open.reasons, desk_open.artifacts, input_cost
    from os.desk_inputs i where i.job_id = parent and i.spec = desk_open.entry and desk_open.kind = 'spec';
  select pg_catalog.max(e.number) into desk_open.desk_at from os.desk_entries e where e.job_id = parent;
  insert into os.desk_reads (job_id, part_id, run_id, what, desk_at, entries, characters, entry, read_at)
  values (parent, child, desk_open.run, 'entry', desk_open.desk_at, 1,
          80 + pg_catalog.char_length(desk_open.headline) + coalesce(pg_catalog.char_length(desk_open.body), 0) + input_cost,
          desk_open.entry, pg_catalog.clock_timestamp());
  return next;
end
$door$;
revoke all on function os.desk_open(pg_catalog.uuid, pg_catalog.int4) from public;
grant execute on function os.desk_open(pg_catalog.uuid, pg_catalog.int4) to os_engine;
comment on function os.desk_open(pg_catalog.uuid, pg_catalog.int4) is 'door: open one numbered entry with its original words and ordered inputs';
