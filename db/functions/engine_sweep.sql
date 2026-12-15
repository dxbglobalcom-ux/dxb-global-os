-- A start or another sweep can hold the engine row and make us wait. A claim's key
-- check is compatible. Skip busy jobs, runs and affected parts. A conflicting table
-- lock can still make us wait, and fn_look bounds its own waits when sending.
create or replace function os.engine_sweep(life pg_catalog.int8) returns table (
  answer pg_catalog.text, run pg_catalog.uuid, became pg_catalog.text)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service      pg_catalog.uuid;
  current_life pg_catalog.int8;
  last_look    pg_catalog.timestamptz;
  observed     pg_catalog.timestamptz;
  look_count   pg_catalog.int8;
  lost_through pg_catalog.int8;
  parent       pg_catalog.uuid;
  candidate    pg_catalog.uuid;
  child        pg_catalog.uuid;
  blocks_chain pg_catalog.bool;
  reason       pg_catalog.text;
begin
  if engine_sweep.life is null then
    raise exception 'os.engine_sweep: name an engine life' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.engine_sweep: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.engine_sweep: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  perform e.principal_id from os.engines e where e.principal_id = service for no key update;
  if not found then
    raise exception 'os.engine_sweep: engine.not_started: start the engine first' using errcode = 'OS001';
  end if;
  select e.life, e.looks, e.looked_at into current_life, look_count, last_look
    from os.engines e where e.principal_id = service;
  if current_life <> engine_sweep.life then
    raise exception 'os.engine_sweep: engine.life_over: this engine life is not current' using errcode = 'OS001';
  end if;
  observed := pg_catalog.clock_timestamp();
  if last_look > observed or observed - last_look >= '30 seconds'::pg_catalog.interval then
    look_count := look_count + 1;
    update os.engines e set looks = look_count, looked_at = observed where e.principal_id = service;
  end if;
  lost_through := look_count - 4;

  -- The beat's timestamp orders ties. Its look count decides whether the run is lost.
  answer := 'none';
  for parent, candidate in
    select q.job_id, q.id from (
      select r.job_id, r.id, r.renewed_at,
             case when j.status in ('delivered', 'closed', 'cancelled', 'failed') then 1
                  when r.life < current_life then 2
                  when r.agent_id is not null and s.id is null then 3
                  when r.renewed_look <= lost_through then 4 end as urgency
        from os.runs r join os.jobs j on j.id = r.job_id
        left join os.agents a on a.id = r.agent_id and a.status = 'active'
        left join os.principals s on s.agent_id = a.id
       where r.opened_by = service and r.ended_at is null
    ) q where q.urgency is not null order by q.urgency, q.renewed_at, q.id
  loop
    perform j.id from os.jobs j where j.id = parent for no key update skip locked;
    if not found then
      answer := 'again';
      continue;
    end if;
    perform r.id from os.runs r where r.id = candidate for no key update skip locked;
    if not found then
      answer := 'again';
      continue;
    end if;

    -- The worker may have renewed or finished, or the job may have ended, since that reading.
    -- Keep the threshold in step with fn_run_over. We need it before that call to
    -- lock dependents without waiting, and there is no shared door for the test.
    select p.id, p.attempts >= p.cap - 1,
           case when j.status in ('delivered', 'closed', 'cancelled', 'failed') then 'job_ended'
                when r.life < current_life then 'outage'
                when r.agent_id is not null and s.id is null then 'withdrawn'
                when r.renewed_look <= lost_through then 'lost' end
      into child, blocks_chain, reason
      from os.runs r join os.jobs j on j.id = r.job_id
      join os.parts p on p.id = r.part_id
      left join os.agents a on a.id = r.agent_id and a.status = 'active'
      left join os.principals s on s.agent_id = a.id
     where r.id = candidate and r.opened_by = service and r.ended_at is null;
    if reason is null then
      continue;
    end if;

    -- Other doors cannot hold these parts without the job. Even a direct row lock by the
    -- owner must not stall the sweep. Only a loss at the cap can reach a second part.
    -- Take the whole set or release it before ending the run or sending anything.
    if reason <> 'job_ended' then
      begin
        if reason = 'lost' and blocks_chain then
          perform p.id from os.parts p
           where p.job_id = parent and (p.id = child or p.status in ('waiting', 'ready'))
             and p.id in (
               with recursive reached(id) as (
                 select child
                 union
                 select d.part_id from reached t join os.part_dependencies d on d.needs_id = t.id
                  where d.job_id = parent
               )
               select t.id from reached t
             )
           order by p.id for no key update of p nowait;
        else
          perform p.id from os.parts p where p.id = child for no key update nowait;
        end if;
      exception when lock_not_available then
        answer := 'again';
        continue;
      end;
    end if;

    select e.became into strict became from os.fn_run_over(candidate, reason) e;
    run := candidate;
    answer := 'ended';
    exit;
  end loop;
  return next;
end
$door$;
revoke all on function os.engine_sweep(pg_catalog.int8) from public;
grant execute on function os.engine_sweep(pg_catalog.int8) to os_engine;
comment on function os.engine_sweep(pg_catalog.int8) is 'door: count a look when due and end at most one run of this service';
