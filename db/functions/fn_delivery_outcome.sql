-- The request lock sequences the two mutually exclusive inserts. A receipt
-- cannot outrun a concurrent void even before the receiver has its own door.
create or replace function os.fn_delivery_outcome() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
declare
  conflict_found pg_catalog.bool;
begin
  if TG_WHEN <> 'BEFORE' or TG_LEVEL <> 'ROW' or TG_OP <> 'INSERT' or
     TG_RELID not in ('os.action_voids'::pg_catalog.regclass, 'os.delivery_receipts'::pg_catalog.regclass) then
    raise exception 'os.fn_delivery_outcome: check an outcome before insertion'
      using errcode = 'trigger_protocol_violated';
  end if;
  perform from os.action_requests r where r.id = new.request_id for no key update;
  if TG_RELID = 'os.delivery_receipts'::pg_catalog.regclass then
    conflict_found := exists (select from os.action_voids v where v.request_id = new.request_id);
  else
    conflict_found := exists (select from os.delivery_receipts r where r.request_id = new.request_id);
  end if;
  if conflict_found then
    raise exception 'os.fn_delivery_outcome: a void and a receipt cannot stand for the same request'
      using errcode = 'restrict_violation';
  end if;
  return new;
end
$guard$;
revoke all on function os.fn_delivery_outcome() from public;
comment on function os.fn_delivery_outcome() is 'guard: voiding a request and confirming receipt exclude one another';
