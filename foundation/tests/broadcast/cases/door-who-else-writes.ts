import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";

// Piece 9's SPEC §8, as §9 corrects it, pinned after the second audit: who else writes and reads an os: row. The two
// send policies are a wall for os_owner and for no one who passes row security; who passes is the platform's own, read
// here from the catalogue by the installer and written by name. A role this bench does not know, or one that passes
// another way, turns a case red: the list is a fact of the platform to be read again, not a wall of the chain's.

/** In every question below `t` is the table, found by its name. */
const T_IS_THE_MESSAGES = "t.oid = 'realtime.messages'::pg_catalog.regclass";

// How a role passes a table's row security (PostgreSQL's check_enable_rls): a superuser always; a role with BYPASSRLS
// always — the attribute is the role's own and is not inherited; whoever has the rights of the table's owner, while
// row security is not forced on the table. Null for a role that is subject to it.
const HOW_IT_PASSES = `
  case when r.rolsuper then 'a superuser'
       else nullif(pg_catalog.concat_ws(', ', case when r.rolbypassrls then 'BYPASSRLS' end,
                                              case when not t.relforcerowsecurity and pg_catalog.pg_has_role(r.oid, t.relowner, 'usage') then 'the owner''s rights' end), '') end`;

/** Every role that holds the privilege `$1` on realtime.messages — its own or inherited — and passes its row security, with how. */
const WHO_PASSES_ROW_SECURITY = `
select r.rolname::text || ': ' || ${HOW_IT_PASSES}
  from pg_catalog.pg_roles r, pg_catalog.pg_class t
 where ${T_IS_THE_MESSAGES} and pg_catalog.has_table_privilege(r.oid, t.oid, $1) and ${HOW_IT_PASSES} is not null
 order by r.rolname collate "C"`;

// A policy applies to a role it names, to a role that has the rights of one it names, and — named for PUBLIC, role 0 — to all.
const THE_INSERT_POLICIES_THAT_APPLY = `
  coalesce((select pg_catalog.string_agg(p.polname::text, ', ' order by p.polname collate "C")
              from pg_catalog.pg_policy p
             where p.polrelid = t.oid and p.polcmd in ('a', '*')
               and exists (select from unnest(p.polroles) as named(role) where case when named.role = 0 then true else pg_catalog.pg_has_role(r.oid, named.role, 'usage') end)), 'no INSERT policy')`;

/** Every role that holds INSERT on realtime.messages and is subject to its row security, with the INSERT policies that apply to it. */
const WHO_INSERTS_UNDER_ROW_SECURITY = `
select r.rolname::text || ': ' || ${THE_INSERT_POLICIES_THAT_APPLY}
  from pg_catalog.pg_roles r, pg_catalog.pg_class t
 where ${T_IS_THE_MESSAGES} and pg_catalog.has_table_privilege(r.oid, t.oid, 'insert') and ${HOW_IT_PASSES} is null
 order by r.rolname collate "C"`;

const THE_TABLES_ROW_SECURITY = `
select 'row security ' || case when t.relrowsecurity then 'on' else 'off' end || ', ' || case when t.relforcerowsecurity then 'forced' else 'not forced' end
       || ', owner ' || pg_catalog.pg_get_userbyid(t.relowner)::text
  from pg_catalog.pg_class t where ${T_IS_THE_MESSAGES}`;

export function doorWhoElseWrites(aCase: Step): void {
  aCase("T1.11 who else may write an os: row is the platform's own: realtime.messages has row security on, not forced, and is supabase_realtime_admin's; of the roles that hold INSERT on it, four pass its row security — the three SPEC §8 names: postgres and service_role by BYPASSRLS, supabase_admin as a superuser — and the table's owner, supabase_realtime_admin, whose rights postgres has too", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await columnOf(installer, THE_TABLES_ROW_SECURITY)).toEqual(["row security on, not forced, owner supabase_realtime_admin"]);
      expect(await columnOf(installer, WHO_PASSES_ROW_SECURITY, ["insert"])).toEqual([
        "postgres: BYPASSRLS, the owner's rights",
        "service_role: BYPASSRLS",
        "supabase_admin: a superuser",
        "supabase_realtime_admin: the owner's rights",
      ]);
    });
  });

  aCase("T1.11 who reads every row, the os: rows among them, is the platform's own: of the roles that hold SELECT on realtime.messages, six pass its row security — the four that write past it, and supabase_etl_admin and supabase_read_only_user by BYPASSRLS", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => columnOf(installer, WHO_PASSES_ROW_SECURITY, ["select"]))).toEqual([
      "postgres: BYPASSRLS, the owner's rights",
      "service_role: BYPASSRLS",
      "supabase_admin: a superuser",
      "supabase_etl_admin: BYPASSRLS",
      "supabase_read_only_user: BYPASSRLS",
      "supabase_realtime_admin: the owner's rights",
    ]);
  });

  aCase("T1.11 the roles that hold INSERT on realtime.messages and are subject to its row security are five, each with the INSERT policies that apply to it: os_owner — os_broadcast_send and os_broadcast_send_only; anon, authenticated, dashboard_user and pg_write_all_data — none", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => columnOf(installer, WHO_INSERTS_UNDER_ROW_SECURITY))).toEqual([
      "anon: no INSERT policy",
      "authenticated: no INSERT policy",
      "dashboard_user: no INSERT policy",
      "os_owner: os_broadcast_send, os_broadcast_send_only",
      "pg_write_all_data: no INSERT policy",
    ]);
  });
}
