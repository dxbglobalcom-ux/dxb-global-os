import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { sortedByBytes } from "../../snapshot/fixtures/the-check.ts";
import { COMMAND_MS } from "../fixtures/the-outside.ts";

// Piece 9's SPEC §5 T3 and §9, and piece 6c's §7: the real chain's fifth file is the first that adds rows outside os —
// its three policies on realtime.messages, a table no chain role owns, and the owner of os's item in that table's ACL.
// Every line it adds to expected/real.outside.txt is written here by hand, and its case, after B.2
// (cases/the-build.ts), reads the thing's final state by the test's own query of pg_policy, pg_depend and the table's
// ACL: a pg_depend line is accepted by the case of the policy it belongs to. The view os.realtime_messages stands in
// os: it and its rule's rows of pg_depend are marked in, and no line of the text. The final state read is the chain's
// whole: the read policy as the ninth file altered it (piece 16) — its text asks os.fn_is_ceo() and it depends on that
// door too; that row's line is the ninth file's, accepted in cases/the-ninth-file.ts.

/** The twenty-one lines the fifth file adds to the real chain's outside text: each policy's row, the rows it depends by, and the ACL item. */
export const THE_FIFTH_FILES_LINES = [
  "added acl pg_class table realtime.messages has os_owner=a/supabase_realtime_admin",
  "added row pg_depend policy os_broadcast_read on realtime.messages -> function realtime.topic() n",
  "added row pg_depend policy os_broadcast_read on realtime.messages -> table column realtime.messages.extension n",
  "added row pg_depend policy os_broadcast_read on realtime.messages -> table realtime.messages a",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table column realtime.messages.event n",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table column realtime.messages.extension n",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table column realtime.messages.id n",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table column realtime.messages.payload n",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table column realtime.messages.private n",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table column realtime.messages.topic n",
  "added row pg_depend policy os_broadcast_send on realtime.messages -> table realtime.messages a",
  "added row pg_depend policy os_broadcast_send_only on realtime.messages -> table column realtime.messages.event n",
  "added row pg_depend policy os_broadcast_send_only on realtime.messages -> table column realtime.messages.extension n",
  "added row pg_depend policy os_broadcast_send_only on realtime.messages -> table column realtime.messages.id n",
  "added row pg_depend policy os_broadcast_send_only on realtime.messages -> table column realtime.messages.payload n",
  "added row pg_depend policy os_broadcast_send_only on realtime.messages -> table column realtime.messages.private n",
  "added row pg_depend policy os_broadcast_send_only on realtime.messages -> table column realtime.messages.topic n",
  "added row pg_depend policy os_broadcast_send_only on realtime.messages -> table realtime.messages a",
  "added row pg_policy policy os_broadcast_read on realtime.messages",
  "added row pg_policy policy os_broadcast_send on realtime.messages",
  "added row pg_policy policy os_broadcast_send_only on realtime.messages",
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

// Every row of pg_depend whose dependent is one of them: what it is built on, and how — put in order by bytes by the case.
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
   where p.polrelid = 'realtime.messages'::pg_catalog.regclass and p.polname like 'os\\_broadcast\\_%'`;

// Every item of the table's ACL and of its columns' whose grantee is the owner of os: by whom, what, and whether it
// may be handed on.
const THE_OWNERS_ITEMS = `
  select 'table by ' || pg_catalog.pg_get_userbyid(i.grantor)::text || ' ' || i.privilege_type || ' option ' || (case when i.is_grantable then 't' else 'f' end)
    from pg_catalog.pg_class c, pg_catalog.aclexplode(c.relacl) i
   where c.oid = 'realtime.messages'::pg_catalog.regclass and i.grantee = 'os_owner'::pg_catalog.regrole
  union all
  select 'column ' || a.attname::text || ' by ' || pg_catalog.pg_get_userbyid(i.grantor)::text || ' ' || i.privilege_type
    from pg_catalog.pg_attribute a, pg_catalog.aclexplode(a.attacl) i
   where a.attrelid = 'realtime.messages'::pg_catalog.regclass and i.grantee = 'os_owner'::pg_catalog.regrole`;

// What the owner of os may do to the table, each privilege a table has, asked of the server — memberships included.
const WHAT_THE_OWNER_MAY = `
  select p || ' ' || (case when pg_catalog.has_table_privilege('os_owner', 'realtime.messages', p) then 't' else 'f' end)
    from pg_catalog.unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN']) with ordinality as asked(p, at)
   order by at`;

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
  step("B.2d (piece 9) every line B.2 accepts from the fifth file, by a query of the test's own: the three policies on realtime.messages — os_broadcast_read lets authenticated select an os: broadcast, and since the ninth file (piece 16) only where os.fn_is_ceo() says the reader is the CEO; os_broadcast_send lets os_owner insert a private os: broadcast, and os_broadcast_send_only, restrictive, lets it insert nothing else, each its one predicate, a send policy's also asking an event named, a payload that is an object and its id the row's — and each row of pg_depend each stands on: the read policy on realtime.topic(), the column extension and the table, and since the ninth file on os.fn_is_ceo(); each send policy on the columns event, extension, id, payload, private and topic and the table, and on no function of pg_catalog; and the owner of os's one item on the table, INSERT by its owner supabase_realtime_admin, not to be handed on, and none on a column: of the table's privileges it may INSERT and nothing else", COMMAND_MS, async () => {
    const [policies, depends, items, may] = await onTheInstance(async (client) => [
      await readUnderAnEmptyPath(client, THE_POLICIES),
      sortedByBytes(await readUnderAnEmptyPath(client, WHAT_THEY_DEPEND_ON)),
      await readUnderAnEmptyPath(client, THE_OWNERS_ITEMS),
      await readUnderAnEmptyPath(client, WHAT_THE_OWNER_MAY),
    ]);
    // One expectation, so that a failure shows every part of the final state that differs.
    expect({ policies, depends, items, may }).toEqual({
      policies: [
        "os_broadcast_read cmd r permissive t to authenticated using ((realtime.topic() ~~ 'os:_%'::text) AND (extension = 'broadcast'::text) AND os.fn_is_ceo()) check -",
        "os_broadcast_send cmd a permissive t to os_owner using - check ((topic ~~ 'os:_%'::text) AND (extension = 'broadcast'::text) AND private AND (event <> ''::text) AND (jsonb_typeof(payload) = 'object'::text) AND ((payload ->> 'id'::text) = (id)::text))",
        "os_broadcast_send_only cmd a permissive f to os_owner using - check ((topic ~~ 'os:_%'::text) AND (extension = 'broadcast'::text) AND private AND (event <> ''::text) AND (jsonb_typeof(payload) = 'object'::text) AND ((payload ->> 'id'::text) = (id)::text))",
      ],
      depends: [
        "os_broadcast_read on column realtime.messages.extension n",
        "os_broadcast_read on relation realtime.messages a",
        "os_broadcast_read on routine os.fn_is_ceo() n",
        "os_broadcast_read on routine realtime.topic() n",
        "os_broadcast_send on column realtime.messages.event n",
        "os_broadcast_send on column realtime.messages.extension n",
        "os_broadcast_send on column realtime.messages.id n",
        "os_broadcast_send on column realtime.messages.payload n",
        "os_broadcast_send on column realtime.messages.private n",
        "os_broadcast_send on column realtime.messages.topic n",
        "os_broadcast_send on relation realtime.messages a",
        "os_broadcast_send_only on column realtime.messages.event n",
        "os_broadcast_send_only on column realtime.messages.extension n",
        "os_broadcast_send_only on column realtime.messages.id n",
        "os_broadcast_send_only on column realtime.messages.payload n",
        "os_broadcast_send_only on column realtime.messages.private n",
        "os_broadcast_send_only on column realtime.messages.topic n",
        "os_broadcast_send_only on relation realtime.messages a",
      ],
      items: ["table by supabase_realtime_admin INSERT option f"],
      may: ["SELECT f", "INSERT t", "UPDATE f", "DELETE f", "TRUNCATE f", "REFERENCES f", "TRIGGER f", "MAINTAIN f"],
    });
  });
}
