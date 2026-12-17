-- A missing tool holds only unfinished work between runs. A need wait
-- ends when every need is met or no part is open. Resume a ruling wait
-- on the same terms once he has allowed every question of the job. A
-- choice or approval needs an answer to the latest question, even a no.
create or replace function os.needs_sweep() returns table (answer pg_catalog.text, job pg_catalog.uuid)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service   pg_catalog.uuid;
  candidate pg_catalog.uuid;
  resume    pg_catalog.bool;
begin
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.needs_sweep: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.needs_sweep: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  answer := 'nothing';
  -- Resume an answered wait when no need holds the work. For routed and working jobs we want the opposite.
  for candidate in
    select j.id from os.jobs j
     where j.status in ('received', 'routed', 'working', 'waiting')
       and (j.status = 'routed' or (j.status = 'waiting' and
            (j.waits_on = 'need' or (j.waits_on = 'ruling' and (
              select pg_catalog.bool_and(a.allowed is true)
                from os.screenings s left join os.screening_answers a on a.screening_id = s.id
               where s.job_id = j.id and s.answer = 'asked'
            )) or (j.waits_on in ('choice', 'approval') and (
              select exists (select 1 from os.choices c where c.ask_id = q.id)
                  or exists (select 1 from os.approvals a where a.ask_id = q.id)
                from os.asks q where q.job_id = j.id and q.kind = j.waits_on
               order by q.number desc limit 1
            )))) or
            (j.status = 'working' and not exists (
              select 1 from os.runs r where r.job_id = j.id and r.ended_at is null
            )))
       and (j.status = 'waiting') = (
         j.book_id is null or j.book_id not in (select n.book from os.fn_needs_unmet(null) n)
         or not exists (
           select 1 from os.parts p where p.job_id = j.id and p.status in ('waiting', 'ready', 'working', 'blocked')
         )
       )
  loop
    perform j.id from os.jobs j where j.id = candidate for no key update skip locked;
    if not found then
      answer := 'again';
      continue;
    end if;

    -- Recheck the wait, allowances, runs, grants and parts after taking the job.
    select j.status = 'waiting' into resume from os.jobs j
     where j.id = candidate
       and (j.status = 'routed' or (j.status = 'waiting' and
            (j.waits_on = 'need' or (j.waits_on = 'ruling' and (
              select pg_catalog.bool_and(a.allowed is true)
                from os.screenings s left join os.screening_answers a on a.screening_id = s.id
               where s.job_id = j.id and s.answer = 'asked'
            )) or (j.waits_on in ('choice', 'approval') and (
              select exists (select 1 from os.choices c where c.ask_id = q.id)
                  or exists (select 1 from os.approvals a where a.ask_id = q.id)
                from os.asks q where q.job_id = j.id and q.kind = j.waits_on
               order by q.number desc limit 1
            )))) or
            (j.status = 'working' and not exists (
              select 1 from os.runs r where r.job_id = j.id and r.ended_at is null
            )))
       and (j.status = 'waiting') = (
         j.book_id is null or j.book_id not in (select n.book from os.fn_needs_unmet(null) n)
         or not exists (
           select 1 from os.parts p where p.job_id = j.id and p.status in ('waiting', 'ready', 'working', 'blocked')
         )
       );
    if not found then
      continue;
    end if;
    if resume then
      perform os.job_transition(candidate, 'working', service, null, null);
      answer := 'resumed';
    else
      perform os.job_transition(candidate, 'waiting', service, 'need', null);
      answer := 'waits';
    end if;
    job := candidate;
    exit;
  end loop;
  return next;
end
$door$;
revoke all on function os.needs_sweep() from public;
grant execute on function os.needs_sweep() to os_engine;
comment on function os.needs_sweep() is 'door: pause work missing a tool or, when no need holds it, resume a need wait or one resolved by its answer';
