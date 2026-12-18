-- The law of a job (PLAN.md §2 D). The caller answers for the actor. This door alone decides the move
-- and writes its event before it changes the row, so the guard can read the event in the same transaction.
-- A job and all its parts take the same lock first. A key onto the job can still be checked while we hold
-- it. Read the facts in a fresh statement after the wait, including what the last part to finish left us.
-- Delivery counts the parts that exist. A mandatory part must succeed. Optional work may fail, but none
-- may remain open. A wait ends by a move back to work, even between two different waits.
create or replace function os.job_transition(job pg_catalog.uuid, status pg_catalog.text, actor pg_catalog.uuid, waits_on pg_catalog.text, run pg_catalog.uuid) returns pg_catalog.int8
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  previous pg_catalog.text;
  waiting_for pg_catalog.text;
  job_type pg_catalog.uuid;
  pinned   pg_catalog.uuid;
  missing  pg_catalog.record;
  payload  pg_catalog.jsonb;
  question pg_catalog.uuid;
  subject  pg_catalog.text;
  outbound pg_catalog.uuid;
  internal pg_catalog.bool;
  made     pg_catalog.int8;
begin
  if job is null or actor is null or job_transition.status is null or
     job_transition.status not in ('received', 'routed', 'working', 'waiting', 'delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.job_transition: name a job, a valid status and an actor' using errcode = 'invalid_parameter_value';
  end if;
  if (job_transition.status = 'waiting') <> (job_transition.waits_on is not null) or
     job_transition.waits_on not in ('need', 'ruling', 'choice', 'approval', 'release') then
    raise exception 'os.job_transition: name a valid wait exactly when asking to wait' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.job_transition: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if run is not null and not exists (select 1 from os.runs r where r.id = run) then
    raise exception 'os.job_transition: the run has no row' using errcode = 'invalid_parameter_value';
  end if;

  perform j.id from os.jobs j where j.id = job for no key update;
  if not found then
    raise exception 'os.job_transition: the job has no row' using errcode = 'invalid_parameter_value';
  end if;
  select j.status, j.job_type_id, j.book_id, j.waits_on, j.own into previous, job_type, pinned, waiting_for, internal
    from os.jobs j where j.id = job;

  if not (
    (previous = 'received' and job_transition.status = 'routed') or
    (previous = 'routed' and (job_transition.status = 'working' or
      (job_transition.status = 'waiting' and job_transition.waits_on not in ('choice', 'approval', 'release')))) or
    (previous = 'working' and job_transition.status in ('waiting', 'delivered', 'closed')) or
    (previous = 'waiting' and job_transition.status = 'working') or
    (previous = 'delivered' and job_transition.status = 'closed') or
    (previous in ('received', 'routed', 'working', 'waiting') and job_transition.status in ('cancelled', 'failed'))
  ) then
    raise exception 'os.job_transition: job.no_such_move: the law allows no such move' using errcode = 'OS001';
  end if;
  if job_transition.waits_on = 'ruling' then
    select s.id, s.subject into question, subject from os.screenings s
     where s.job_id = job and s.answer = 'asked' and (run is null or s.run_id = run)
       and not exists (select 1 from os.screening_answers a where a.screening_id = s.id)
     order by s.number desc limit 1;
    if not found or exists (
      select 1 from os.screenings s where s.job_id = job and s.answer = 'asked' and s.id <> question
        and not exists (select 1 from os.screening_answers a where a.screening_id = s.id)
    ) then
      raise exception 'os.job_transition: job.no_question: no unique question awaits an answer' using errcode = 'OS001';
    end if;
  elsif job_transition.waits_on = 'release' then
    select q.id into outbound from os.action_requests q
     where q.job_id = job and q.run_id = run and q.requested_by = actor and q.effect = 'delivery'
       and q.class = 'gated' and os.fn_current_fact(q.xmin, q.requested_at)
       and not exists (select 1 from os.action_requests n where n.effect = q.effect and n.line = q.line and n.previous = q.id)
       and not exists (select 1 from os.releases a where a.request_id = q.id)
       and not exists (select 1 from os.action_voids v where v.request_id = q.id);
    if not found or exists (
      select 1 from os.asks q where q.job_id = job
       and not exists (select 1 from os.choices c where c.ask_id = q.id)
       and not exists (select 1 from os.approvals a where a.ask_id = q.id)
    ) or exists (
      select 1 from os.screenings s where s.job_id = job and s.answer = 'asked'
       and not exists (select 1 from os.screening_answers a where a.screening_id = s.id)
    ) then
      raise exception 'os.job_transition: job.no_request: no matching request awaits a decision' using errcode = 'OS001';
    end if;
  end if;
  if job_transition.waits_on in ('choice', 'approval') and not exists (
    select 1 from os.asks q where q.job_id = job_transition.job and q.kind = job_transition.waits_on
       and not exists (select 1 from os.choices c where c.ask_id = q.id)
       and not exists (select 1 from os.approvals a where a.ask_id = q.id)
  ) then
    raise exception 'os.job_transition: job.no_ask: no question awaits an answer' using errcode = 'OS001';
  end if;
  -- A no ends the wait too. Only the gate needs a yes.
  if previous = 'waiting' and job_transition.status = 'working' and not os.fn_wait_answered(job, waiting_for) then
    if waiting_for = 'choice' then
      raise exception 'os.job_transition: job.choice_open: resume only after an answer' using errcode = 'OS001';
    elsif waiting_for = 'approval' then
      raise exception 'os.job_transition: job.approval_open: resume only after an answer' using errcode = 'OS001';
    elsif waiting_for = 'release' then
      raise exception 'os.job_transition: job.release_open: this release is unresolved' using errcode = 'OS001';
    end if;
    raise exception 'os.job_transition: job.ruling_open: the screening question is unresolved' using errcode = 'OS001';
  end if;
  -- Returning from a release wait after the last part needs no tools.
  if job_transition.status = 'working' and pinned is not null and exists (
    select 1 from os.fn_needs_unmet(pinned)
  ) and exists (
    select 1 from os.parts p where p.job_id = job and p.status in ('waiting', 'ready', 'working', 'blocked')
  ) then
    raise exception 'os.job_transition: job.need_unmet: equip the seats before starting work' using errcode = 'OS001';
  end if;
  if job_transition.status = 'routed' and job_type is null then
    raise exception 'os.job_transition: job.type_unknown: routing requires a job type' using errcode = 'OS001';
  end if;
  if job_transition.status = 'delivered' then
    if exists (select 1 from os.parts p where p.job_id = job and p.mandatory and p.status <> 'done') then
      raise exception 'os.job_transition: job.mandatory_part_not_done: every mandatory part must succeed' using errcode = 'OS001';
    end if;
    if exists (select 1 from os.parts p where p.job_id = job and p.status in ('waiting', 'ready', 'working', 'blocked')) then
      raise exception 'os.job_transition: job.part_open: finish all open work before delivery' using errcode = 'OS001';
    end if;
  end if;

  if job_transition.status in ('delivered', 'closed') and not exists (
    select 1 from os.job_completions c where c.job_id = job and c.actor_id = actor
       and os.fn_current_fact(c.xmin, c.completed_at)
       and ((internal and c.kind = 'use' and job_transition.status = 'closed' and previous = 'working')
         or (not internal and c.kind in ('receipt', 'acceptance') and
           (job_transition.status = 'delivered' or previous = 'delivered')))
  ) then
    raise exception 'os.job_transition: job.no_completion: this move requires a matching completion proof' using errcode = 'OS001';
  end if;
  payload := pg_catalog.jsonb_build_object('from', previous);
  if outbound is not null then
    payload := payload || pg_catalog.jsonb_build_object('request', outbound);
  elsif question is not null then
    payload := payload || pg_catalog.jsonb_build_object('screening', question, 'subject', subject);
  end if;
  if job_transition.waits_on is not null then
    payload := payload || pg_catalog.jsonb_build_object('on', job_transition.waits_on);
  end if;
  if job_transition.waits_on = 'need' then
    -- Count and name the first missing grant in the same reading. The last
    -- grant may already have arrived since the caller saw the shortage.
    select n.seat_role, n.tool, pg_catalog.count(*) over () as lacking into missing
      from os.fn_needs_unmet(pinned) n where pinned is not null
     order by n.seat_role, n.tool limit 1;
    payload := payload || pg_catalog.jsonb_build_object('seat_role', missing.seat_role, 'tool', missing.tool,
                                                       'lacking', coalesce(missing.lacking, 0));
  end if;
  made := os.fn_event('job.' || job_transition.status, actor, null, null, job, null, run, payload,
                      job_transition.waits_on is not distinct from 'need');
  update os.jobs j
     set status = job_transition.status, waits_on = job_transition.waits_on, status_event_id = made
   where j.id = job;
  if job_transition.status in ('cancelled', 'failed') then
    for outbound in select q.id from os.action_requests q where q.job_id = job
        and not exists (select 1 from os.action_requests n where n.effect = q.effect and n.line = q.line and n.previous = q.id)
        order by q.number
    loop
      perform os.fn_action_recheck(outbound, actor, false);
    end loop;
  end if;
  -- A part can have been ready all along. Routing or resuming lets the engine take it.
  if job_transition.status = 'routed' or (previous = 'waiting' and job_transition.status = 'working') then
    notify os_wake;
  end if;
  return made;
end
$door$;
revoke all on function os.job_transition(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid) from public;
comment on function os.job_transition(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid) is 'door of doors: judge a job move and return the number of its event';
