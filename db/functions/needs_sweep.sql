-- One transition or a single atomic return/closure per invocation. Every
-- candidate is checked again after acquiring the job. Never wait for an
-- ingress source or an ask while holding the job.
create or replace function os.needs_sweep() returns table (answer pg_catalog.text, job pg_catalog.uuid)
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  service pg_catalog.uuid;
  candidate pg_catalog.uuid;
  item pg_catalog.record;
  decision pg_catalog.text;
  resume pg_catalog.bool;
  -- Roll back just the candidate that acquired locks but made no change.
  -- No helper returns a negative result after a write. Let errors escape.
  skipped constant pg_catalog.text := 'os.needs_sweep: skip unchanged candidate';
begin
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.needs_sweep: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.needs_sweep: the session has no principal' using errcode = 'insufficient_privilege';
  end if;
  answer := 'nothing';

  -- A busy stale head must not hide a later eligible one. A missing
  -- receipt in itself is never evidence of a failed or stale sending.
  for item in select a.job_id, a.request_id from os.fn_action_stale() a loop
    begin
      perform j.id from os.jobs j where j.id = item.job_id for no key update skip locked;
      if not found then
        answer := 'again';
        continue;
      end if;
      decision := os.fn_action_recheck(item.request_id, service, true);
      if decision = 'busy' then answer := 'again'; end if;
      if decision is distinct from 'void' then raise sqlstate 'OS027' using message = skipped; end if;
    exception when sqlstate 'OS027' then
      if sqlerrm <> skipped then raise; end if;
      continue;
    end;
    answer := 'again';
    job := item.job_id;
    return next;
    return;
  end loop;

  -- Resolve the matching part independently of the job wait. Reopen
  -- a rejected final before measuring whether equipment is needed again.
  -- Filter terminal jobs before evaluating any request's dispatch history.
  for candidate in
    with live_waits as materialized (
      select p.job_id, p.request_id, true as paused
        from os.jobs j join os.parts p on p.job_id = j.id
       where j.status in ('working', 'waiting') and p.status = 'waiting' and p.request_id is not null
      union all
      select p.job_id, q.id, false
        from os.jobs j join os.parts p on p.job_id = j.id
        join os.events e on e.id = p.status_event_id
        join os.action_requests q on q.run_id = e.run_id
       where j.status in ('working', 'waiting') and p.rule = 'delivery.final' and p.status = 'done'
         and q.purpose = 'final'
    )
    select w.job_id from live_waits w
     where case os.fn_action_status(w.request_id)
             when 'sent' then w.paused
             when 'rejected' then true
             when 'void' then true
             when 'not_sent' then true
             else false
           end
    union
    select c.job_id from os.job_corrections c join os.jobs j on j.id = c.job_id
     where j.status in ('working', 'waiting') and not exists (
       select 1 from os.correction_returns k where k.correction_id = c.id
     )
  loop
    begin
      perform j.id from os.jobs j where j.id = candidate for no key update skip locked;
      if not found then
        answer := 'again';
        continue;
      end if;
      begin
        perform p.id from os.parts p where p.job_id = candidate order by p.id for no key update nowait;
      exception when lock_not_available then
        answer := 'again';
        raise sqlstate 'OS027' using message = skipped;
      end;
      if os.fn_return_parts(candidate, service) is not true then
        raise sqlstate 'OS027' using message = skipped;
      end if;
    exception when sqlstate 'OS027' then
      if sqlerrm <> skipped then raise; end if;
      continue;
    end;
    notify os_wake;
    answer := 'again';
    job := candidate;
    return next;
    return;
  end loop;

  -- The wide pass computes missing tools once, not once per job.
  for candidate in
    select j.id from os.jobs j
     where j.status in ('routed', 'working', 'waiting')
       and (j.status = 'routed' or
            (j.status = 'waiting' and os.fn_wait_answered(j.id, j.waits_on)) or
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
    begin
      perform j.id from os.jobs j where j.id = candidate for no key update skip locked;
      if not found then
        answer := 'again';
        continue;
      end if;
      select j.status = 'waiting' into resume from os.jobs j
       where j.id = candidate and
         (j.status = 'routed' or
          (j.status = 'waiting' and os.fn_wait_answered(j.id, j.waits_on)) or
          (j.status = 'working' and not exists (
            select 1 from os.runs r where r.job_id = j.id and r.ended_at is null
          )))
         and (j.status = 'waiting') = (
           j.book_id is null or j.book_id not in (select n.book from os.fn_needs_unmet(null) n)
           or not exists (
             select 1 from os.parts p where p.job_id = j.id and p.status in ('waiting', 'ready', 'working', 'blocked')
           )
         );
      if not found then raise sqlstate 'OS027' using message = skipped; end if;
    exception when sqlstate 'OS027' then
      if sqlerrm <> skipped then raise; end if;
      continue;
    end;
    if resume then
      perform os.job_transition(candidate, 'working', service, null, null);
      answer := 'resumed';
    else
      perform os.job_transition(candidate, 'waiting', service, 'need', null);
      answer := 'waits';
    end if;
    job := candidate;
    return next;
    return;
  end loop;

  -- Settlement also runs after restart, without requiring a tool change,
  -- a fresh notification, a waiting job or a live executor.
  for candidate in
    select j.id from os.jobs j join os.job_completion_terms t on t.job_id = j.id
     where j.status = 'working' and t.profile_id is not null
       and not exists (select 1 from os.parts p where p.job_id = j.id
                         and (p.status not in ('done', 'failed') or (p.mandatory and p.status <> 'done')))
       and not exists (select 1 from os.runs r where r.job_id = j.id and r.ended_at is null)
       and not os.fn_reply_pending(j.id)
  loop
    begin
      perform j.id from os.jobs j where j.id = candidate for no key update skip locked;
      if not found then
        answer := 'again';
        continue;
      end if;
      if os.fn_job_complete(candidate, service) is not true then
        raise sqlstate 'OS027' using message = skipped;
      end if;
    exception when sqlstate 'OS027' then
      if sqlerrm <> skipped then raise; end if;
      continue;
    end;
    answer := 'again';
    job := candidate;
    exit;
  end loop;
  return next;
end
$door$;
revoke all on function os.needs_sweep() from public;
grant execute on function os.needs_sweep() to os_engine;
comment on function os.needs_sweep() is 'door: resolve job and delivery waits, return corrections and close only with proof';
