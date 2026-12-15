-- The law of a part (PLAN.md §2 D). Find the job without holding the part. Only after taking the job's row
-- can we judge either of them, or any dependency. Everyone who changes what the law reads takes that row
-- first, in a transaction that can see what the previous holder left.
-- A failure reaches down the whole chain. Finishing a part, or taking its result back, changes only its
-- immediate dependents. Find the affected rows once and lock them in order of id before making any move.
-- The events have a different order. The part the caller named goes first, so that one test of readiness
-- sees the result just written as well as every earlier result. Every further event names its cause.
create or replace function os.part_transition(part pg_catalog.uuid, status pg_catalog.text, actor pg_catalog.uuid) returns pg_catalog.int8
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  parent         pg_catalog.uuid;
  job_status     pg_catalog.text;
  previous       pg_catalog.text;
  dependent_move pg_catalog.text;
  affected       pg_catalog.uuid[];
  moving         pg_catalog.uuid;
  leaving        pg_catalog.text;
  arriving       pg_catalog.text;
  payload        pg_catalog.jsonb;
  made           pg_catalog.int8;
  asked_event    pg_catalog.int8;
begin
  if part is null or actor is null or status is null or
     status not in ('waiting', 'ready', 'working', 'done', 'failed', 'blocked') then
    raise exception 'os.part_transition: name a part, a valid status and an actor' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.part_transition: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;

  select p.job_id into parent from os.parts p where p.id = part;
  perform j.id from os.jobs j where j.id = parent for no key update;
  if not found then
    raise exception 'os.part_transition: the part has no job to lock' using errcode = 'invalid_parameter_value';
  end if;
  select j.status, p.status into job_status, previous
    from os.parts p join os.jobs j on j.id = p.job_id
   where p.id = part and p.job_id = parent;
  if not found then
    raise exception 'os.part_transition: the job has no such part' using errcode = 'invalid_parameter_value';
  end if;

  if job_status in ('delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.part_transition: part.job_ended: no part may move after the job ends' using errcode = 'OS001';
  end if;
  if not (
    (previous = 'waiting' and status = 'ready') or
    (previous = 'ready' and status = 'working') or
    (previous = 'working' and status in ('ready', 'done', 'failed', 'waiting', 'blocked')) or
    (previous in ('failed', 'done', 'blocked') and status = 'waiting')
  ) then
    raise exception 'os.part_transition: part.no_such_move: the law allows no such move' using errcode = 'OS001';
  end if;

  if status = 'working' and job_status = 'received' then
    raise exception 'os.part_transition: part.job_not_routed: route the job first' using errcode = 'OS001';
  end if;
  if previous = 'done' and exists (
    select 1 from os.part_dependencies d join os.parts p on p.id = d.part_id
     where d.needs_id = part and p.status in ('working', 'done')
  ) then
    raise exception 'os.part_transition: part.result_in_use: another part uses this result' using errcode = 'OS001';
  end if;
  if previous in ('failed', 'blocked') and exists (
    select 1 from os.part_dependencies d join os.parts p on p.id = d.needs_id
     where d.part_id = part and p.status in ('failed', 'blocked')
  ) then
    raise exception 'os.part_transition: part.dependency_broken: repair the dependency first' using errcode = 'OS001';
  end if;

  dependent_move := case when status in ('failed', 'blocked') then 'blocked'
                         when status = 'done' then 'ready'
                         when previous = 'done' then 'waiting' end;
  -- UNION visits a part once even when several paths reach it. Only a failure follows a second edge.
  affected := array(
    with recursive reached(id) as (
      select part
      union
      select d.part_id from reached r join os.part_dependencies d on d.needs_id = r.id
       where d.job_id = parent and dependent_move is not null and (r.id = part or dependent_move = 'blocked')
    )
    select p.id from reached r join os.parts p on p.id = r.id
     where p.job_id = parent and
           (p.id = part or
            (dependent_move = 'blocked' and p.status in ('waiting', 'ready')) or
            (dependent_move = 'ready' and p.status = 'waiting') or
            (dependent_move = 'waiting' and p.status = 'ready'))
     order by p.id for no key update of p
  );

  for moving, leaving in
    select p.id, p.status from os.parts p where p.id = any(affected)
     order by (p.id = part) desc, p.id
  loop
    arriving := case when moving = part then status else dependent_move end;
    if arriving in ('ready', 'working') then
      if exists (
        select 1 from os.part_dependencies d join os.parts p on p.id = d.needs_id
         where d.part_id = moving and p.status <> 'done'
      ) then
        if moving = part then
          raise exception 'os.part_transition: part.dependency_not_done: every dependency must finish first' using errcode = 'OS001';
        end if;
        continue;
      end if;
    end if;

    payload := pg_catalog.jsonb_build_object('from', leaving);
    if moving <> part then
      payload := payload || pg_catalog.jsonb_build_object('after', part);
    end if;
    made := os.fn_event('part.' || arriving, actor, null, null, null, moving, payload, false);
    update os.parts p set status = arriving, status_event_id = made where p.id = moving;
    if moving = part then
      asked_event := made;
    end if;
  end loop;
  return asked_event;
end
$door$;
revoke all on function os.part_transition(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid) from public;
comment on function os.part_transition(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid) is 'door of doors: move a part and its dependents and return the event number of the requested move';
