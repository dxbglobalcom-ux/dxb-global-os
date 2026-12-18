-- Order jobs without locking them. A join that also locks can return a part another worker
-- has just taken, or hold a second job it never returned. Keep only the keys from that read.
-- The stop and lane locks belong before the first row read when those controls arrive.
-- Plan for the requested lane. A generic plan made even an empty lane expensive to check.
create or replace function os.run_claim(lane pg_catalog.text, life pg_catalog.int8) returns table (
  answer pg_catalog.text, run pg_catalog.uuid, job pg_catalog.uuid, part pg_catalog.uuid, agent pg_catalog.uuid)
  language plpgsql security definer set search_path = pg_catalog, pg_temp set lock_timeout = '1s'
  set plan_cache_mode = force_custom_plan
as $door$
declare
  service      pg_catalog.uuid;
  current_life pg_catalog.int8;
  candidates   pg_catalog.uuid[];
  job_count    pg_catalog.int4;
  held_any     pg_catalog.bool := false;
  candidate    pg_catalog.uuid;
  job_status   pg_catalog.text;
  pinned       pg_catalog.uuid;
  next_number  pg_catalog.int4;
  claimed      pg_catalog.timestamptz;
begin
  if run_claim.lane is null or run_claim.lane not in ('seat', 'studio', 'machine') or run_claim.life is null then
    raise exception 'os.run_claim: name a valid lane and an engine life' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.run_claim: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.run_claim: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  select e.life into current_life from os.engines e where e.principal_id = service;
  if not found then
    raise exception 'os.run_claim: engine.not_started: start the engine first' using errcode = 'OS001';
  end if;
  if current_life <> run_claim.life then
    raise exception 'os.run_claim: engine.life_over: this engine life is not current' using errcode = 'OS001';
  end if;

  -- Which workers stand matters here. Their load matters only for the one part we take.
  -- A pre-0023 program.use can have an unnamed immutable part. Resolve
  -- its reviewed recipient on each snapshot, independently of activity.
  -- An unavailable recipient must never fall back to another seat member.
  candidates := array(
    with workers as (
      select a.id, a.seat_role_id from os.agents a join os.principals s on s.agent_id = a.id
       where a.status = 'active'
    )
    select j.id from os.jobs j join os.parts p on p.job_id = j.id
    left join lateral (
      select r.agent_id from os.job_completion_terms t
        join os.completion_profiles f on f.id = t.profile_id and f.trial = 'internal_program'
        join os.principals r on r.id = f.recipient_id
       where t.job_id = p.job_id and p.rule = 'program.use' and p.agent_id is null
    ) recipient on true
     where p.status = 'ready' and p.request_id is null and p.lane = run_claim.lane
       and case when p.rule = 'reply.read'
           then (j.status = 'working' or (j.status = 'waiting' and j.waits_on in ('release', 'approval')))
                and os.fn_reply_bound(p.id)
           else j.status in ('routed', 'working') and not os.fn_dependent_held(j.id, p.id) end
       and (j.book_id is null or j.book_id not in (select n.book from os.fn_needs_unmet(null) n))
       and case when recipient.agent_id is not null then
                  (recipient.agent_id, p.seat_role_id) in (select w.id, w.seat_role_id from workers w)
                when p.agent_id is not null then p.agent_id in (select w.id from workers w)
                else p.lane <> 'seat' or p.seat_role_id in (select w.seat_role_id from workers w) end
       and not exists (
         select 1 from os.part_dependencies d join os.parts n on n.id = d.needs_id
          where d.part_id = p.id and n.status <> 'done'
       )
     group by j.id, j.priority, j.due_at
     order by j.priority desc, j.due_at nulls last, pg_catalog.min(p.status_event_id), j.id
  );
  job_count := pg_catalog.cardinality(candidates);
  if job_count = 0 then
    answer := 'nothing';
    return next;
    return;
  end if;

  -- Only if every job was held do we try the first once more, this time with a bounded wait.
  -- Only a timeout on that job lock becomes 'again'. A timeout writing the run aborts the claim.
  answer := 'again';
  for i in 1 .. job_count + 1 loop
    if i <= job_count then
      candidate := candidates[i];
      perform j.id from os.jobs j where j.id = candidate for no key update skip locked;
      if not found then
        continue;
      end if;
      held_any := true;
    else
      exit when held_any;
      candidate := candidates[1];
      begin
        perform j.id from os.jobs j where j.id = candidate for no key update;
      exception when lock_not_available then
        exit;
      end;
      exit when not found;
    end if;

    -- The job is ours. Repeat the entire test on a fresh snapshot, including the job's status.
    -- For an unnamed seat count open runs across all services and lanes just once.
    with workers as (
      select a.id, a.seat_role_id from os.agents a join os.principals s on s.agent_id = a.id
       where a.status = 'active'
    ), first_part as (
      select p.id, coalesce(p.agent_id, recipient.agent_id) as agent_id, p.lane, p.seat_role_id, j.status, j.book_id
        from os.jobs j join os.parts p on p.job_id = j.id
      left join lateral (
        select r.agent_id from os.job_completion_terms t
          join os.completion_profiles f on f.id = t.profile_id and f.trial = 'internal_program'
          join os.principals r on r.id = f.recipient_id
         where t.job_id = p.job_id and p.rule = 'program.use' and p.agent_id is null
      ) recipient on true
       where j.id = candidate
         and p.status = 'ready' and p.request_id is null and p.lane = run_claim.lane
         and case when p.rule = 'reply.read'
             then (j.status = 'working' or (j.status = 'waiting' and j.waits_on in ('release', 'approval')))
                  and os.fn_reply_bound(p.id)
             else j.status in ('routed', 'working') and not os.fn_dependent_held(j.id, p.id) end
         and (j.book_id is null or j.book_id not in (select n.book from os.fn_needs_unmet(null) n))
         and case when recipient.agent_id is not null then
                    (recipient.agent_id, p.seat_role_id) in (select w.id, w.seat_role_id from workers w)
                  when p.agent_id is not null then p.agent_id in (select w.id from workers w)
                  else p.lane <> 'seat' or p.seat_role_id in (select w.seat_role_id from workers w) end
         and not exists (
           select 1 from os.part_dependencies d join os.parts n on n.id = d.needs_id
            where d.part_id = p.id and n.status <> 'done'
         )
       order by p.status_event_id, p.id limit 1
    )
    select f.id, f.status, f.book_id,
           case when f.agent_id is not null or f.lane <> 'seat' then f.agent_id else (
             select w.id from workers w left join os.runs r on r.agent_id = w.id and r.ended_at is null
              where w.seat_role_id = f.seat_role_id
              group by w.id order by pg_catalog.count(r.id), w.id limit 1
           ) end
      into part, job_status, pinned, agent from first_part f;
    if not found then
      continue;
    end if;

    select coalesce(pg_catalog.max(r.number), 0) + 1 into next_number
      from os.runs r where r.part_id = run_claim.part;
    claimed := pg_catalog.clock_timestamp();
    job := candidate;
    run := pg_catalog.gen_random_uuid();
    -- Do not hold the engine while looking for work. Read its life and looks together at the claim.
    insert into os.runs (id, job_id, part_id, number, agent_id, opened_by, life, claimed_at, renewed_at, renewed_look)
    select run_claim.run, run_claim.job, run_claim.part, next_number, run_claim.agent, service, e.life, claimed, claimed, e.looks
      from os.engines e where e.principal_id = service and e.life = run_claim.life;
    if not found then
      raise exception 'os.run_claim: engine.life_over: this engine life is not current' using errcode = 'OS001';
    end if;
    if job_status = 'routed' then
      perform os.job_transition(job, 'working', service, null, run);
    elsif pinned is not null and exists (select 1 from os.fn_needs_unmet(pinned)) then
      -- A claim on a working job has no job move to catch a loss during the insert.
      raise exception 'os.run_claim: job.need_unmet: equip the seats before starting work' using errcode = 'OS001';
    end if;
    perform os.part_transition(part, 'working', service, run, null);
    answer := 'taken';
    exit;
  end loop;
  return next;
end
$door$;
revoke all on function os.run_claim(pg_catalog.text, pg_catalog.int8) from public;
grant execute on function os.run_claim(pg_catalog.text, pg_catalog.int8) to os_engine;
comment on function os.run_claim(pg_catalog.text, pg_catalog.int8) is 'door: take one eligible part, distinguish a lost race from an empty lane';
