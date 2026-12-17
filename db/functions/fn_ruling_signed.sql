-- A savepoint belongs to the same signing. Once the transaction ends,
-- even a ruling with no terms has a closed list.
create or replace function os.fn_ruling_signed() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
begin
  if TG_WHEN <> 'AFTER' or TG_LEVEL <> 'ROW' or TG_OP <> 'INSERT' or TG_NARGS <> 0 or
     TG_RELID not in ('os.rulings'::pg_catalog.regclass, 'os.ruling_terms'::pg_catalog.regclass) then
    raise exception 'os.fn_ruling_signed: use an after insert trigger on each ruling or term'
      using errcode = 'trigger_protocol_violated';
  end if;
  if TG_RELID = 'os.rulings'::pg_catalog.regclass then
    if new.signed_in is distinct from pg_catalog.pg_current_xact_id() then
      raise exception 'os.fn_ruling_signed: sign the version in this transaction' using errcode = 'restrict_violation';
    end if;
  elsif not exists (
    select 1 from os.rulings r where r.id = new.ruling_id and not r.withdraws
       and r.signed_in = pg_catalog.pg_current_xact_id()
  ) then
    raise exception 'os.fn_ruling_signed: give terms only when signing a ruling that stands'
      using errcode = 'restrict_violation';
  end if;
  return null;
end
$guard$;
revoke all on function os.fn_ruling_signed() from public;
comment on function os.fn_ruling_signed() is 'guard: a ruling takes terms only at signing and a withdrawal takes none';
