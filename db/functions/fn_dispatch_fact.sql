create or replace function os.fn_dispatch_fact(request pg_catalog.uuid) returns pg_catalog.text
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
-- Piece 41 supplies the durable execution and reconciliation record.
  select null::pg_catalog.text
$door$;
revoke all on function os.fn_dispatch_fact(pg_catalog.uuid) from public;
comment on function os.fn_dispatch_fact(pg_catalog.uuid) is 'door of doors: reserve the receiver outcome for the dispatch writer';
