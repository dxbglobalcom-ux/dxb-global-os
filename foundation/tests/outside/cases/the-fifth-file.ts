import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { COMMAND_MS } from "../fixtures/the-outside.ts";

// Piece 9's SPEC §5 T3 and piece 6c's §7: the real chain's fifth file is the first that adds rows outside os — its two
// policies on realtime.messages, a table no chain role owns. Every line it adds to expected/real.outside.txt is
// written here by hand, and its case, after B.2 (cases/the-build.ts), reads the thing's final state by the test's own
// query of pg_policy and pg_depend: a pg_depend line is accepted by the case of the policy it belongs to.

/** The nine lines the fifth file adds to the real chain's outside text: each policy's row, and the rows it depends by. */
export const THE_FIFTH_FILES_LINES = [
  "added row pg_depend policy os_broadcast_read on realtime.messages -> function realtime.topic() n",
  "added row pg_depend policy os_broadcast_read on realtime.messages -> table column realtime.messages.extension n",
  "added row pg_depend policy os_broadcast_read on realtime.messages -> table realtime.messages a",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table column realtime.messages.extension n",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table column realtime.messages.private n",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table column realtime.messages.topic n",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table realtime.messages a",
  "added row pg_policy policy os_broadcast_read on realtime.messages",
  "added row pg_policy policy os_broadcast_send on realtime.messages",
] as const;

// Read under an empty search_path, so that every name outside pg_catalog is spelled with its schema.
const THE_POLICIES = `
  select p.polname::text || ' cmd ' || p.polcmd::text || ' permissive ' || (case when p.polpermissive then 't' else 'f' end)
         || ' to ' || coalesce((select pg_catalog.string_agg(named.role, ',' order by named.role)
                                  from (select case when r = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(r)::text end as role
                                          from pg_catalog.unnest(p.polroles) r) named), '-')
         || ' using ' || coalesce(pg_catalog.pg_get_expr(p.polqual, p.polrelid), '-')
         || ' check ' || coalesce(pg_catalog.pg_get_expr(p.polwithcheck, p.polrelid), '-')
    from pg_catalog.pg_policy p
   where p.polrelid = 'realtime.messages'::pg_catalog.regclass and p.polname like 'os\\_broadcast\\_%'
   order by p.polname`;

// Every row of pg_depend whose dependent is one of them: what it is built on, and how.
const WHAT_THEY_DEPEND_ON = `
  select p.polname::text || ' on ' || case
           when d.refclassid = 'pg_catalog.pg_class'::pg_catalog.regclass and d.refobjsubid = 0 then 'relation ' || d.refobjid::pg_catalog.regclass::text
           when d.refclassid = 'pg_catalog.pg_class'::pg_catalog.regclass then 'column ' || d.refobjid::pg_catalog.regclass::text || '.' || a.attname::text
           when d.refclassid = 'pg_catalog.pg_proc'::pg_catalog.regclass then 'routine ' || d.refobjid::pg_catalog.regprocedure::text
           else 'another catalogue ' || d.refclassid::pg_catalog.regclass::text end
         || ' ' || d.deptype::text
    from pg_catalog.pg_depend d
    join pg_catalog.pg_policy p on d.classid = 'pg_catalog.pg_policy'::pg_catalog.regclass and d.objid = p.oid
    left join pg_catalog.pg_attribute a on d.refclassid = 'pg_catalog.pg_class'::pg_catalog.regclass and a.attrelid = d.refobjid and a.attnum = d.refobjsubid
   where p.polrelid = 'realtime.messages'::pg_catalog.regclass and p.polname like 'os\\_broadcast\\_%'
   order by 1`;

/** This query's rows, read by the installer in a transaction of their own under an empty search_path. */
async function readUnderAnEmptyPath(client: Client, sql: string): Promise<string[]> {
  await client.query("begin read only");
  try {
    await client.query("set local search_path = ''");
    return await columnOf(client, sql);
  } finally {
    await client.query("rollback");
  }
}

export function afterTheFifthFile(step: Step): void {
  step("B.2d (piece 9) every line B.2 accepts from the fifth file, by a query of the test's own: the two policies on realtime.messages — os_broadcast_read lets authenticated select an os: broadcast, os_broadcast_send lets os_broadcaster insert a private os: broadcast and nothing else, each permissive, each its one predicate — and each row of pg_depend each stands on: the read policy on realtime.topic(), the column extension and the table; the send policy on the columns extension, private and topic and the table", COMMAND_MS, async () => {
    const [policies, depends] = await onTheInstance(async (client) => [
      await readUnderAnEmptyPath(client, THE_POLICIES),
      await readUnderAnEmptyPath(client, WHAT_THEY_DEPEND_ON),
    ]);
    expect(policies).toEqual([
      "os_broadcast_read cmd r permissive t to authenticated using ((realtime.topic() ~~ 'os:_%'::text) AND (extension = 'broadcast'::text)) check -",
      "os_broadcast_send cmd a permissive t to os_broadcaster using - check ((topic ~~ 'os:_%'::text) AND (extension = 'broadcast'::text) AND private)",
    ]);
    expect(depends).toEqual([
      "os_broadcast_read on column realtime.messages.extension n",
      "os_broadcast_read on relation realtime.messages a",
      "os_broadcast_read on routine realtime.topic() n",
      "os_broadcast_send on column realtime.messages.extension n",
      "os_broadcast_send on column realtime.messages.private n",
      "os_broadcast_send on column realtime.messages.topic n",
      "os_broadcast_send on relation realtime.messages a",
    ]);
  });
}
