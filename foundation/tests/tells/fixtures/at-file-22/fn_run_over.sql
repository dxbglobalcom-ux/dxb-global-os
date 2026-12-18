-- Take both locks here even when the caller already holds them. Only the fixed job key
-- is needed before the waits. Judge the end on a fresh reading after both.
create or replace function os.fn_run_over(run pg_catalog.uuid, outcome pg_catalog.text) returns table (
  ended_as pg_catalog.text, became pg_catalog.text)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  parent  pg_catalog.uuid;
  child   pg_catalog.uuid;
  holder  pg_catalog.uuid;
  worker  pg_catalog.uuid;
  acting  pg_catalog.uuid;
  job_over pg_catalog.bool;
  ended    pg_catalog.bool;
  result   pg_catalog.text;
  counted  pg_catalog.bool;
  at_cap   pg_catalog.bool;
  gate     pg_catalog.bool;
  asked    pg_catalog.bool := false;
  chosen_version pg_catalog.int4;
  unfinished pg_catalog.bool;
begin
  if run is null or fn_run_over.outcome is null or
     fn_run_over.outcome not in ('done', 'failed', 'broken', 'lost', 'outage', 'withdrawn', 'job_ended') then
    raise exception 'os.fn_run_over: name a run and a valid outcome' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.fn_run_over: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.fn_run_over: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  select r.job_id into parent from os.runs r where r.id = run;
  if not found then
    raise exception 'os.fn_run_over: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;
  perform r.id from os.runs r where r.id = run for no key update;

  select r.part_id, r.opened_by, r.ended_at is not null,
         j.status in ('delivered', 'closed', 'cancelled', 'failed'),
         case when r.agent_id is null then r.opened_by else s.id end,
         (p.rule in ('ceo.choice', 'client.approval')) is true
    into strict child, holder, ended, job_over, worker, gate
    from os.runs r join os.jobs j on j.id = r.job_id
    join os.parts p on p.id = r.part_id
    left join os.agents a on a.id = r.agent_id and a.status = 'active'
    left join os.principals s on s.agent_id = a.id
   where r.id = run;
  if holder <> service then
    raise exception 'os.fn_run_over: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  if ended then
    raise exception 'os.fn_run_over: run.not_current: the run has ended' using errcode = 'OS001';
  end if;

  result := fn_run_over.outcome;
  if job_over then
    result := 'job_ended';
  elsif result = 'job_ended' then
    raise exception 'os.fn_run_over: the job has not ended' using errcode = 'invalid_parameter_value';
  elsif worker is null and result in ('done', 'failed', 'broken') then
    result := 'withdrawn';
  end if;

  if (result = 'done' and gate) or result in ('broken', 'lost', 'outage', 'withdrawn') then
    select exists (
      select 1 from os.part_dependencies d join os.parts n on n.id = d.needs_id
       where d.part_id = child and n.status <> 'done'
    ) into unfinished;
  end if;
  -- The question survives even a lost worker. Only the run that put it
  -- has earned that progress, regardless of when the answer arrives.
  if gate and result in ('done', 'broken', 'lost') then
    asked := exists (select 1 from os.asks q where q.run_id = fn_run_over.run);
  end if;
  if result = 'done' and gate then
    chosen_version := os.fn_gate_met(child);
    if unfinished then
      became := 'waiting';
    elsif chosen_version is not null then
      became := 'done';
      -- Keep this test in step with part_transition. Every work part directly
      -- behind this gate must carry the answer in its current spec.
      if asked and exists (
        select 1 from os.part_dependencies d join os.parts p on p.id = d.part_id
         where d.needs_id = child and p.kind = 'work' and not exists (
           select 1 from os.desk_entries e join os.desk_inputs i on i.job_id = e.job_id and i.spec = e.number
            where e.job_id = parent and e.part_id = p.id and e.kind = 'spec' and not e.closes
              and i.artifact = chosen_version
              and not exists (select 1 from os.desk_entries s where s.job_id = parent and s.replaces = e.number)
         )
      ) then
        became := 'ready';
      end if;
    elsif asked then
      became := 'ready';
    -- A new prerequisite may have finished before its opener. Consult
    -- this job's events only when we would otherwise refuse the run.
    elsif exists (
      select 1 from os.events e join os.part_dependencies d on d.job_id = e.job_id and d.needs_id = e.part_id
       where e.job_id = parent and e.type = 'part.opened' and e.run_id = fn_run_over.run and d.part_id = child
    ) then
      became := 'ready';
    else
      raise exception 'os.fn_run_over: part.not_asked: ask a question or open the work needed first' using errcode = 'OS001';
    end if;
  end if;
  update os.runs r set ended_at = pg_catalog.clock_timestamp(), outcome = result
   where r.id = run returning r.outcome into strict ended_as;

  if job_over then
    perform os.fn_look('os:job:' || parent::pg_catalog.text);
    select p.status into strict became from os.parts p where p.id = child;
    return next;
    return;
  end if;

  counted := result in ('broken', 'lost') and not asked;
  acting := service;
  if result in ('done', 'failed') then
    acting := worker;
    became := coalesce(became, result);
  else
    -- Keep the threshold in step with engine_sweep. It locks the possible
    -- dependents before we decide whether this loss counts.
    select counted and p.attempts >= p.cap - 1 into at_cap from os.parts p where p.id = child;
    if at_cap then
      became := 'blocked';
    elsif unfinished then
      became := 'waiting';
    else
      became := 'ready';
    end if;
  end if;

  -- The job protects the count. Let the law lock all affected parts in id order before
  -- writing it, since a part the cap blocks can have a dependent with a smaller id.
  perform os.part_transition(child, became, acting, run);
  if counted then
    update os.parts p set attempts = p.attempts + 1 where p.id = child and p.attempts < p.cap;
  end if;
  return next;
end
$door$;
revoke all on function os.fn_run_over(pg_catalog.uuid, pg_catalog.text) from public;
comment on function os.fn_run_over(pg_catalog.uuid, pg_catalog.text) is 'door of doors: close the held run, move its part through the law and count only a worker loss';
