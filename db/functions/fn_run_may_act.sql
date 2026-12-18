-- Every worker shows its run before acting. Hold it until the act commits, at the same strength
-- a renewal needs. A second act must wait here, never meet the first while raising a shared lock.
-- The other facts are true at the fresh read after that wait. A caller that must also keep the
-- job alive takes the job first. An open run still needs the same engine life and a live
-- job. If it names an agent, that agent must be active and have a principal.
create or replace function os.fn_run_may_act(run pg_catalog.uuid) returns table (job pg_catalog.uuid, part pg_catalog.uuid, actor pg_catalog.uuid)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  holder  pg_catalog.uuid;
  current_run pg_catalog.bool;
  job_over    pg_catalog.bool;
begin
  if run is null then
    raise exception 'os.fn_run_may_act: name a run' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.fn_run_may_act: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.fn_run_may_act: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  perform r.id from os.runs r where r.id = run for no key update;
  if not found then
    raise exception 'os.fn_run_may_act: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  select r.job_id, r.part_id, case when r.agent_id is null then r.opened_by else p.id end,
         r.opened_by, r.ended_at is null and r.life = e.life,
         j.status in ('delivered', 'closed', 'cancelled', 'failed')
    into job, part, actor, holder, current_run, job_over
    from os.runs r
    join os.engines e on e.principal_id = r.opened_by
    join os.jobs j on j.id = r.job_id
    left join os.agents a on a.id = r.agent_id and a.status = 'active'
    left join os.principals p on p.agent_id = a.id
   where r.id = run;
  if holder <> service then
    raise exception 'os.fn_run_may_act: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  if not current_run then
    raise exception 'os.fn_run_may_act: run.not_current: the run or its engine has ended' using errcode = 'OS001';
  end if;
  if job_over then
    raise exception 'os.fn_run_may_act: run.job_ended: the job has ended' using errcode = 'OS001';
  end if;
  if actor is null then
    raise exception 'os.fn_run_may_act: run.agent_not_active: the agent cannot act' using errcode = 'OS001';
  end if;
  if exists (select 1 from os.parts p where p.id = fn_run_may_act.part and p.rule = 'reply.read') then
    raise exception 'os.fn_run_may_act: run.reply_only: this run is bound to an incoming reply' using errcode = 'OS001';
  end if;
  if os.fn_dependent_held(job, part) then
    raise exception 'os.fn_run_may_act: run.correction: the client gate is being reviewed' using errcode = 'OS001';
  end if;
  return next;
end
$door$;
revoke all on function os.fn_run_may_act(pg_catalog.uuid) from public;
comment on function os.fn_run_may_act(pg_catalog.uuid) is 'door of doors: hold a current run and answer which job, part and principal it serves';
