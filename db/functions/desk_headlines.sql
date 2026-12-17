-- A moving list resumes by entry number. Closing a line already seen cannot
-- move an unseen one behind the cursor. Bound both sides of the replacement
-- test so even a late page can start at its own place in the index.
-- Plan for this section and cursor. A generic plan slows pages on large desks while the job is locked.
create or replace function os.desk_headlines(run pg_catalog.uuid, section pg_catalog.text, after pg_catalog.int4)
  returns table (ordinal pg_catalog.int4, entry pg_catalog.int4, kind pg_catalog.text, part pg_catalog.uuid,
    headline pg_catalog.text, place pg_catalog.text, why pg_catalog.text, outcome pg_catalog.text,
    stands pg_catalog.bool, latest pg_catalog.int4, ended pg_catalog.bool, desk_at pg_catalog.int4,
    artifact pg_catalog.int4)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
declare
  service pg_catalog.uuid;
  opener pg_catalog.uuid;
  parent pg_catalog.uuid;
  child pg_catalog.uuid;
  checking pg_catalog.bool;
  instructions pg_catalog.int4;
  requested pg_catalog.text := desk_headlines.section;
  cursor_at pg_catalog.int4 := desk_headlines.after;
  handed pg_catalog.int4 := 0;
  used pg_catalog.int4 := 0;
begin
  if desk_headlines.run is null or requested is null or cursor_at is null or cursor_at < 0 or
     requested not in ('spec', 'answer', 'card', 'brief', 'terms', 'decision', 'plan', 'handover', 'check_note', 'input',
                       'own_result', 'own_note', 'note', 'open_item', 'result', 'all') then
    raise exception 'os.desk_headlines: name a run, a section and a nonnegative starting point'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.desk_headlines: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.desk_headlines: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Job and opener are fixed. Refuse a foreign run before waiting for either row.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = desk_headlines.run;
  if not found then
    raise exception 'os.desk_headlines: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.desk_headlines: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    select a.part into strict child from os.fn_run_may_act(desk_headlines.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.desk_headlines:');
  end;

  select p.kind in ('check', 'walk') into strict checking from os.parts p where p.job_id = parent and p.id = child;
  select coalesce(pg_catalog.max(e.number), 0) into desk_headlines.desk_at from os.desk_entries e where e.job_id = parent;
  if requested in ('spec', 'input') then
    select e.number into instructions from os.desk_entries e
     where e.job_id = parent and e.part_id = child and e.kind = 'spec' order by e.number desc limit 1;
  end if;

  for desk_headlines.ordinal, desk_headlines.entry, desk_headlines.kind, desk_headlines.part,
      desk_headlines.headline, desk_headlines.place, desk_headlines.why, desk_headlines.outcome,
      desk_headlines.stands, desk_headlines.latest, desk_headlines.ended, desk_headlines.artifact in
    -- The single lines cannot close or fork, so the newest entry is in force.
    -- Keep section numbers and the result test in step with the other reading doors.
    with singles(label, num) as (
      values ('spec', instructions),
             ('answer', (select e.number from os.desk_entries e where e.job_id = parent and e.kind = 'answer'
                           order by e.number desc limit 1)),
             ('card', (select e.number from os.desk_entries e where e.job_id = parent and e.kind = 'card'
                         order by e.number desc limit 1)),
             ('brief', (select e.number from os.desk_entries e where e.job_id = parent and e.kind = 'brief'
                         order by e.number desc limit 1)),
             ('terms', (select e.number from os.desk_entries e where e.job_id = parent and e.kind = 'terms'
                         order by e.number desc limit 1)),
             ('plan', (select e.number from os.desk_entries e where e.job_id = parent and e.kind = 'plan'
                        order by e.number desc limit 1)),
             ('handover', (select e.number from os.desk_entries e where e.job_id = parent and e.part_id = child
                            and e.kind = 'handover' order by e.number desc limit 1)),
             ('own_result', (select e.number from os.desk_entries e where e.job_id = parent and e.part_id = child
                              and e.kind = 'result' order by e.number desc limit 1))
    ), wanted(label, pos, num, needed, location, reason, newest, terminated) as (
      select v.label, 1, v.num, null::pg_catalog.uuid, null::pg_catalog.text, null::pg_catalog.text,
             null::pg_catalog.int4, null::pg_catalog.bool
        from singles v where (v.num is not null or v.label in ('brief', 'spec'))
         and v.label = requested and cursor_at < 1
      union all
      (select requested, e.number, e.number, null, null, null, null, null
         from os.desk_entries e
        where e.job_id = parent and requested in ('all', 'decision', 'open_item') and (
          (requested = 'all' and (not checking or e.kind <> 'handover' or e.part_id = child)) or
          e.kind = requested
        ) and not e.closes and e.number > cursor_at
          and not exists (select 1 from os.desk_entries s
                           where s.job_id = parent and s.replaces = e.number and s.replaces > cursor_at)
        order by e.number limit 50)
      union all
      (select case when p.kind in ('check', 'walk') then 'check_note' else 'note' end,
              e.number, e.number, null, null, null, null, null
         from os.desk_entries e join os.parts p on p.job_id = parent and p.id = e.from_part_id
        where e.job_id = parent and e.part_id = child and e.kind = 'note' and not e.closes and e.number > cursor_at
          and requested in ('check_note', 'note')
          and (p.kind in ('check', 'walk')) = (requested = 'check_note')
          and not exists (select 1 from os.desk_entries s
                           where s.job_id = parent and s.replaces = e.number and s.replaces > cursor_at)
        order by e.number limit 50)
      union all
      (select 'own_note', e.number, e.number, null, null, null, null, null
         from os.desk_entries e
        where e.job_id = parent and e.from_part_id = child and e.kind = 'note' and not e.closes
          and requested = 'own_note' and e.number > cursor_at
          and not exists (select 1 from os.desk_entries s
                           where s.job_id = parent and s.replaces = e.number and s.replaces > cursor_at)
        order by e.number limit 50)
      union all
      -- Follow only the lines the spec names. The keys give at most one next step
      -- and each step increases the number, even when it ends in a withdrawal.
      select 'input', i.number, i.entry, null, i.place, i.why, last_link.num, last_link.terminated
        from os.desk_inputs i
        left join lateral (
          with recursive successors(num, terminated) as (
            select s.number, s.closes from os.desk_entries s where s.job_id = parent and s.replaces = i.entry
            union all
            select s.number, s.closes from successors t
              join os.desk_entries s on s.job_id = parent and s.replaces = t.num
          )
          select t.num, t.terminated from successors t order by t.num desc limit 1
        ) last_link on true
       where i.job_id = parent and i.spec = instructions and i.entry is not null and requested = 'input' and i.number > cursor_at
      union all
      -- The screen makes no result. Number the other dependencies even
      -- when their makers left no usable result.
      select 'result', d.pos,
             (select e.number from os.desk_entries e where e.job_id = parent and e.part_id = d.needs_id
               and e.kind = 'result' order by e.number desc limit 1),
             d.needs_id, null, null, null, null
        from (
          select n.needs_id, pg_catalog.row_number() over (order by n.needs_id)::pg_catalog.int4 as pos
            from os.part_dependencies n join os.parts p on p.job_id = n.job_id and p.id = n.needs_id
           where n.job_id = parent and n.part_id = child and requested = 'result'
             and p.rule is distinct from 'halal.screen'
           order by n.needs_id limit 50 offset cursor_at
        ) d
    ), detailed as materialized (
      select w.label, w.pos, w.needed, w.location, w.reason, w.newest, w.terminated,
             e.number, e.kind, e.headline,
             case when w.label = 'own_note' then e.part_id
                  when e.kind in ('note', 'open_item') then e.from_part_id
                  else e.part_id end as subject,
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
        from wanted w
        left join os.desk_entries e on e.job_id = parent and e.number = w.num
        left join os.runs r on r.job_id = parent and r.id = e.run_id and e.kind in ('result', 'handover')
       where not checking or e.kind is distinct from 'handover' or e.part_id = child
    ), shown as (
      select d.label, d.pos, d.location, d.reason, d.newest, d.terminated, coalesce(d.needed, d.subject) as subject,
             case when d.needed is null or d.stands then d.number end as num,
             case when d.needed is null or d.stands then d.kind end as kind,
             case when d.needed is null or d.stands then d.headline end as headline,
             case when d.needed is null or d.stands then d.outcome end as outcome,
             case when d.needed is null or d.stands then d.stands end as stands,
             null::pg_catalog.int4 as artifact
        from detailed d
      union all
      -- A version has its own number and never follows an entry's replacements.
      select 'input', i.number, i.place, i.why, nullif(a.latest, a.number), null, null,
             null, null, a.about, null, a.in_force, i.artifact
        from os.desk_inputs i join os.fn_artifacts(parent) a on a.number = i.artifact
       where i.job_id = parent and i.spec = instructions and i.artifact is not null and requested = 'input' and i.number > cursor_at
    )
    select t.pos, t.num, t.kind, t.subject, t.headline, t.location, t.reason, t.outcome, t.stands, t.newest, t.terminated, t.artifact
      from shown t order by t.pos limit 50
  loop
    if desk_headlines.entry is not null then
      handed := handed + 1;
    end if;
    used := used + 80 + coalesce(pg_catalog.char_length(desk_headlines.headline), 0)
            + coalesce(pg_catalog.char_length(desk_headlines.place), 0) + coalesce(pg_catalog.char_length(desk_headlines.why), 0);
    return next;
  end loop;

  -- A missing spec, brief or result still ran the loop and cost 80.
  -- With no iteration only desk_at has a value, and neither count advances.
  if not found then
    return next;
  end if;

  insert into os.desk_reads (job_id, part_id, run_id, what, desk_at, entries, characters, section, read_at)
  values (parent, child, desk_headlines.run, 'headlines', desk_headlines.desk_at, handed, used, requested,
          pg_catalog.clock_timestamp());
end
$door$;
revoke all on function os.desk_headlines(pg_catalog.uuid, pg_catalog.text, pg_catalog.int4) from public;
grant execute on function os.desk_headlines(pg_catalog.uuid, pg_catalog.text, pg_catalog.int4) to os_engine;
comment on function os.desk_headlines(pg_catalog.uuid, pg_catalog.text, pg_catalog.int4) is 'door: read up to fifty headings of one section after a stable ordinal';
