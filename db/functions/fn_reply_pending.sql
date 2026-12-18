-- A message is a hold until its own disposition is durable, even before an ask exists.
create or replace function os.fn_reply_pending(job pg_catalog.uuid) returns pg_catalog.bool
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select exists (
    select 1 from os.reply_holds h where h.job_id = $1 and not exists (
      select 1 from os.reply_dispositions d where d.source_id = h.source_id and d.source_key = h.source_key
    )
  )
$door$;
revoke all on function os.fn_reply_pending(pg_catalog.uuid) from public;
comment on function os.fn_reply_pending(pg_catalog.uuid) is 'door of doors: test for unresolved messages on one job';
