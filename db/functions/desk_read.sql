-- Charge for what the worker actually receives. Reserve the later headlines
-- before spending on a body. The last twenty-two findings of checks have the
-- same protection as the instructions, even if an older finding must give way.
-- Plan for this desk. A generic plan held the job for over a minute on a large desk.
create or replace function os.desk_read(run pg_catalog.uuid, budget pg_catalog.int4) returns table (
  section pg_catalog.text, ordinal pg_catalog.int4, entry pg_catalog.int4, kind pg_catalog.text,
  part pg_catalog.uuid, headline pg_catalog.text, body pg_catalog.text, whole pg_catalog.bool,
  place pg_catalog.text, why pg_catalog.text, outcome pg_catalog.text, stands pg_catalog.bool,
  latest pg_catalog.int4, ended pg_catalog.bool, left_out pg_catalog.int4, desk_at pg_catalog.int4,
  artifact pg_catalog.int4, slice_key pg_catalog.uuid)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
declare
  mark pg_catalog.int8;
  service pg_catalog.uuid;
  opener pg_catalog.uuid;
  parent pg_catalog.uuid;
  child pg_catalog.uuid;
  acting pg_catalog.uuid;
  checking pg_catalog.bool;
  owns_job pg_catalog.bool;
  instructions pg_catalog.int4;
  available pg_catalog.int4;
  used pg_catalog.int4 := 0;
  handed pg_catalog.int4 := 0;
  omitted pg_catalog.int4 := 0;
  omitted_here pg_catalog.int4 := 0;
  notices pg_catalog.int4 := 0;
  item pg_catalog.record;
  body_size pg_catalog.int4;
  remembered_bodies pg_catalog.int4[] := '{}';
begin
  if desk_read.run is null or desk_read.budget is null or desk_read.budget not between 20000 and 400000 then
    raise exception 'os.desk_read: name a run and a budget of 20000 to 400000 characters'
      using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.desk_read: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.desk_read: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Job and opener are fixed. Refuse a foreign run before waiting for either row.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = desk_read.run;
  if not found then
    raise exception 'os.desk_read: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.desk_read: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    select a.part, a.actor into strict child, acting from os.fn_run_may_act(desk_read.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.desk_read:');
  end;

  select p.kind in ('check', 'walk'), r.agent_id is not null and j.owner_id = acting and p.kind not in ('check', 'walk')
    into strict checking, owns_job
    from os.jobs j join os.runs r on r.job_id = j.id
    join os.parts p on p.job_id = j.id and p.id = r.part_id
   where j.id = parent and r.id = desk_read.run;
  -- Keep the exact slice handed to this run, including its omission notices.
  slice_key := pg_catalog.gen_random_uuid();
  select coalesce((select pg_catalog.max(e.number) from os.desk_entries e where e.job_id = parent), 0),
         coalesce((select pg_catalog.max(e.id) from os.events e where e.job_id = parent), 0)
    into desk_read.desk_at, mark;
  select e.number into instructions from os.desk_entries e
   where e.job_id = parent and e.part_id = child and e.kind = 'spec' order by e.number desc limit 1;

  -- Seven possible notices cost at most 560. Charge them separately at the end.
  available := desk_read.budget - 600;
  for item in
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
      union all
      (select e.kind, e.number, e.number, null, null, null, null, null
         from os.desk_entries e
        where e.job_id = parent and (e.kind = 'decision' or (e.kind = 'open_item' and owns_job)) and not e.closes
          and not exists (select 1 from os.desk_entries s
                           where s.job_id = parent and s.replaces = e.number))
      union all
      (select case when p.kind in ('check', 'walk') then 'check_note' else 'note' end,
              e.number, e.number, null, null, null, null, null
         from os.desk_entries e join os.parts p on p.job_id = parent and p.id = e.from_part_id
        where e.job_id = parent and e.part_id = child and e.kind = 'note' and not e.closes
          and not exists (select 1 from os.desk_entries s
                           where s.job_id = parent and s.replaces = e.number))
      union all
      (select 'own_note', e.number, e.number, null, null, null, null, null
         from os.desk_entries e
        where e.job_id = parent and e.from_part_id = child and e.kind = 'note' and not e.closes
          and not exists (select 1 from os.desk_entries s
                           where s.job_id = parent and s.replaces = e.number))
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
       where i.job_id = parent and i.spec = instructions and i.entry is not null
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
           where n.job_id = parent and n.part_id = child
             and p.rule is distinct from 'halal.screen'
        ) d
    ), detailed as materialized (
      select w.label, w.pos, w.needed, w.location, w.reason, w.newest, w.terminated,
             e.number, e.kind, pg_catalog.char_length(e.headline) as headline_size,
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
             case when d.needed is null or d.stands then d.headline_size end as headline_size,
             case when d.needed is null or d.stands then d.outcome end as outcome,
             case when d.needed is null or d.stands then d.stands end as stands,
             null::pg_catalog.int4 as artifact
        from detailed d
      union all
      -- A version has its own number and never follows an entry's replacements.
      select 'input', i.number, i.place, i.why, nullif(a.latest, a.number), null, null,
             null, null, pg_catalog.char_length(a.about), null, a.in_force, i.artifact
        from os.desk_inputs i join os.fn_artifacts(parent) a on a.number = i.artifact
       where i.job_id = parent and i.spec = instructions and i.artifact is not null
    ), ordered as (
      select t.*, case t.label
               when 'spec' then 1 when 'answer' then 2 when 'card' then 3 when 'brief' then 4 when 'terms' then 5
               when 'decision' then 6 when 'plan' then 7 when 'handover' then 8 when 'check_note' then 9
               when 'input' then 10 when 'own_result' then 11 when 'own_note' then 12 when 'note' then 13
               when 'open_item' then 14 when 'result' then 15
             end as priority,
             80 + coalesce(t.headline_size, 0) + coalesce(pg_catalog.char_length(t.location), 0)
                + coalesce(pg_catalog.char_length(t.reason), 0) as cost
        from shown t
    ), occurrences as (
      select o.*, pg_catalog.min(o.priority) over same_entry as first_at,
             pg_catalog.max(o.priority) over same_entry as last_at
        from ordered o window same_entry as (partition by o.num)
    ), marked as (
      -- Use the sums' reverse order. A check note is sheltered unless 22 newer ones precede it.
      select o.*, o.priority <= 8 or (o.label = 'check_note' and
             pg_catalog.lag(o.priority, 22) over backwards is distinct from o.priority) as sheltered
        from occurrences o window backwards as (order by o.priority desc, o.pos desc)
    )
    -- Add backwards, stopping just before the current row. The sums are wide
    -- enough for every headline even when almost none can be handed.
    select m.*, coalesce(pg_catalog.sum(m.cost) over behind, 0) as all_after,
           coalesce(pg_catalog.sum(m.cost) filter (where m.sheltered) over behind, 0) as protected_after,
           pg_catalog.lag(m.priority) over backwards is distinct from m.priority as last_here
      from marked m
      window backwards as (order by m.priority desc, m.pos desc),
             behind as (backwards rows between unbounded preceding and 1 preceding)
     order by m.priority, m.pos
  loop
    -- A body can fit only if the headline fits. Keep both texts out of the
    -- walk and measure no body for a row we cannot hand. Entries never change.
    if item.sheltered or used + item.cost + item.protected_after <= available then
      used := used + item.cost;
      desk_read.headline := null;
      desk_read.body := null;
      desk_read.whole := null;
      if item.artifact is not null then
        select a.about into strict desk_read.headline
          from os.artifacts a where a.job_id = parent and a.number = item.artifact;
      elsif item.num is not null then
        handed := handed + 1;
        -- First means first in the uncut list, even if that row was omitted.
        select e.headline, e.body is null,
               case when item.priority = item.first_at and item.newest is null
                    then pg_catalog.char_length(e.body) end
          into strict desk_read.headline, desk_read.whole, body_size
          from os.desk_entries e where e.job_id = parent and e.number = item.num;
        if body_size is not null and used + body_size +
           greatest(item.protected_after, least(item.all_after, available / 2)) <= available then
          select e.body into strict desk_read.body
            from os.desk_entries e where e.job_id = parent and e.number = item.num;
          used := used + body_size;
          -- Only a named input can occur twice, at most twenty numbers.
          if item.first_at <> item.last_at then
            remembered_bodies := pg_catalog.array_append(remembered_bodies, item.num);
          end if;
        end if;
        desk_read.whole := desk_read.whole or desk_read.body is not null or item.num = any(remembered_bodies);
      end if;
      desk_read.section := item.label;
      desk_read.ordinal := item.pos;
      desk_read.entry := item.num;
      desk_read.artifact := item.artifact;
      desk_read.kind := item.kind;
      desk_read.part := item.subject;
      desk_read.place := item.location;
      desk_read.why := item.reason;
      desk_read.outcome := item.outcome;
      desk_read.stands := item.stands;
      desk_read.latest := item.newest;
      desk_read.ended := item.terminated;
      return next;
    else
      omitted_here := omitted_here + 1;
    end if;

    if item.last_here and omitted_here > 0 then
      return query select item.label, null::pg_catalog.int4, null::pg_catalog.int4, null::pg_catalog.text,
                          null::pg_catalog.uuid, null::pg_catalog.text, null::pg_catalog.text, null::pg_catalog.bool,
                          null::pg_catalog.text, null::pg_catalog.text, null::pg_catalog.text, null::pg_catalog.bool,
                          null::pg_catalog.int4, null::pg_catalog.bool, omitted_here, desk_read.desk_at, null::pg_catalog.int4, desk_read.slice_key;
      omitted := omitted + omitted_here;
      notices := notices + 1;
      omitted_here := 0;
    end if;
  end loop;

  insert into os.desk_reads (job_id, part_id, run_id, what, desk_at, entries, characters, budget, left_out, read_at, slice_key, event_at)
  values (parent, child, desk_read.run, 'slice', desk_read.desk_at, handed, used + 80 * notices,
          desk_read.budget, omitted, pg_catalog.clock_timestamp(), desk_read.slice_key, mark);
end
$door$;
revoke all on function os.desk_read(pg_catalog.uuid, pg_catalog.int4) from public;
grant execute on function os.desk_read(pg_catalog.uuid, pg_catalog.int4) to os_engine;
comment on function os.desk_read(pg_catalog.uuid, pg_catalog.int4) is 'door: hand a worker its ordered slice within budget and account for every omitted row';
