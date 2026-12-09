import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { theOwnerSays } from "../../principals/fixtures/the-principals.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, answersTo, refusedAtTheSchema } from "../../separation/fixtures/attempts-forms.ts";

// Piece 17's SPEC §5 T1.9 (§2 decision 14): no login is granted a table — nobody but the owner.
//
// How the tables a schema file after 0009 made are told apart, from the catalogue and the ledger and with no list of
// names: the runner writes a schema file's ledger row first and runs the file's text after it, in one transaction
// (foundation/chain/src/run.ts, `apply`; the text runs inside one plpgsql block with no exception clause, so no
// subtransaction) — so a table a file made carries, as the xmin of its row in pg_class, the transaction that wrote that
// file's ledger row (measured 2026-12-09: 0010's eight tables and ledger row at one transaction, 0011's four at the
// next). The reading takes every ordinary table of os whose pg_class row was written at or after the transaction of the
// first ledger row of a schema file numbered after 0009 — compared as numbers, which a fresh instance never wraps. At
// or after, not equal to: a grant rewrites the table's pg_class row in a later transaction, and an equality would lose
// the very table a planted grant must show; a later file that alters an older table brings it into the reading, which
// holds it to the same rule — as every table of os is held.

/** The tables of os whose catalogue row is no older than the first schema file numbered after 0009: `made` is 1 for those. */
const THE_TABLES = `
select c.oid, n.nspname, c.relname, c.relowner, c.relacl,
       (c.xmin::pg_catalog.text::pg_catalog.int8 >= (
          select pg_catalog.min(l.xmin::pg_catalog.text::pg_catalog.int8) from os_chain.ledger l
           where l.kind = 'schema' and pg_catalog.substr(l.file, 1, 4)::pg_catalog.int4 > 9)) is true as made
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'os' and c.relkind in ('r', 'p')`;

const NAMES = (made: boolean) => `select t.relname::pg_catalog.text from (${THE_TABLES}) t where t.made = ${made} order by t.relname::pg_catalog.text collate "C"`;

/** Whatever anyone but os_owner holds on one of the tables made after 0009 — its owner, a grant on it, a grant on a column of it. */
const HELD_BUT_BY_THE_OWNER = `
with made as (select * from (${THE_TABLES}) t where t.made)
select held.line from (
  select 'os.' || m.relname || ' owned by ' || pg_catalog.pg_get_userbyid(m.relowner) as line from made m where m.relowner <> 'os_owner'::pg_catalog.regrole
  union all
  select 'os.' || m.relname || ' ' || case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::pg_catalog.text end || ' holds ' || pg_catalog.lower(a.privilege_type)
    from made m cross join lateral pg_catalog.aclexplode(coalesce(m.relacl, pg_catalog.acldefault('r', m.relowner))) a
   where a.grantee <> 'os_owner'::pg_catalog.regrole
  union all
  select 'os.' || m.relname || ' column ' || a.attname || ' holds a grant' from made m join pg_catalog.pg_attribute a on a.attrelid = m.oid where a.attacl is not null
) held order by held.line collate "C"`;

/** Each privilege one of these roles holds on one of those tables, or on a column of one — by membership too. */
const WHAT_THEY_HOLD = `
with made as (select * from (${THE_TABLES}) t where t.made)
select held.line from (
  select 'os.' || m.relname || ' ' || r.role || ' ' || p.privilege || ' on the table' as line
    from made m cross join unnest($1::pg_catalog.text[]) r(role) cross join unnest($2::pg_catalog.text[]) p(privilege)
   where pg_catalog.has_table_privilege(r.role, m.oid, p.privilege)
  union all
  select 'os.' || m.relname || ' ' || r.role || ' ' || p.privilege || ' on a column'
    from made m cross join unnest($1::pg_catalog.text[]) r(role) cross join unnest($3::pg_catalog.text[]) p(privilege)
   where pg_catalog.has_any_column_privilege(r.role, m.oid, p.privilege)
) held order by held.line collate "C"`;

/** The four logins, PUBLIC, and the roles of the platform's API (piece 16). */
const ASKED = [...THE_FOUR, "public", "anon", "authenticated", "service_role", "authenticator"];
const ON_THE_TABLE = ["select", "insert", "update", "delete", "truncate", "references", "trigger", "maintain"];
const ON_A_COLUMN = ["select", "insert", "update", "references"];

/** The twelve tables of SPEC §1, by name. */
const THE_TWELVE = ["companies", "company_legal_homes", "parties", "relationship_kinds", "relationships", "clients", "contacts", "contact_authorities", "platforms", "channel_kinds", "channels", "channel_uses"];

type Reading = { made: string[]; before: string[]; held: string[]; holding: string[] };

/** The reading, in one session of the installer's: the tables made after 0009, those made before, and what anyone but the owner holds on the first. */
const theReading = (): Promise<Reading> =>
  onTheInstance(async (installer) => ({
    made: await columnOf(installer, NAMES(true)),
    before: await columnOf(installer, NAMES(false)),
    held: await columnOf(installer, HELD_BUT_BY_THE_OWNER),
    holding: await columnOf(installer, WHAT_THEY_HOLD, [ASKED, ON_THE_TABLE, ON_A_COLUMN]),
  }));

const saidOf = (read: Reading): string => `the ${read.made.length} tables made after 0009: ${read.made.join(" ")} · the ${read.before.length} made before: ${read.before.join(" ")}`;

/** Each statement a read of one of the twelve, as a login would say it. */
const READS = THE_TWELVE.map((table) => `select * from os.${table}`);

export function nobodyButTheOwner(aCase: Step): void {
  aCase("T1.9 from the catalogue, naming no table: every ordinary table of os that a schema file numbered after 0009 made — read by the transaction its catalogue row was written in against the ledger's, the count said in the message — is owned by os_owner and held by os_owner alone, no grant to anyone else on it or on a column; none of the four logins, PUBLIC, anon, authenticated, service_role or authenticator holds a privilege on it or on a column of it; and the reading tells them apart: the tables made before stand outside it", LOOK_MS, async () => {
    const read = await theReading();
    expect(read.made.length, saidOf(read)).toBeGreaterThan(0);
    expect(read.before.length, saidOf(read)).toBeGreaterThan(0);
    expect(read.made.filter((name) => read.before.includes(name)), saidOf(read)).toEqual([]);
    expect(read.held, saidOf(read)).toEqual([]);
    expect(read.holding, saidOf(read)).toEqual([]);
  });

  aCase("T1.9 in a real session of each of the four logins, a read of each of the twelve tables is refused, 42501: at the table for os_engine, os_executor and os_intake, which may use os; at the schema for os_reader, which holds no USAGE on os and is refused before a table is asked — and the twelve are each among the tables the catalogue reading finds", LOOK_MS, async () => {
    const read = await theReading();
    expect(read.made, saidOf(read)).toEqual(expect.arrayContaining(THE_TWELVE));
    for (const login of THE_FOUR) {
      const answers = await asItself(login, (client) => answersTo(client, READS));
      const refused = (table: string): string => (login === "os_reader" ? refusedAtTheSchema("os") : `42501 permission denied for table ${table}`);
      expect(answers, login).toEqual(THE_TWELVE.map(refused));
    }
  });

  aCase("T1.9 red, apart: the owner grants SELECT on the first table of the reading to os_engine — the reading names exactly that grant (os.<table> os_engine holds select), what the logins hold is exactly os_engine's SELECT on that table and its columns, and os_engine's own session reads it; the owner takes it back — the reading is as before, nothing held, and os_engine is refused at the table again", LOOK_MS, async () => {
    const before = await theReading();
    const [first] = before.made;
    expect(first, saidOf(before)).toEqual(expect.any(String));
    if (first === undefined) return;
    const reading = [`select * from os.${first}`];
    let planted = false;
    try {
      await theOwnerSays(`grant select on table os.${first} to os_engine`);
      planted = true;
      const withTheGrant = await theReading();
      expect(withTheGrant.made).toEqual(before.made);
      expect(withTheGrant.held).toEqual([`os.${first} os_engine holds select`]);
      expect(withTheGrant.holding).toEqual([`os.${first} os_engine select on a column`, `os.${first} os_engine select on the table`]);
      expect(await asItself("os_engine", (client) => answersTo(client, reading))).toEqual([ALLOWED]);
    } finally {
      if (planted) await theOwnerSays(`revoke select on table os.${first} from os_engine`);
    }
    expect(await theReading()).toEqual(before);
    expect(await asItself("os_engine", (client) => answersTo(client, reading))).toEqual([`42501 permission denied for table ${first}`]);
  });
}
