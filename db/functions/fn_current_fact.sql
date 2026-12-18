-- A committed old row cannot witness a move. Account for a writer inside
-- a savepoint without mistaking a concurrent writer for one of our children.
create or replace function os.fn_current_fact(writer pg_catalog.xid, written_at pg_catalog.timestamptz)
  returns pg_catalog.bool
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  top_id pg_catalog.numeric;
  distance pg_catalog.numeric;
begin
  if writer is null or written_at is null or written_at < pg_catalog.transaction_timestamp() - '24 hours'::pg_catalog.interval then
    return false;
  end if;
  top_id := pg_catalog.pg_current_xact_id()::pg_catalog.text::pg_catalog.numeric;
  distance := pg_catalog.mod(writer::pg_catalog.text::pg_catalog.numeric
                             - pg_catalog.mod(top_id, 4294967296) + 4294967296, 4294967296);
  if distance >= 2147483648 then
    return false;
  end if;
  return pg_catalog.pg_xact_status((top_id + distance)::pg_catalog.text::pg_catalog.xid8) = 'in progress';
end
$door$;
revoke all on function os.fn_current_fact(pg_catalog.xid, pg_catalog.timestamptz) from public;
comment on function os.fn_current_fact(pg_catalog.xid, pg_catalog.timestamptz) is 'door of doors: require a visible fact written in this transaction or its savepoint';
