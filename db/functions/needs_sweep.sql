-- A missing tool can hold a job between runs. It cannot interrupt work
-- already taken, and supplying it cannot answer any other kind of wait.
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
  for candidate in
    select j.id from os.jobs j
     where j.status in ('received', 'routed', 'working', 'waiting')
       and (j.status = 'routed' or (j.status = 'waiting' and j.waits_on = 'need') or
            (j.status = 'working' and not exists (
              select 1 from os.runs r where r.job_id = j.id and r.ended_at is null
            )))
       and (j.status = 'waiting') = (j.book_id is null or
            j.book_id <> all(array(select n.book from os.fn_needs_unmet(null) n)::pg_catalog.uuid[]))
  loop
    perform j.id from os.jobs j where j.id = candidate for no key update skip locked;
    if not found then
      answer := 'again';
      continue;
    end if;

    -- The wait, the runs and the grants may all have changed. Ask only
    -- about the held job's version now.
    select j.status = 'waiting' into resume from os.jobs j
     where j.id = candidate
       and (j.status = 'routed' or (j.status = 'waiting' and j.waits_on = 'need') or
            (j.status = 'working' and not exists (
              select 1 from os.runs r where r.job_id = j.id and r.ended_at is null
            )))
       and (j.status = 'waiting') = (j.book_id is null or not exists (
             select 1 from os.fn_needs_unmet(j.book_id)
           ));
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
comment on function os.needs_sweep() is 'door: pause one job missing a tool or resume one whose seats are equipped';
