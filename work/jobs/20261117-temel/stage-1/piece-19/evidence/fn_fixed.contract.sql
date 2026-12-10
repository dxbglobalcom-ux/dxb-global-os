-- What stands fixed once it is written (PLAN.md §2 A, §2 B; stage-1/BUILD.md §11). The one guard a table is given by
-- a trigger that names its columns: a column named plainly never changes after the row is written; a column named
-- `end=<column>` is a row's end — empty until it is written, written once and never ahead of the server's clock,
-- then never changed and never cleared. An end written in the past is not this guard's to refuse.
-- It is an AFTER trigger of each row, so it judges the row every other rule has already accepted — a check and a
-- key speak first, with their own names — and the row a later BEFORE trigger could still have changed. It judges a
-- change, never a row that stood before its trigger did. It says nothing of a row's removal: a key onto a table
-- that carries this guard is ON DELETE RESTRICT, so a row something names cannot be removed and written again
-- under its key in one statement; and a trigger names the row's own key among its columns.
-- Two values are compared as the server prints them into JSON: equal numbers of another scale read equal, and a
-- column of floats or of JSON is not this guard's to hold. A column added to the table later is free until the
-- trigger is said again.
-- It names no table: the trigger says which columns, and a column the row does not have stops the statement — a
-- misspelled guard guards nothing, loudly. No value of a row stands in a message.
create or replace function os.fn_fixed() returns pg_catalog.trigger
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $guard$
declare
  is_now pg_catalog.jsonb;
  was    pg_catalog.jsonb;
  named  pg_catalog.text;
  an_end pg_catalog.bool;
  col    pg_catalog.text;
begin
  if TG_WHEN <> 'AFTER' or TG_LEVEL <> 'ROW' or TG_OP not in ('INSERT', 'UPDATE') or TG_NARGS = 0 then
    raise exception 'os.fn_fixed: the trigger % on %.% is no AFTER trigger of each row on INSERT or UPDATE that names its columns',
      TG_NAME, TG_TABLE_SCHEMA, TG_TABLE_NAME using errcode = 'trigger_protocol_violated';
  end if;
  is_now := pg_catalog.to_jsonb(new);
  if TG_OP = 'UPDATE' then
    was := pg_catalog.to_jsonb(old);
  end if;
  for i in 0 .. TG_NARGS - 1 loop
    named := TG_ARGV[i];
    an_end := pg_catalog.left(named, 4) = 'end=';
    col := case when an_end then pg_catalog.substr(named, 5) else named end;
    if not (is_now ? col) then
      raise exception 'os.fn_fixed: %.% has no column % for the trigger % to hold',
        TG_TABLE_SCHEMA, TG_TABLE_NAME, pg_catalog.quote_ident(col), TG_NAME using errcode = 'undefined_column';
    end if;
    if not an_end then
      if TG_OP = 'UPDATE' and (was -> col) is distinct from (is_now -> col) then
        raise exception 'os.fn_fixed: % of %.% is fixed once written', pg_catalog.quote_ident(col), TG_TABLE_SCHEMA, TG_TABLE_NAME
          using errcode = 'restrict_violation';
      end if;
    else
      if TG_OP = 'UPDATE' and (was -> col) <> 'null'::pg_catalog.jsonb and (was -> col) is distinct from (is_now -> col) then
        raise exception 'os.fn_fixed: the end % of %.% is written once', pg_catalog.quote_ident(col), TG_TABLE_SCHEMA, TG_TABLE_NAME
          using errcode = 'restrict_violation';
      end if;
      if (is_now -> col) <> 'null'::pg_catalog.jsonb and (TG_OP = 'INSERT' or (was -> col) = 'null'::pg_catalog.jsonb)
         and (is_now ->> col)::pg_catalog.timestamptz > pg_catalog.clock_timestamp() then
        raise exception 'os.fn_fixed: the end % of %.% is written when it takes effect, never ahead', pg_catalog.quote_ident(col), TG_TABLE_SCHEMA, TG_TABLE_NAME
          using errcode = 'restrict_violation';
      end if;
    end if;
  end loop;
  return null;
end
$guard$;
revoke all on function os.fn_fixed() from public;
comment on function os.fn_fixed() is 'guard: the columns a trigger names are fixed once written, and an end is written once, never ahead';
