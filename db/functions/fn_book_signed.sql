-- A savepoint still belongs to the signing transaction. Rewriting the book
-- with its own values later changes its row version but never its signature.
create or replace function os.fn_book_signed() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
begin
  if TG_WHEN <> 'AFTER' or TG_LEVEL <> 'ROW' or TG_OP <> 'INSERT' or TG_NARGS <> 0 or
     TG_RELID not in ('os.books'::pg_catalog.regclass, 'os.book_tools'::pg_catalog.regclass) then
    raise exception 'os.fn_book_signed: use an after insert trigger on each book or need'
      using errcode = 'trigger_protocol_violated';
  end if;
  if TG_RELID = 'os.books'::pg_catalog.regclass then
    if new.signed_in is distinct from pg_catalog.pg_current_xact_id() then
      raise exception 'os.fn_book_signed: sign the version in this transaction' using errcode = 'restrict_violation';
    end if;
    return null;
  end if;
  if not exists (
    select 1 from os.books b where b.id = new.book_id and b.signed_in = pg_catalog.pg_current_xact_id()
  ) then
    raise exception 'os.fn_book_signed: give the needs when signing the version' using errcode = 'restrict_violation';
  end if;
  -- Judge the pair now. A later change of wall or reach can leave the need unmet.
  if not exists (
    select 1 from os.seat_roles s cross join os.tools t
     where s.id = new.seat_role_id and t.id = new.tool_id and (s.wall = 'walled' or t.reach = 'door')
  ) then
    raise exception 'os.fn_book_signed: a machine tool needs a walled seat role' using errcode = 'check_violation';
  end if;
  return null;
end
$guard$;
revoke all on function os.fn_book_signed() from public;
comment on function os.fn_book_signed() is 'guard: bind a version and its possible seat and tool pairs to the signing transaction';
