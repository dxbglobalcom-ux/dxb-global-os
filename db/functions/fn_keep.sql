-- What is written is kept (PLAN.md §2 A: append-only is enforced for everyone, the owner included, TRUNCATE too).
-- The one guard every log is given by a trigger of the statement: the statement its trigger names — an UPDATE, a
-- DELETE, a TRUNCATE — is refused before it touches a row, whoever says it and whether or not it would have matched
-- one. A log names all three; a table whose rows may change and never leave names DELETE and TRUNCATE.
-- A TRUNCATE that reaches the table through another's CASCADE is refused with it. What changes the table itself —
-- its trigger dropped or switched off, a column dropped — is not a statement over rows and is not this guard's: no
-- door holds such a statement, and the trigger with its state is a line of the snapshot.
-- A trigger of the statement is not handed down to a partition: a log that is ever partitioned gives each part the
-- guard. A log from which something may lawfully be removed names what its guard leaves out, in its own file.
create or replace function os.fn_keep() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
begin
  if TG_WHEN <> 'BEFORE' or TG_LEVEL <> 'STATEMENT' or TG_OP not in ('UPDATE', 'DELETE', 'TRUNCATE') then
    raise exception 'os.fn_keep: the trigger % on %.% is no BEFORE trigger of the statement on UPDATE, DELETE or TRUNCATE',
      TG_NAME, TG_TABLE_SCHEMA, TG_TABLE_NAME using errcode = 'trigger_protocol_violated';
  end if;
  raise exception 'os.fn_keep: %.% keeps what is written: % is refused', TG_TABLE_SCHEMA, TG_TABLE_NAME, TG_OP
    using errcode = 'restrict_violation';
end
$guard$;
revoke all on function os.fn_keep() from public;
comment on function os.fn_keep() is 'guard: the statement its trigger names — UPDATE, DELETE, TRUNCATE — is refused for everyone';
