-- The caller answers for authority and supplies the part as it will be recorded.
-- The brief, terms, card, answer and first specs can arrive before any run exists.
-- Hold the job even for that caller. A retry sees the previous answer before any
-- judgement that could have changed since the first write.
create or replace function os.fn_desk_write(job pg_catalog.uuid, from_part pg_catalog.uuid, run pg_catalog.uuid,
  actor pg_catalog.uuid, request pg_catalog.uuid, kind pg_catalog.text, part pg_catalog.uuid,
  headline pg_catalog.text, body pg_catalog.text, replaces pg_catalog.int4, closes pg_catalog.bool,
  inputs pg_catalog.int4[], places pg_catalog.text[], reasons pg_catalog.text[],
  artifacts pg_catalog.int4[] default null) returns pg_catalog.int4
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  controls constant pg_catalog.text := E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029]';
  edges    constant pg_catalog.text := E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]';
  location pg_catalog.text;
  reason   pg_catalog.text;
  maximum  pg_catalog.int4;
  original pg_catalog.record;
  same_inputs pg_catalog.bool;
  part_status pg_catalog.text;
  part_kind pg_catalog.text;
  old_kind pg_catalog.text;
  old_part pg_catalog.uuid;
  old_stale pg_catalog.bool;
  stale_input pg_catalog.int4;
  has_history pg_catalog.bool := false;
  named pg_catalog.record;
  made pg_catalog.int4;
begin
  if job is null or actor is null or (run is null) <> (from_part is null) or
     (run is null and fn_desk_write.kind not in ('brief', 'terms', 'card', 'answer', 'spec')) or
     (run is not null and fn_desk_write.kind in ('brief', 'terms', 'card', 'answer')) or
     (part is not null) <> (fn_desk_write.kind in ('spec', 'note', 'result', 'handover')) or
     (fn_desk_write.kind in ('result', 'handover') and from_part is distinct from part) or
     (fn_desk_write.kind = 'note' and not fn_desk_write.closes and from_part = part) then
    raise exception 'os.fn_desk_write: name a job, an actor and the right parts for this entry'
      using errcode = 'invalid_parameter_value';
  end if;
  -- Both callers must be able to reject bad words and lists from the arguments alone.
  if fn_desk_write.request is null or fn_desk_write.kind is null or fn_desk_write.closes is null or
     fn_desk_write.kind not in ('brief', 'terms', 'card', 'answer', 'plan', 'decision', 'spec', 'result', 'handover', 'note', 'open_item') or
     (fn_desk_write.closes and (fn_desk_write.kind not in ('decision', 'note', 'open_item') or fn_desk_write.replaces is null)) or
     (fn_desk_write.replaces is not null and fn_desk_write.replaces < 1) then
    raise exception 'os.fn_desk_write: name a request, a valid kind and a valid change' using errcode = 'invalid_parameter_value';
  end if;
  if fn_desk_write.headline is null or pg_catalog.char_length(fn_desk_write.headline) not between 1 and 200 or
     fn_desk_write.headline collate pg_catalog."C" ~ controls or
     (pg_catalog.left(fn_desk_write.headline, 1) || pg_catalog.right(fn_desk_write.headline, 1)) collate pg_catalog."C" ~ edges or
     (fn_desk_write.body is null and fn_desk_write.kind in ('brief', 'terms', 'answer', 'plan', 'spec')) or
     (fn_desk_write.body is not null and fn_desk_write.body collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]') then
    raise exception 'os.fn_desk_write: give a single visible headline and a nonblank body where required'
      using errcode = 'invalid_parameter_value';
  end if;
  if fn_desk_write.inputs is not null or fn_desk_write.places is not null or
     fn_desk_write.reasons is not null or fn_desk_write.artifacts is not null then
    if fn_desk_write.kind <> 'spec' or fn_desk_write.inputs is null or fn_desk_write.places is null or fn_desk_write.reasons is null or
       pg_catalog.cardinality(fn_desk_write.inputs) not between 1 and 20 or
       pg_catalog.array_ndims(fn_desk_write.inputs) <> 1 or pg_catalog.array_lower(fn_desk_write.inputs, 1) <> 1 or
       pg_catalog.array_dims(fn_desk_write.places) is distinct from pg_catalog.array_dims(fn_desk_write.inputs) or
       pg_catalog.array_dims(fn_desk_write.reasons) is distinct from pg_catalog.array_dims(fn_desk_write.inputs) or
       (fn_desk_write.artifacts is not null and
        pg_catalog.array_dims(fn_desk_write.artifacts) is distinct from pg_catalog.array_dims(fn_desk_write.inputs)) then
      raise exception 'os.fn_desk_write: give matching lists of one to twenty inputs for a spec'
        using errcode = 'invalid_parameter_value';
    end if;
    for i in 1 .. pg_catalog.cardinality(fn_desk_write.inputs) loop
      location := fn_desk_write.places[i];
      reason := fn_desk_write.reasons[i];
      if (fn_desk_write.inputs[i] is null) = (fn_desk_write.artifacts[i] is null) or
         (fn_desk_write.inputs[i] is not null and (fn_desk_write.inputs[i] < 1 or
          pg_catalog.array_position(fn_desk_write.inputs, fn_desk_write.inputs[i]) <> i)) or
         (fn_desk_write.artifacts[i] is not null and (fn_desk_write.artifacts[i] < 1 or
          pg_catalog.array_position(fn_desk_write.artifacts, fn_desk_write.artifacts[i]) <> i)) or
         (location is not null and (pg_catalog.char_length(location) not between 1 and 200 or
           location collate pg_catalog."C" ~ controls or
           (pg_catalog.left(location, 1) || pg_catalog.right(location, 1)) collate pg_catalog."C" ~ edges)) or
         reason is null or pg_catalog.char_length(reason) not between 1 and 300 or
         reason collate pg_catalog."C" ~ controls or
         (pg_catalog.left(reason, 1) || pg_catalog.right(reason, 1)) collate pg_catalog."C" ~ edges then
        raise exception 'os.fn_desk_write: name each input once with a reason and an optional place'
          using errcode = 'invalid_parameter_value';
      end if;
    end loop;
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.fn_desk_write: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  -- The giver's words have no ceiling. The birth bounds the terms and card.
  maximum := case fn_desk_write.kind
    when 'result' then 2000 when 'decision' then 1000 when 'open_item' then 1000
    when 'note' then 4000 when 'handover' then 8000 when 'spec' then 8000 when 'plan' then 16000 end;
  if maximum is not null and pg_catalog.char_length(fn_desk_write.body) > maximum then
    raise exception 'os.fn_desk_write: desk.too_long: shorten the body to % characters or fewer', maximum
      using errcode = 'OS001';
  end if;

  perform j.id from os.jobs j where j.id = job for no key update;
  if not found then
    raise exception 'os.fn_desk_write: the job has no row' using errcode = 'invalid_parameter_value';
  end if;
  select e.number, e.run_id, e.kind, e.part_id, e.headline, e.body, e.replaces, e.closes into original
    from os.desk_entries e where e.job_id = job and e.request_id = request;
  if found then
    -- An omitted version list stands for an empty slot beside every entry.
    select case when fn_desk_write.artifacts is null then pg_catalog.count(i.artifact) = 0
                else pg_catalog.array_agg(i.artifact order by i.number) is not distinct from fn_desk_write.artifacts end and
           pg_catalog.array_agg(i.entry order by i.number) is not distinct from inputs and
           pg_catalog.array_agg(i.place order by i.number) is not distinct from places and
           pg_catalog.array_agg(i.why order by i.number) is not distinct from reasons
      into same_inputs from os.desk_inputs i where i.job_id = job and i.spec = original.number;
    if original.run_id is not distinct from run and original.kind = fn_desk_write.kind and
       original.part_id is not distinct from part and original.headline = fn_desk_write.headline and
       original.body is not distinct from fn_desk_write.body and original.replaces is not distinct from fn_desk_write.replaces
       and original.closes = fn_desk_write.closes and same_inputs then
      return original.number;
    end if;
    raise exception 'os.fn_desk_write: desk.request_reused: use a new request for different work' using errcode = 'OS001';
  end if;

  -- Find every reference before judging any of them. A part elsewhere is absent here.
  if part is not null then
    select p.status, p.kind into part_status, part_kind
      from os.parts p where p.job_id = job and p.id = part;
    if not found then
      raise exception 'os.fn_desk_write: desk.no_such_part: the part is absent from this job' using errcode = 'OS001';
    end if;
  end if;
  if fn_desk_write.replaces is not null then
    select e.kind, e.part_id, e.closes or exists (
      select 1 from os.desk_entries s where s.job_id = job and s.replaces = e.number
    ) into old_kind, old_part, old_stale from os.desk_entries e
     where e.job_id = job and e.number = fn_desk_write.replaces;
    if not found then
      raise exception 'os.fn_desk_write: desk.no_such_entry: the entry replaced is absent from this desk'
        using errcode = 'OS001';
    end if;
  end if;
  if inputs is not null then
    for named in
      -- A gate answers for the version offered, even if a newer one now stands.
      with versions as materialized (
        select a.number, a.in_force from os.fn_artifacts(fn_desk_write.job) a
         where fn_desk_write.artifacts is not null and a.number = any(fn_desk_write.artifacts)
      )
      select n.idx, coalesce(e.number, v.number) as number, e.kind,
             case when v.number is not null then not v.in_force and not exists (
               select 1 from os.parts g where g.job_id = fn_desk_write.job
                and g.rule in ('ceo.choice', 'client.approval') and os.fn_gate_met(g.id) = v.number
             ) else e.closes or exists (
               select 1 from os.desk_entries s where s.job_id = job and s.replaces = e.number
             ) end as stale
        from pg_catalog.generate_subscripts(inputs, 1) n(idx)
        left join os.desk_entries e on e.job_id = job and e.number = inputs[n.idx]
        left join versions v on v.number = fn_desk_write.artifacts[n.idx]
       order by n.idx
    loop
      if named.number is null and fn_desk_write.artifacts[named.idx] is not null then
        raise exception 'os.fn_desk_write: desk.no_such_artifact: input % is absent from this job', named.idx
          using errcode = 'OS001';
      end if;
      if named.number is null then
        raise exception 'os.fn_desk_write: desk.no_such_entry: input % is absent from this desk', named.idx
          using errcode = 'OS001';
      end if;
      has_history := has_history or named.kind is not distinct from 'handover';
      if named.stale and stale_input is null then
        stale_input := named.idx;
      end if;
    end loop;
  end if;
  if fn_desk_write.replaces is not null and
     (old_kind <> fn_desk_write.kind or old_part is distinct from part) then
    raise exception 'os.fn_desk_write: replace only an entry of the same kind for the same part'
      using errcode = 'invalid_parameter_value';
  end if;
  if part_kind in ('check', 'walk') and has_history then
    raise exception 'os.fn_desk_write: a check cannot take a handover as input' using errcode = 'invalid_parameter_value';
  end if;
  if fn_desk_write.kind = 'spec' and part_status in ('working', 'done') then
    raise exception 'os.fn_desk_write: desk.part_worked: take the part back before changing its instructions'
      using errcode = 'OS001';
  end if;
  if old_stale then
    raise exception 'os.fn_desk_write: desk.not_in_force: the entry replaced is no longer in force' using errcode = 'OS001';
  end if;
  if stale_input is not null then
    raise exception 'os.fn_desk_write: desk.not_in_force: input % is no longer in force', stale_input using errcode = 'OS001';
  end if;

  -- A failed or blocked part can return with these instructions too.
  -- Every work spec must keep the answers of its finished gates.
  if fn_desk_write.kind = 'spec' and part_kind = 'work' then
    if exists (
      with answers as materialized (
        select os.fn_gate_met(g.id) as picked
          from os.part_dependencies d join os.parts g on g.job_id = d.job_id and g.id = d.needs_id
         where d.job_id = fn_desk_write.job and d.part_id = fn_desk_write.part
           and g.rule in ('ceo.choice', 'client.approval') and g.status = 'done'
      )
      select 1 from answers a where a.picked is not null and pg_catalog.array_position(fn_desk_write.artifacts, a.picked) is null
    ) then
      raise exception 'os.fn_desk_write: desk.answer_left_out: include each version required by a gate'
        using errcode = 'OS001';
    end if;
  end if;

  -- A line that cannot close still stands if it ever began. Notes can begin again,
  -- so look for a live note from this particular sender to this particular recipient.
  if fn_desk_write.replaces is null then
    if (fn_desk_write.kind in ('brief', 'terms', 'card', 'answer', 'plan') and exists (
      select 1 from os.desk_entries e where e.job_id = job and e.kind = fn_desk_write.kind
    )) or (fn_desk_write.kind in ('spec', 'result', 'handover') and exists (
      select 1 from os.desk_entries e where e.job_id = job and e.part_id = part and e.kind = fn_desk_write.kind
    )) or (fn_desk_write.kind = 'note' and exists (
      select 1 from os.desk_entries e where e.job_id = job and e.kind = 'note'
       and e.part_id = part and e.from_part_id = from_part and not e.closes
       and not exists (select 1 from os.desk_entries s where s.job_id = job and s.replaces = e.number)
    )) then
      raise exception 'os.fn_desk_write: desk.one_stands: name the entry to replace' using errcode = 'OS001';
    end if;
    if fn_desk_write.kind = 'decision' and (
      select pg_catalog.count(*) from os.desk_entries e
       where e.job_id = job and e.kind = 'decision' and not e.closes
         and not exists (select 1 from os.desk_entries s where s.job_id = job and s.replaces = e.number)
    ) >= 40 then
      raise exception 'os.fn_desk_write: desk.too_many_decisions: at most forty decisions may stand at once'
        using errcode = 'OS001';
    end if;
  end if;

  select coalesce(pg_catalog.max(e.number), 0) + 1 into made from os.desk_entries e where e.job_id = job;
  insert into os.desk_entries (job_id, number, request_id, kind, part_id, run_id, from_part_id, actor_id,
                               replaces, closes, headline, body, written_at)
  values (job, made, request, fn_desk_write.kind, part, run, from_part, actor,
          fn_desk_write.replaces, fn_desk_write.closes, fn_desk_write.headline, fn_desk_write.body, pg_catalog.clock_timestamp());
  if inputs is not null then
    insert into os.desk_inputs (job_id, spec, number, entry, place, why, artifact)
    select job, made, n.idx, inputs[n.idx], places[n.idx], reasons[n.idx], fn_desk_write.artifacts[n.idx]
      from pg_catalog.generate_subscripts(inputs, 1) n(idx);
  end if;
  if fn_desk_write.kind = 'spec' and not fn_desk_write.closes and part_kind = 'work' then
    perform os.fn_spec_obligations(job, part, made);
  end if;
  perform os.fn_look('os:job:' || job::pg_catalog.text);
  return made;
end
$door$;
revoke all on function os.fn_desk_write(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bool, pg_catalog.int4[], pg_catalog.text[], pg_catalog.text[], pg_catalog.int4[]) from public;
comment on function os.fn_desk_write(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bool, pg_catalog.int4[], pg_catalog.text[], pg_catalog.text[], pg_catalog.int4[]) is 'door of doors: append one entry and its ordered inputs or return the number of the same request';
