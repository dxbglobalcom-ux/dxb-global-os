-- What stands fixed once it is written (PLAN.md §2 A, §2 B, §12 rows 17 and 18). Until this file the database took
-- a change to what a record's meaning hangs on: a use moved to another client, an authority to another contact, an
-- end written a year ahead, changed or cleared, a signed version of a book renumbered or given another path, a model
-- given another maker, a tool another slug, an agent's principal turned into a human's. This file brings the one
-- guard that holds such columns — os.fn_fixed(), in its first form, which is its whole form (db/functions/fn_fixed.sql,
-- from the same commit, says it again on every run) — and gives it to the tables of 0008 and 0010 to 0013 that later
-- files will name by key. A column named plainly never changes once its row is written — the row's own key among
-- them; `end=` names a row's end: written once, never ahead.
-- A key that stands onto one of these tables is said again ON DELETE RESTRICT: under NO ACTION a row something names
-- could be removed and written again under its key, with other values, in one statement.
-- The triggers fire always — also in a session whose replication role is set aside for a restore. They judge a
-- change: a row that stood before this file is not looked at, and a row's removal stays the keys' to refuse.
-- The two comments of 0012 are said again: the database holds what the rows declare of a wall, not what a seat reaches.
set local role os_owner;

create function os.fn_fixed() returns pg_catalog.trigger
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

create trigger relationships_fixed after insert or update on os.relationships
  for each row execute function os.fn_fixed('id', 'company_id', 'party_id', 'kind', 'starts_at', 'end=ends_at');
alter table os.relationships enable always trigger relationships_fixed;

create trigger contact_authorities_fixed after insert or update on os.contact_authorities
  for each row execute function os.fn_fixed('id', 'contact_id', 'relationship_id', 'party_id', 'starts_at', 'end=ends_at');
alter table os.contact_authorities enable always trigger contact_authorities_fixed;

create trigger channel_uses_fixed after insert or update on os.channel_uses
  for each row execute function os.fn_fixed('id', 'channel_id', 'company_id', 'serves', 'client_id', 'role', 'starts_at', 'end=ends_at');
alter table os.channel_uses enable always trigger channel_uses_fixed;

create trigger principals_fixed after update on os.principals
  for each row execute function os.fn_fixed('id', 'kind', 'login', 'agent_id');
alter table os.principals enable always trigger principals_fixed;

create trigger tools_fixed after update on os.tools
  for each row execute function os.fn_fixed('id', 'slug');
alter table os.tools enable always trigger tools_fixed;

create trigger books_fixed after update on os.books
  for each row execute function os.fn_fixed('id', 'job_type_id', 'version', 'path', 'hash');
alter table os.books enable always trigger books_fixed;

create trigger model_makers_fixed after update on os.model_makers
  for each row execute function os.fn_fixed('id', 'slug');
alter table os.model_makers enable always trigger model_makers_fixed;

create trigger models_fixed after update on os.models
  for each row execute function os.fn_fixed('id', 'maker_id', 'maker_ref');
alter table os.models enable always trigger models_fixed;

alter table os.clients drop constraint clients_relationship_fkey,
  add constraint clients_relationship_fkey foreign key (id, company_id, party_id, kind)
    references os.relationships (id, company_id, party_id, kind) on delete restrict;
alter table os.contact_authorities drop constraint contact_authorities_relationship_fkey,
  add constraint contact_authorities_relationship_fkey foreign key (relationship_id, party_id)
    references os.relationships (id, party_id) on delete restrict;
alter table os.seat_role_tools drop constraint seat_role_tools_tool_fkey,
  add constraint seat_role_tools_tool_fkey foreign key (tool_id, tool_reach) references os.tools (id, reach) on delete restrict;
alter table os.book_tools drop constraint book_tools_book_id_fkey,
  add constraint book_tools_book_id_fkey foreign key (book_id) references os.books (id) on delete restrict;
alter table os.book_tools drop constraint book_tools_tool_id_fkey,
  add constraint book_tools_tool_id_fkey foreign key (tool_id) references os.tools (id) on delete restrict;
alter table os.models drop constraint models_maker_id_fkey,
  add constraint models_maker_id_fkey foreign key (maker_id) references os.model_makers (id) on delete restrict;

comment on table os.seat_roles is 'the kinds of seat: what a seat of this role does, and whether it is declared walled — no row gives a seat role declared unwalled a tool whose declared reach is the machine';
comment on table os.seat_role_tools is 'the tools a seat role is given: a row is the grant, and no row pairs a seat role declared unwalled with a tool whose declared reach is the machine';
