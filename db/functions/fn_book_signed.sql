-- A savepoint still belongs to the signing transaction. Rewriting the book
-- with its own values later changes its row version but never its signature.
create or replace function os.fn_book_signed() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
begin
  if TG_WHEN <> 'AFTER' or TG_LEVEL <> 'ROW' or TG_OP <> 'INSERT' or TG_NARGS <> 0 then
    raise exception 'os.fn_book_signed: use an after insert trigger on each need'
      using errcode = 'trigger_protocol_violated';
  end if;
  if not exists (
    select 1 from os.books b where b.id = new.book_id and b.signed_in = pg_catalog.pg_current_xact_id()
  ) then
    raise exception 'os.fn_book_signed: give the needs when signing the version' using errcode = 'restrict_violation';
  end if;
  return null;
end
$guard$;
revoke all on function os.fn_book_signed() from public;
comment on function os.fn_book_signed() is 'guard: a version takes its needs only in the transaction that signs it';
