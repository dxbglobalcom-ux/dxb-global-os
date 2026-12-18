-- The law of a part (PLAN.md §2 D). Find the job without holding the part. Only after taking the job's row
-- can we judge either of them, or any dependency. Everyone who changes what the law reads takes that row
-- first, in a transaction that can see what the previous holder left.
-- A failure reaches down the whole chain. Finishing a part, or taking its result back, changes only its
-- immediate dependents. Find the affected rows once and lock them in order of id before making any move.
-- The events have a different order. The part the caller named goes first, so that one test of readiness
-- sees the result just written as well as every earlier result. Every further event names its cause.
create or replace function os.part_transition(part pg_catalog.uuid, status pg_catalog.text, actor pg_catalog.uuid, run pg_catalog.uuid,
  request pg_catalog.uuid default null) returns pg_catalog.int8
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  parent         pg_catalog.uuid;
  job_status     pg_catalog.text;
  previous       pg_catalog.text;
  screening      pg_catalog.bool;
  part_rule      pg_catalog.text;
  job_wait       pg_catalog.text;
  held_request   pg_catalog.uuid;
  carried        pg_catalog.uuid;
  next_request   pg_catalog.uuid;
  gate           pg_catalog.bool;
  chosen_version pg_catalog.int4;
  dependent_move pg_catalog.text;
  affected       pg_catalog.uuid[];
  moving         pg_catalog.uuid;
  leaving        pg_catalog.text;
  arriving       pg_catalog.text;
  payload        pg_catalog.jsonb;
  made           pg_catalog.int8;
  asked_event    pg_catalog.int8;
begin
  if part is null or actor is null or part_transition.status is null or
     part_transition.status not in ('waiting', 'ready', 'working', 'done', 'failed', 'blocked') then
    raise exception 'os.part_transition: name a part, a valid status and an actor' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.part_transition: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if run is not null and not exists (select 1 from os.runs r where r.id = run) then
    raise exception 'os.part_transition: the run has no row' using errcode = 'invalid_parameter_value';
  end if;

  select p.job_id into parent from os.parts p where p.id = part;
  perform j.id from os.jobs j where j.id = parent for no key update;
  if not found then
    raise exception 'os.part_transition: the part has no job to lock' using errcode = 'invalid_parameter_value';
  end if;
  select j.status, p.status, p.rule in ('halal.screen', 'delivery.screen'), (p.rule in ('ceo.choice', 'client.approval')) is true,
         p.rule, j.waits_on, p.request_id
    into job_status, previous, screening, gate, part_rule, job_wait, held_request
    from os.parts p join os.jobs j on j.id = p.job_id
   where p.id = part and p.job_id = parent;
  if not found then
    raise exception 'os.part_transition: the job has no such part' using errcode = 'invalid_parameter_value';
  end if;

  if job_status in ('delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.part_transition: part.job_ended: no part may move after the job ends' using errcode = 'OS001';
  end if;
  if not (
    (previous = 'waiting' and part_transition.status = 'ready') or
    (previous = 'ready' and part_transition.status = 'working') or
    (previous = 'working' and part_transition.status in ('ready', 'done', 'failed', 'waiting', 'blocked')) or
    (previous in ('failed', 'done', 'blocked') and part_transition.status = 'waiting')
  ) then
    raise exception 'os.part_transition: part.no_such_move: the law allows no such move' using errcode = 'OS001';
  end if;

  if part_transition.status = 'working' and job_status = 'received' then
    raise exception 'os.part_transition: part.job_not_routed: route the job first' using errcode = 'OS001';
  end if;
  if request is not null then
    if previous <> 'working' or part_transition.status not in ('waiting', 'done') or
       not os.fn_request_witness(request, part, run, actor,
          case part_transition.status when 'waiting' then 'sample' else 'final' end) then
      raise exception 'os.part_transition: part.request_mismatch: this end needs its own request' using errcode = 'OS001';
    end if;
  elsif part_rule = 'delivery.final' and part_transition.status = 'done' then
    raise exception 'os.part_transition: part.no_request: finish by requesting release' using errcode = 'OS001';
  end if;
  if held_request is not null and part_transition.status = 'ready' and
     os.fn_action_status(held_request) not in ('sent', 'rejected', 'not_sent', 'void') then
    raise exception 'os.part_transition: part.request_open: the sending remains unresolved' using errcode = 'OS001';
  end if;
  if part_transition.status = 'working' then
    if part_rule = 'reply.read' then
      if not os.fn_reply_bound(part) or not (job_status = 'working' or
          (job_status = 'waiting' and job_wait in ('approval', 'release'))) then
        raise exception 'os.part_transition: part.reply_reserved: this reading is not bound' using errcode = 'OS001';
      end if;
    elsif job_status = 'waiting' or os.fn_dependent_held(parent, part) then
      raise exception 'os.part_transition: part.job_waiting: the job or its client gate is waiting' using errcode = 'OS001';
    end if;
  end if;
  -- A claim writes its run first. An end closes it first, even when the part goes straight back.
  if part_transition.status = 'working' and not exists (
    select 1 from os.runs r where r.part_id = part and r.ended_at is null and r.id = run
  ) then
    raise exception 'os.part_transition: part.no_open_run: name the open run of this part' using errcode = 'OS001';
  end if;
  if previous = 'working' and exists (
    select 1 from os.runs r where r.part_id = part and r.ended_at is null
  ) then
    raise exception 'os.part_transition: part.run_open: end the run before moving the part' using errcode = 'OS001';
  end if;
  if screening and previous = 'working' then
    if part_transition.status = 'failed' then
      raise exception 'os.part_transition: part.screen_cannot_fail: report a doubt or a broken seat' using errcode = 'OS001';
    end if;
    -- The run has just closed. An earlier report cannot finish this taking.
    if part_transition.status = 'done' and not exists (
      select 1 from os.runs r where r.id = part_transition.run and r.part_id = part_transition.part
         and r.id = (select n.id from os.runs n where n.part_id = part_transition.part order by n.number desc limit 1)
         and (exists (select 1 from os.screenings s where s.run_id = r.id and s.part_id = r.part_id
                and s.subject = case part_rule when 'halal.screen' then 'order' else 'delivery' end)
           or (part_rule = 'delivery.screen' and exists (
                select 1 from os.delivery_faults f where f.run_id = r.id and f.part_id = r.part_id)))
    ) then
      raise exception 'os.part_transition: part.not_screened: the latest run must report first' using errcode = 'OS001';
    end if;
  end if;
  if (gate or part_rule = 'delivery.final') and previous = 'working' and part_transition.status = 'failed' then
    raise exception 'os.part_transition: part.gate_cannot_fail: ask the question or report a broken seat' using errcode = 'OS001';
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

  dependent_move := case when part_transition.status in ('failed', 'blocked') then 'blocked'
                         when part_transition.status = 'done' then 'ready'
                         when previous = 'done' then 'waiting' end;
  -- UNION visits a part once even when several paths reach it. Both failure and blocking
  -- propagate beyond direct dependents.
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

  if gate and part_transition.status = 'done' then
    chosen_version := os.fn_gate_met(part_transition.part);
    if chosen_version is null then
      raise exception 'os.part_transition: part.gate_open: the gate needs a positive answer' using errcode = 'OS001';
    end if;
    -- Keep this test in step with fn_run_over. Every work part directly
    -- behind this gate must carry the answer in its current spec.
    if exists (
      select 1 from os.part_dependencies d join os.parts p on p.id = d.part_id
       where d.needs_id = part_transition.part and p.kind = 'work' and not exists (
         select 1 from os.desk_entries e join os.desk_inputs i on i.job_id = e.job_id and i.spec = e.number
          where e.job_id = parent and e.part_id = p.id and e.kind = 'spec' and not e.closes
            and i.artifact = chosen_version
            and not exists (select 1 from os.desk_entries s where s.job_id = parent and s.replaces = e.number)
       )
    ) then
      raise exception 'os.part_transition: part.answer_not_handed_on: add the chosen version to each dependent work spec'
        using errcode = 'OS001';
    end if;
  end if;

  for moving, leaving, carried in
    select p.id, p.status, p.request_id from os.parts p where p.id = any(affected)
     order by (p.id = part) desc, p.id
  loop
    arriving := case when moving = part then part_transition.status else dependent_move end;
    if arriving in ('ready', 'working') then
      if carried is not null and os.fn_action_status(carried) not in ('sent', 'rejected', 'not_sent', 'void') then
        continue;
      end if;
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
    next_request := carried;
    if carried is not null then
      payload := payload || pg_catalog.jsonb_build_object('request', carried);
      if arriving = 'ready' then
        next_request := null;
      end if;
    elsif moving = part and request is not null then
      payload := payload || pg_catalog.jsonb_build_object('request', request);
      if arriving = 'waiting' then
        next_request := request;
      end if;
    end if;
    if moving <> part then
      payload := payload || pg_catalog.jsonb_build_object('after', part);
    end if;
    -- Only the part that reached its cap asks for attention. Its dependents tell the cause.
    made := os.fn_event('part.' || arriving, actor, null, null, null, moving, run, payload,
                        moving = part and leaving = 'working' and arriving = 'blocked');
    if leaving in ('failed', 'blocked', 'done') and arriving = 'waiting' then
      update os.parts p set status = arriving, status_event_id = made, request_id = next_request, attempts = 0 where p.id = moving;
    else
      update os.parts p set status = arriving, status_event_id = made, request_id = next_request where p.id = moving;
    end if;
    if arriving = 'ready' then
      notify os_wake;
    end if;
    if moving = part then
      asked_event := made;
    end if;
  end loop;
  return asked_event;
end
$door$;
revoke all on function os.part_transition(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid) from public;
comment on function os.part_transition(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid) is 'door of doors: move a part and its dependents and return the event number of the requested move';
