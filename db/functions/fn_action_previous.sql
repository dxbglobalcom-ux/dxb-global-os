-- A self-reference at the end of the statement alone would allow a forward link.
create or replace function os.fn_action_previous() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
begin
  if TG_WHEN <> 'BEFORE' or TG_LEVEL <> 'ROW' or TG_OP <> 'INSERT' or
     TG_RELID <> 'os.action_requests'::pg_catalog.regclass then
    raise exception 'os.fn_action_previous: check a request before insertion'
      using errcode = 'trigger_protocol_violated';
  end if;
  if new.previous is not null and not exists (
    select from os.action_requests r
     where r.id = new.previous and r.number < new.number
  ) then
    raise exception 'os.fn_action_previous: a predecessor must already stand with an earlier number'
      using errcode = 'check_violation', table = TG_TABLE_NAME;
  end if;
  return new;
end
$guard$;
revoke all on function os.fn_action_previous() from public;
comment on function os.fn_action_previous() is 'guard: a request may name only a predecessor already written';
