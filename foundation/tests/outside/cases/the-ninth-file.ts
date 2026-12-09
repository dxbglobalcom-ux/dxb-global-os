import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { COMMAND_MS } from "../fixtures/the-outside.ts";

// Piece 16's SPEC §4 and §5 T2, and piece 6c's §7: what the real chain's ninth file adds to expected/real.outside.txt,
// written here by hand, and the case that reads each thing's final state by a query of the test's own, after B.2
// (cases/the-build.ts). Two lines:
// - the read policy on realtime.messages asks os.fn_is_ceo(): the policy's row of pg_depend on that door. The policy's
//   own row is the fifth file's line — "added", whatever its text; cases/the-fifth-file.ts reads the text whole.
// - the data API's login is given the one schema it serves, os (`alter role authenticator set pgrst.db_schemas`): its
//   row of pg_db_role_setting is changed. The inventory reads that catalogue, a dotted setting's value as <hidden>.
// The file also says authenticated's statement timeout, 8s — the value the platform gave it already (MEASURED.md §E):
// its row reads as before, and it is no line. Nothing else of the file stands outside: the schema's USAGE and the
// door's EXECUTE are inside, and the two notices leave no row.

/** The two lines the ninth file adds to the real chain's outside text. */
export const THE_NINTH_FILES_LINES = [
  "added row pg_depend policy os_broadcast_read on realtime.messages -> function os.fn_is_ceo() n",
  "changed row pg_db_role_setting setting for authenticator in *",
] as const;

// The routines the read policy rests on, and how: the regprocedure spelled under an empty search_path.
const THE_READ_POLICYS_ROUTINES = `
  select r.said from (
    select d.refobjid::pg_catalog.regprocedure::text || ' ' || d.deptype::text as said
      from pg_catalog.pg_depend d
      join pg_catalog.pg_policy p on d.classid = 'pg_catalog.pg_policy'::pg_catalog.regclass and d.objid = p.oid
     where p.polrelid = 'realtime.messages'::pg_catalog.regclass and p.polname = 'os_broadcast_read'
       and d.refclassid = 'pg_catalog.pg_proc'::pg_catalog.regclass
  ) r order by r.said collate "C"`;

// The door it rests on, as the catalogue says it: whose, how it runs, what it answers, and who may call it.
const THE_DOOR_IT_ASKS = `
  select pg_catalog.pg_get_userbyid(f.proowner)::text || ' definer=' || f.prosecdef::text || ' returns ' || f.prorettype::pg_catalog.regtype::text
         || ' callers ' || (select pg_catalog.string_agg(g.name, ',' order by g.name collate "C")
                              from (select case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::text end as name
                                      from pg_catalog.aclexplode(f.proacl) a) g)
    from pg_catalog.pg_proc f where f.oid = 'os.fn_is_ceo()'::pg_catalog.regprocedure`;

// A role's own settings for every database, each item as the server stores it, in the order of their bytes — but the
// value of one whose name holds secret, key, token or password, said `(set)` inside the database (piece 16's audit,
// Astra (d)): no raw value of such a setting can reach an assertion's message.
const THE_SETTINGS_OF = `
  select r.said from (
    select case when pg_catalog.split_part(item, '=', 1) operator(pg_catalog.~*) '(secret|key|token|password)'
                then pg_catalog.split_part(item, '=', 1) || '=(set)' else item end as said
      from pg_catalog.pg_db_role_setting s cross join pg_catalog.unnest(s.setconfig) as item
     where s.setrole = $1::pg_catalog.regrole and s.setdatabase = 0
  ) r order by r.said collate "C"`;

/** This query's rows, read by the installer in a transaction of their own under an empty search_path. */
async function readUnderAnEmptyPath(client: Client, sql: string, values: unknown[] = []): Promise<string[]> {
  await client.query("begin read only");
  try {
    await client.query("set local search_path = ''");
    return await columnOf(client, sql, values);
  } finally {
    await client.query("rollback");
  }
}

export function afterTheNinthFile(step: Step): void {
  step("B.2i (piece 16) every line B.2 accepts from the ninth file, by a query of the test's own: the read policy on realtime.messages rests on os.fn_is_ceo() and on realtime.topic(), each a normal dependency — the door os_owner's, a definer, answering a boolean, callable by authenticated and its owner; authenticator's own settings for every database are the platform's three and pgrst.db_schemas=os — the one schema the data API serves; authenticated's are its statement timeout of 8s alone, as the platform had it — no line", COMMAND_MS, async () => {
    const [routines, door, authenticator, authenticated] = await onTheInstance(async (client) => [
      await readUnderAnEmptyPath(client, THE_READ_POLICYS_ROUTINES),
      await readUnderAnEmptyPath(client, THE_DOOR_IT_ASKS),
      await readUnderAnEmptyPath(client, THE_SETTINGS_OF, ["authenticator"]),
      await readUnderAnEmptyPath(client, THE_SETTINGS_OF, ["authenticated"]),
    ]);
    // One expectation, so that a failure shows every part of the final state that differs.
    expect({ routines, door, authenticator, authenticated }).toEqual({
      routines: ["os.fn_is_ceo() n", "realtime.topic() n"],
      door: ["os_owner definer=true returns boolean callers authenticated,os_owner"],
      authenticator: ["lock_timeout=8s", "pgrst.db_schemas=os", "session_preload_libraries=supautils, safeupdate", "statement_timeout=8s"],
      authenticated: ["statement_timeout=8s"],
    });
  });
}
