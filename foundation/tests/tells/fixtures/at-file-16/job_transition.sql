-- The law of a job (PLAN.md §2 D). The caller answers for the actor. This door alone decides the move
-- and writes its event before it changes the row, so the guard can read the event in the same transaction.
-- A job and all its parts take the same lock first. A key onto the job can still be checked while we hold
-- it. Read the facts in a fresh statement after the wait, including what the last part to finish left us.
-- Delivery counts the parts that exist. A mandatory part must succeed. Optional work may fail, but none
-- may remain open. A wait ends by a move back to work, even between two different waits.
create or replace function os.job_transition(job pg_catalog.uuid, status pg_catalog.text, actor pg_catalog.uuid, waits_on pg_catalog.text) returns pg_catalog.int8
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  previous pg_catalog.text;
  job_type pg_catalog.uuid;
  payload  pg_catalog.jsonb;
  made     pg_catalog.int8;
begin
  if job is null or actor is null or status is null or
     status not in ('received', 'routed', 'working', 'waiting', 'delivered', 'closed', 'cancelled', 'failed') then
    raise exception 'os.job_transition: name a job, a valid status and an actor' using errcode = 'invalid_parameter_value';
  end if;
  if (status = 'waiting') <> (waits_on is not null) or
     waits_on not in ('need', 'ruling', 'choice', 'approval', 'release') then
    raise exception 'os.job_transition: name a valid wait exactly when asking to wait' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.job_transition: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;

  perform j.id from os.jobs j where j.id = job for no key update;
  if not found then
    raise exception 'os.job_transition: the job has no row' using errcode = 'invalid_parameter_value';
  end if;
  select j.status, j.job_type_id into previous, job_type from os.jobs j where j.id = job;

  if not (
    (previous = 'received' and status = 'routed') or
    (previous = 'routed' and status in ('working', 'waiting')) or
    (previous = 'working' and status in ('waiting', 'delivered')) or
    (previous = 'waiting' and status = 'working') or
    (previous = 'delivered' and status = 'closed') or
    (previous in ('received', 'routed', 'working', 'waiting') and status in ('cancelled', 'failed'))
  ) then
    raise exception 'os.job_transition: job.no_such_move: the law allows no such move' using errcode = 'OS001';
  end if;
  if status = 'routed' and job_type is null then
    raise exception 'os.job_transition: job.type_unknown: routing requires a job type' using errcode = 'OS001';
  end if;
  if status = 'delivered' then
    if exists (select 1 from os.parts p where p.job_id = job and p.mandatory and p.status <> 'done') then
      raise exception 'os.job_transition: job.mandatory_part_not_done: every mandatory part must succeed' using errcode = 'OS001';
    end if;
    if exists (select 1 from os.parts p where p.job_id = job and p.status in ('waiting', 'ready', 'working', 'blocked')) then
      raise exception 'os.job_transition: job.part_open: finish all open work before delivery' using errcode = 'OS001';
    end if;
  end if;

  payload := pg_catalog.jsonb_build_object('from', previous);
  if waits_on is not null then
    payload := payload || pg_catalog.jsonb_build_object('on', waits_on);
  end if;
  made := os.fn_event('job.' || status, actor, null, null, job, null, payload, false);
  update os.jobs j
     set status = job_transition.status, waits_on = job_transition.waits_on, status_event_id = made
   where j.id = job;
  return made;
end
$door$;
revoke all on function os.job_transition(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text) from public;
comment on function os.job_transition(pg_catalog.uuid, pg_catalog.text, pg_catalog.uuid, pg_catalog.text) is 'door of doors: judge a job move and return the number of its event';
