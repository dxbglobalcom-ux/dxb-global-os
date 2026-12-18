-- A stale answer may never clear a later wait. The job transition and
-- both passes of the sweep use this same reading of the current event.
create or replace function os.fn_wait_answered(job pg_catalog.uuid, reason pg_catalog.text) returns pg_catalog.bool
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  witness pg_catalog.jsonb;
begin
  if reason = 'need' then return true; end if;
  if reason in ('choice', 'approval') then
    return coalesce((
      select exists (select 1 from os.choices c where c.ask_id = q.id)
          or exists (select 1 from os.approvals a where a.ask_id = q.id)
        from os.asks q where q.job_id = $1 and q.kind = $2 order by q.number desc limit 1
    ), false);
  end if;
  select e.payload into witness from os.jobs j join os.events e on e.id = j.status_event_id
   where j.id = $1 and j.status = 'waiting' and j.waits_on = reason and e.job_id = j.id;
  if not found then return false; end if;
  if reason = 'release' then
    return coalesce((
      select q.id::pg_catalog.text = witness ->> 'request' and
        (exists (select 1 from os.releases a where a.request_id = q.id)
         or exists (select 1 from os.action_voids v where v.request_id = q.id))
        from os.action_requests q where q.job_id = $1 and q.effect = 'delivery' order by q.number desc limit 1
    ), false);
  end if;
  if reason = 'ruling' then
    -- Earlier order-only waits have no delivery subject. A migration
    -- without an unambiguous binding is refused before it changes a row.
    if witness ->> 'subject' = 'delivery' then
      return exists (
        select 1 from os.screenings s join os.screening_answers a on a.screening_id = s.id
         where s.job_id = $1 and s.subject = 'delivery' and s.answer = 'asked'
           and s.id::pg_catalog.text = witness ->> 'screening'
      );
    end if;
    return coalesce((
      select pg_catalog.bool_and(a.allowed is true) and
             (witness ->> 'screening' is null or pg_catalog.bool_or(s.id::pg_catalog.text = witness ->> 'screening'))
        from os.screenings s left join os.screening_answers a on a.screening_id = s.id
       where s.job_id = $1 and s.answer = 'asked' and s.subject = 'order'
    ), false);
  end if;
  return false;
end
$door$;
revoke all on function os.fn_wait_answered(pg_catalog.uuid, pg_catalog.text) from public;
comment on function os.fn_wait_answered(pg_catalog.uuid, pg_catalog.text) is 'door of doors: check the latest decision and the question bound to the wait';
