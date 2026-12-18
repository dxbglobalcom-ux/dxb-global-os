-- A return to the same address still invalidates the earlier permission.
create or replace function os.fn_route_generation() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
declare
  changed pg_catalog.bool;
begin
  if TG_WHEN <> 'BEFORE' or TG_LEVEL <> 'ROW' or TG_OP not in ('INSERT','UPDATE') or
     TG_RELID not in ('os.contacts'::pg_catalog.regclass, 'os.channels'::pg_catalog.regclass) then
    raise exception 'os.fn_route_generation: a route requires a contact or channel row'
      using errcode = 'trigger_protocol_violated';
  end if;
  if TG_OP = 'INSERT' then
    if new.route_generation is distinct from 0 then
      raise exception 'os.fn_route_generation: a route starts at zero' using errcode = 'restrict_violation';
    end if;
    return new;
  end if;
  if new.route_generation is distinct from old.route_generation then
    raise exception 'os.fn_route_generation: only a change of endpoint advances its generation'
      using errcode = 'restrict_violation';
  end if;
  if TG_RELID = 'os.contacts'::pg_catalog.regclass then
    changed := new.email collate pg_catalog."C" is distinct from old.email
            or new.erased_at is distinct from old.erased_at;
  else
    changed := new.platform_ref collate pg_catalog."C" is distinct from old.platform_ref
            or new.holder_company_id is distinct from old.holder_company_id
            or new.holder_party_id is distinct from old.holder_party_id;
  end if;
  if changed then
    -- bigint arithmetic refuses overflow.
    new.route_generation := old.route_generation + 1;
  end if;
  return new;
end
$guard$;
revoke all on function os.fn_route_generation() from public;
comment on function os.fn_route_generation() is 'guard: count each change of the address, account or holder exactly once';
