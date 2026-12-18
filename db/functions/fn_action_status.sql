create or replace function os.fn_action_status(request pg_catalog.uuid) returns pg_catalog.text
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  fact pg_catalog.text;
begin
  if exists (select 1 from os.delivery_receipts r where r.request_id = $1) then
    return 'sent';
  end if;
  fact := os.fn_dispatch_fact($1);
  if fact is not null then
    -- A probe has no delivery receipt. Only its queued, unvoided request
    -- can be settled by the receiver's confirmation alone.
    if fact = 'sent' and exists (
      select 1 from os.action_requests a join os.outbox o on o.request_id = a.id
       where a.id = $1 and a.effect = 'probe' and a.class = 'autonomous'
         and not exists (select 1 from os.action_voids v where v.request_id = a.id)
    ) then return 'sent'; end if;
    return case when fact in ('not_sent', 'executing') then fact else 'unknown' end;
  end if;
  return (
    select case when v.request_id is not null then 'void'
                when r.approved is false then 'rejected'
                when o.request_id is null then 'pending'
                when (a.effect = 'delivery' and os.fn_reply_pending(a.job_id))
                  or (j.status = 'waiting' and j.waits_on not in ('release', 'need')) then 'deferred'
                else 'queued' end
      from os.action_requests a join os.jobs j on j.id = a.job_id
      left join os.action_voids v on v.request_id = a.id
      left join os.releases r on r.request_id = a.id
      left join os.outbox o on o.request_id = a.id
     where a.id = $1
  );
end
$door$;
revoke all on function os.fn_action_status(pg_catalog.uuid) from public;
comment on function os.fn_action_status(pg_catalog.uuid) is 'door of doors: project the durable outcome with receipt and execution ahead of permission';
