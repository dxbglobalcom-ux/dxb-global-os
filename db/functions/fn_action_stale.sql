create or replace function os.fn_action_stale() returns table (job_id pg_catalog.uuid, request_id pg_catalog.uuid)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
  set plan_cache_mode = force_custom_plan
as $door$
begin
  -- Cancellation and failure recheck every head (including probes) in
  -- job_transition. Completion requires settled actions. Late outcomes
  -- on ended jobs belong to reconciliation.
  --
  -- Each job has one delivery line and each successor has a higher
  -- number. Find its head before filtering, so a settled head cannot
  -- expose a predecessor. Never limit the set of jobs before locking.
  return query
    with candidates as materialized (
      select a.* from os.jobs j
        cross join lateral (
          select q.* from os.action_requests q
           where q.job_id = j.id and q.effect = 'delivery'
           order by q.number desc limit 1
        ) a
        left join os.releases r on r.request_id = a.id
        left join os.desk_reads s on s.id = a.slice_id
        left join os.screenings sc on sc.id = a.screening_id
        left join os.delivery_reads b on b.run_id = sc.run_id
       where j.status in ('working', 'waiting')
         and r.approved is not false
         and not exists (select 1 from os.action_voids v where v.request_id = a.id)
         and not exists (select 1 from os.delivery_receipts t where t.request_id = a.id)
         and (
             a.ruling_at <> (select pg_catalog.max(x.number) from os.rulings x)
             or exists (select 1 from os.delivery_reads x
                         where x.job_id = a.job_id and x.artifact = a.artifact and x.ordinal > b.ordinal)
             or exists (select 1 from os.delivery_faults x
                         where x.job_id = a.job_id and x.artifact = a.artifact and x.ordinal > b.ordinal)
             or exists (select 1 from os.events e where e.job_id = a.job_id and e.id > a.event_at
                         and e.part_id <> a.part_id and pg_catalog.split_part(e.type, '.', 1) = 'part'
                         and (pg_catalog.split_part(e.type, '.', 2) in ('opened', 'done') or e.payload ->> 'from' = 'done'))
             or exists (select 1 from os.desk_entries d where d.job_id = a.job_id and d.number > s.desk_at
                         and d.number is distinct from r.entry)
             or exists (select 1 from os.job_corrections c where c.job_id = a.job_id)
             or not exists (select 1 from os.fn_action_route(a.job_id, pg_catalog.clock_timestamp()) route
                             where route.issue is null and route.endpoint_hash = a.endpoint_hash)
         )
    )
    select a.job_id, a.id from candidates a
     where os.fn_action_check(a::os.action_requests, case when os.fn_action_status(a.id) = 'pending'
                                                         then 'question' else 'dispatch' end)
           in ('version', 'check', 'choice', 'screen', 'desk', 'authority', 'job')
     order by a.number;
end
$door$;
revoke all on function os.fn_action_stale() from public;
comment on function os.fn_action_stale() is 'door of doors: find stale heads without locks or a fixed prefix, for a second look under the job lock';
