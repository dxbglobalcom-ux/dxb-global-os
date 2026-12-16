-- Rough doors for measurement only (decisions 6, 7, 9, 12, 13 in their order of locks; the reading is simplified).
-- A session may set tb.nolock = 'on' to skip the job's row in the READING doors (T-e comparison only).
begin;
set local role os_owner;
create or replace function os.fn_desk_write(job pg_catalog.uuid, from_part pg_catalog.uuid, run pg_catalog.uuid, actor pg_catalog.uuid, request pg_catalog.uuid, kind pg_catalog.text, part pg_catalog.uuid, headline pg_catalog.text, body pg_catalog.text,
  replaces pg_catalog.int4, closes pg_catalog.bool, inputs pg_catalog.int4[], places pg_catalog.text[], reasons pg_catalog.text[]) returns pg_catalog.int4
  language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$
declare n pg_catalog.int4;
begin
  perform j.id from os.jobs j where j.id = fn_desk_write.job for no key update;
  select e.number into n from os.desk_entries e where e.job_id = fn_desk_write.job and e.request_id = fn_desk_write.request;
  if found then return n; end if;
  select coalesce(pg_catalog.max(e.number), 0) + 1 into n from os.desk_entries e where e.job_id = fn_desk_write.job;
  insert into os.desk_entries (job_id, number, request_id, kind, part_id, run_id, from_part_id, actor_id, replaces, closes, headline, body, written_at)
  values (fn_desk_write.job, n, fn_desk_write.request, fn_desk_write.kind, fn_desk_write.part, fn_desk_write.run, fn_desk_write.from_part, fn_desk_write.actor,
          fn_desk_write.replaces, fn_desk_write.closes, fn_desk_write.headline, fn_desk_write.body, pg_catalog.clock_timestamp());
  if fn_desk_write.inputs is not null then
    insert into os.desk_inputs (job_id, spec, number, entry, place, why)
    select fn_desk_write.job, n, i.o::pg_catalog.int4, i.e, fn_desk_write.places[i.o], fn_desk_write.reasons[i.o]
      from pg_catalog.unnest(fn_desk_write.inputs) with ordinality i(e, o);
  end if;
  perform os.fn_look('os:job:' || fn_desk_write.job::pg_catalog.text);
  return n;
end $door$;

create or replace function os.desk_write(run pg_catalog.uuid, request pg_catalog.uuid, kind pg_catalog.text, part pg_catalog.uuid, headline pg_catalog.text, body pg_catalog.text,
  replaces pg_catalog.int4, closes pg_catalog.bool, inputs pg_catalog.int4[], places pg_catalog.text[], reasons pg_catalog.text[]) returns pg_catalog.int4
  language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$
declare parent pg_catalog.uuid; a_job pg_catalog.uuid; a_part pg_catalog.uuid; a_actor pg_catalog.uuid;
begin
  if desk_write.run is null or desk_write.request is null or desk_write.kind is null or desk_write.headline is null or desk_write.closes is null then
    raise exception 'os.desk_write: name the call whole' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.desk_write: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_actor() is null then raise exception 'os.desk_write: the session has no principal' using errcode = 'insufficient_privilege'; end if;
  select r.job_id into parent from os.runs r where r.id = desk_write.run;
  if not found then raise exception 'os.desk_write: the run has no row' using errcode = 'invalid_parameter_value'; end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  select f.job, f.part, f.actor into a_job, a_part, a_actor from os.fn_run_may_act(desk_write.run) f;
  return os.fn_desk_write(a_job, a_part, desk_write.run, a_actor, desk_write.request, desk_write.kind,
    case when desk_write.kind in ('result', 'handover') then a_part else desk_write.part end,
    desk_write.headline, desk_write.body, desk_write.replaces, desk_write.closes, desk_write.inputs, desk_write.places, desk_write.reasons);
end $door$;

create or replace function os.desk_read(run pg_catalog.uuid, budget pg_catalog.int4) returns table (
  section pg_catalog.text, "position" pg_catalog.int4, entry pg_catalog.int4, part pg_catalog.uuid, headline pg_catalog.text, body pg_catalog.text,
  whole pg_catalog.bool, place pg_catalog.text, why pg_catalog.text, outcome pg_catalog.text, now pg_catalog.int4, ended pg_catalog.bool,
  left_out pg_catalog.int4, desk_at pg_catalog.int4)
  language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$
declare parent pg_catalog.uuid; a_job pg_catalog.uuid; a_part pg_catalog.uuid; a_actor pg_catalog.uuid; last pg_catalog.int4; n pg_catalog.int4 := 0; c pg_catalog.int4 := 0;
begin
  if desk_read.run is null or desk_read.budget is null or desk_read.budget not between 20000 and 400000 then
    raise exception 'os.desk_read: name a run and a budget' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.desk_read: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_actor() is null then raise exception 'os.desk_read: the session has no principal' using errcode = 'insufficient_privilege'; end if;
  select r.job_id into parent from os.runs r where r.id = desk_read.run;
  if not found then raise exception 'os.desk_read: the run has no row' using errcode = 'invalid_parameter_value'; end if;
  if pg_catalog.current_setting('tb.nolock', true) is distinct from 'on' then
    perform j.id from os.jobs j where j.id = parent for no key update;
  end if;
  select f.job, f.part, f.actor into a_job, a_part, a_actor from os.fn_run_may_act(desk_read.run) f;
  select coalesce(pg_catalog.max(e.number), 0) into last from os.desk_entries e where e.job_id = a_job;
  -- simplified slice: everything in force, newest first, up to the budget
  for section, "position", entry, part, headline, body in
    select e.kind, (pg_catalog.row_number() over (partition by e.kind order by e.number))::pg_catalog.int4, e.number, e.part_id, e.headline, e.body
      from os.desk_entries e
     where e.job_id = a_job and not e.closes
       and not exists (select from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number)
     order by e.number desc limit 200
  loop
    c := c + 80 + pg_catalog.char_length(desk_read.headline) + coalesce(pg_catalog.char_length(desk_read.body), 0);
    exit when c > desk_read.budget;
    whole := true; desk_at := last; n := n + 1;
    return next;
  end loop;
  insert into os.desk_reads (job_id, part_id, run_id, what, desk_at, entries, characters, entry, section, budget, left_out, read_at)
  values (a_job, a_part, desk_read.run, 'slice', last, n, c, null, null, desk_read.budget, 0, pg_catalog.clock_timestamp());
end $door$;

create or replace function os.desk_open(run pg_catalog.uuid, entry pg_catalog.int4) returns table (kind pg_catalog.text, part pg_catalog.uuid, from_part pg_catalog.uuid, outcome pg_catalog.text,
  written_at pg_catalog.timestamptz, headline pg_catalog.text, body pg_catalog.text, replaces pg_catalog.int4, replaced_by pg_catalog.int4, closes pg_catalog.bool,
  inputs pg_catalog.int4[], places pg_catalog.text[], reasons pg_catalog.text[])
  language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$
declare parent pg_catalog.uuid; a_job pg_catalog.uuid; a_part pg_catalog.uuid; a_actor pg_catalog.uuid;
begin
  if desk_open.run is null or desk_open.entry is null or desk_open.entry < 1 then
    raise exception 'os.desk_open: name a run and an entry' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.desk_open: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_actor() is null then raise exception 'os.desk_open: the session has no principal' using errcode = 'insufficient_privilege'; end if;
  select r.job_id into parent from os.runs r where r.id = desk_open.run;
  if not found then raise exception 'os.desk_open: the run has no row' using errcode = 'invalid_parameter_value'; end if;
  if pg_catalog.current_setting('tb.nolock', true) is distinct from 'on' then
    perform j.id from os.jobs j where j.id = parent for no key update;
  end if;
  select f.job, f.part, f.actor into a_job, a_part, a_actor from os.fn_run_may_act(desk_open.run) f;
  return query select e.kind, e.part_id, e.from_part_id, r.outcome, e.written_at, e.headline, e.body, e.replaces,
      (select s.number from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number), e.closes,
      array(select i.entry from os.desk_inputs i where i.job_id = e.job_id and i.spec = e.number order by i.number),
      array(select i.place from os.desk_inputs i where i.job_id = e.job_id and i.spec = e.number order by i.number),
      array(select i.why from os.desk_inputs i where i.job_id = e.job_id and i.spec = e.number order by i.number)
    from os.desk_entries e left join os.runs r on r.id = e.run_id
   where e.job_id = a_job and e.number = desk_open.entry;
  if not found then raise exception 'os.desk_open: desk.no_such_entry: this desk has no such entry' using errcode = 'OS001'; end if;
  insert into os.desk_reads (job_id, part_id, run_id, what, desk_at, entries, characters, entry, section, budget, left_out, read_at)
  values (a_job, a_part, desk_open.run, 'entry', (select coalesce(pg_catalog.max(e.number), 0) from os.desk_entries e where e.job_id = a_job), 1, 0, desk_open.entry, null, null, null, pg_catalog.clock_timestamp());
end $door$;
commit;
