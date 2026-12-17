-- A worker names only its run. Judge its authority afresh even on a retry.
-- The owner may close another part's open item or non-check note in its own words, but never replace it.
create or replace function os.desk_write(run pg_catalog.uuid, request pg_catalog.uuid, kind pg_catalog.text,
  part pg_catalog.uuid, headline pg_catalog.text, body pg_catalog.text, replaces pg_catalog.int4,
  closes pg_catalog.bool, inputs pg_catalog.int4[], places pg_catalog.text[], reasons pg_catalog.text[],
  artifacts pg_catalog.int4[] default null) returns pg_catalog.int4
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  opener pg_catalog.uuid;
  controls constant pg_catalog.text := E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029]';
  edges    constant pg_catalog.text := E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]';
  location pg_catalog.text;
  reason   pg_catalog.text;
  parent   pg_catalog.uuid;
  child    pg_catalog.uuid;
  acting   pg_catalog.uuid;
  owns_job pg_catalog.bool;
  target   pg_catalog.uuid;
begin
  if desk_write.run is null or desk_write.kind = 'brief' or
     (desk_write.part is not null) <> (desk_write.kind in ('spec', 'note')) then
    raise exception 'os.desk_write: name a run and give a part only for a spec or note'
      using errcode = 'invalid_parameter_value';
  end if;
  -- Both callers must be able to reject bad words and lists from the arguments alone.
  if desk_write.request is null or desk_write.kind is null or desk_write.closes is null or
     desk_write.kind not in ('brief', 'plan', 'decision', 'spec', 'result', 'handover', 'note', 'open_item') or
     (desk_write.closes and (desk_write.kind not in ('decision', 'note', 'open_item') or desk_write.replaces is null)) or
     (desk_write.replaces is not null and desk_write.replaces < 1) then
    raise exception 'os.desk_write: name a request, a valid kind and a valid change' using errcode = 'invalid_parameter_value';
  end if;
  if desk_write.headline is null or pg_catalog.char_length(desk_write.headline) not between 1 and 200 or
     desk_write.headline collate pg_catalog."C" ~ controls or
     (pg_catalog.left(desk_write.headline, 1) || pg_catalog.right(desk_write.headline, 1)) collate pg_catalog."C" ~ edges or
     (desk_write.body is null and desk_write.kind in ('brief', 'plan', 'spec')) or
     (desk_write.body is not null and desk_write.body collate pg_catalog."C" !~ E'[^\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]') then
    raise exception 'os.desk_write: give a single visible headline and a nonblank body where required'
      using errcode = 'invalid_parameter_value';
  end if;
  if desk_write.inputs is not null or desk_write.places is not null or
     desk_write.reasons is not null or desk_write.artifacts is not null then
    if desk_write.kind <> 'spec' or desk_write.inputs is null or desk_write.places is null or desk_write.reasons is null or
       pg_catalog.cardinality(desk_write.inputs) not between 1 and 20 or
       pg_catalog.array_ndims(desk_write.inputs) <> 1 or pg_catalog.array_lower(desk_write.inputs, 1) <> 1 or
       pg_catalog.array_dims(desk_write.places) is distinct from pg_catalog.array_dims(desk_write.inputs) or
       pg_catalog.array_dims(desk_write.reasons) is distinct from pg_catalog.array_dims(desk_write.inputs) or
       (desk_write.artifacts is not null and
        pg_catalog.array_dims(desk_write.artifacts) is distinct from pg_catalog.array_dims(desk_write.inputs)) then
      raise exception 'os.desk_write: give matching lists of one to twenty inputs for a spec'
        using errcode = 'invalid_parameter_value';
    end if;
    for i in 1 .. pg_catalog.cardinality(desk_write.inputs) loop
      location := desk_write.places[i];
      reason := desk_write.reasons[i];
      if (desk_write.inputs[i] is null) = (desk_write.artifacts[i] is null) or
         (desk_write.inputs[i] is not null and (desk_write.inputs[i] < 1 or
          pg_catalog.array_position(desk_write.inputs, desk_write.inputs[i]) <> i)) or
         (desk_write.artifacts[i] is not null and (desk_write.artifacts[i] < 1 or
          pg_catalog.array_position(desk_write.artifacts, desk_write.artifacts[i]) <> i)) or
         (location is not null and (pg_catalog.char_length(location) not between 1 and 200 or
           location collate pg_catalog."C" ~ controls or
           (pg_catalog.left(location, 1) || pg_catalog.right(location, 1)) collate pg_catalog."C" ~ edges)) or
         reason is null or pg_catalog.char_length(reason) not between 1 and 300 or
         reason collate pg_catalog."C" ~ controls or
         (pg_catalog.left(reason, 1) || pg_catalog.right(reason, 1)) collate pg_catalog."C" ~ edges then
        raise exception 'os.desk_write: name each input once with a reason and an optional place'
          using errcode = 'invalid_parameter_value';
      end if;
    end loop;
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.desk_write: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.desk_write: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Job and opener are fixed. Refuse a foreign run before waiting for either row.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = desk_write.run;
  if not found then
    raise exception 'os.desk_write: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.desk_write: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  begin
    select a.part, a.actor into strict child, acting from os.fn_run_may_act(desk_write.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.desk_write:');
  end;

  select r.agent_id is not null and j.owner_id = acting and p.kind not in ('check', 'walk')
    into strict owns_job
    from os.jobs j join os.runs r on r.job_id = j.id
    join os.parts p on p.job_id = j.id and p.id = r.part_id
   where j.id = parent and r.id = desk_write.run;
  if desk_write.kind in ('plan', 'decision', 'spec') and not owns_job then
    raise exception 'os.desk_write: desk.not_the_owner: only the job owner may give these instructions'
      using errcode = 'OS001';
  end if;
  -- Leave a missing entry or a different kind for the writer to judge in reference order.
  if desk_write.replaces is not null and desk_write.kind in ('result', 'handover', 'note', 'open_item') and exists (
    select 1 from os.desk_entries e join os.parts p on p.job_id = e.job_id and p.id = e.from_part_id
     where e.job_id = parent and e.number = desk_write.replaces and e.kind = desk_write.kind
       and e.from_part_id <> child
       and not (owns_job and desk_write.closes and (e.kind = 'open_item' or
                (e.kind = 'note' and p.kind not in ('check', 'walk'))))
  ) then
    raise exception 'os.desk_write: desk.not_yours: this part cannot change that line' using errcode = 'OS001';
  end if;

  target := case when desk_write.kind in ('result', 'handover') then child else desk_write.part end;
  begin
    return os.fn_desk_write(parent, child, desk_write.run, acting, desk_write.request, desk_write.kind,
      target, desk_write.headline, desk_write.body, desk_write.replaces, desk_write.closes,
      desk_write.inputs, desk_write.places, desk_write.reasons, desk_write.artifacts);
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_desk_write:', 'os.desk_write:');
  end;
end
$door$;
revoke all on function os.desk_write(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bool, pg_catalog.int4[], pg_catalog.text[], pg_catalog.text[], pg_catalog.int4[]) from public;
grant execute on function os.desk_write(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bool, pg_catalog.int4[], pg_catalog.text[], pg_catalog.text[], pg_catalog.int4[]) to os_engine;
comment on function os.desk_write(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.text, pg_catalog.int4, pg_catalog.bool, pg_catalog.int4[], pg_catalog.text[], pg_catalog.text[], pg_catalog.int4[]) is 'door: write on the desk of a current run within the authority of its part';
