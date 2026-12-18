-- The ingress writer assigns a real, independent reader. A matching rule
-- or seat by itself gives no authority. The ordinary doors reject its run.
create or replace function os.fn_reply_bound(part pg_catalog.uuid) returns pg_catalog.bool
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select exists (
    select 1 from os.parts p
      join os.reply_holds h on h.job_id = p.job_id and h.reader_part_id = p.id and h.seat_role_id = p.seat_role_id
      join os.principals s on s.id = h.reader_id and s.agent_id = p.agent_id
      join os.agents a on a.id = p.agent_id and a.seat_role_id = p.seat_role_id and a.status = 'active'
     where p.id = $1 and p.kind = 'check' and p.origin = 'class' and p.rule = 'reply.read' and p.lane = 'seat'
       and not exists (
         select 1 from os.reply_dispositions d where d.source_id = h.source_id and d.source_key = h.source_key
       )
  )
$door$;
revoke all on function os.fn_reply_bound(pg_catalog.uuid) from public;
comment on function os.fn_reply_bound(pg_catalog.uuid) is 'door of doors: verify a reply reader against its outstanding hold';
