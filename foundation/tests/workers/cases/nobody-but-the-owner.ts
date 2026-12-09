import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { theOwnerSays } from "../../liveness/fixtures/the-table.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, answersTo, refusedAtTheSchema, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { realText } from "../../separation/fixtures/text-check.ts";
import { stands } from "../../shape/fixtures/the-owners-acts.ts";
import { HASH } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.12 — piece 17's T1.9 in its corrected form (its SPEC §11): no login is granted a table of the
// piece — nobody but the owner. Held as: no DIRECT privilege on the ten for anyone but os_owner, read from the catalogue
// itself (pg_class.relacl through aclexplode; information_schema read as the installer shows nothing); nothing
// effective on them for the four chain logins, PUBLIC and the platform's four roles; of every role that can log in, the
// roles that may SELECT them exactly those the committed separation text says read everything, the superusers and the
// owner; each read of each refused in a real session of each login; and os.principals holding what it held.
//
// How the tables 0012 and 0013 made are found, from the catalogue and the ledger and with no list of names deciding
// which are looked at: the runner writes a schema file's ledger row first and runs the file's text after it, in one
// transaction (foundation/chain/src/run.ts) — so a table was made by the transaction of its file's ledger row. That
// transaction is read off the table's pg_depend row on its schema, written with the table: a grant on the table or a
// column added to it rewrites the table's own pg_class row and leaves that row as it was — 0012 adds a column and two
// keys to os.principals, which is still read as 0008's. A table is read as made by 0012 or 0013 when that transaction
// wrote the ledger row of a schema file numbered after 0011 AND not after 0013: bounded on both sides, so that the next
// piece's tables do not move this lock (the first case shows the upper bound at work). The ten names are literals of
// the assertions, never of the selection. The transaction ids are compared with xid's own equality: no order is read.
// Its limit: a table a file made inside a subtransaction — a `do` block with an exception handler, or a savepoint —
// would carry that subtransaction's id, not the ledger row's, and would be read as older; no file of the chain makes a
// table so, and without-the-bench.test.ts holds that 0012 and 0013 have no `do` block and no savepoint.

/** Every ordinary table of os; `made` is true for those whose making transaction wrote the ledger row of a schema file numbered after 0011 and not after `upTo`. */
const THE_TABLES = (upTo: string) => `
select c.oid, c.relname, c.relowner, c.relacl,
       exists (select 1 from pg_catalog.pg_depend d join os_chain.ledger l on l.xmin = d.xmin
                where d.classid = 'pg_catalog.pg_class'::pg_catalog.regclass and d.objid = c.oid and d.objsubid = 0
                  and d.refclassid = 'pg_catalog.pg_namespace'::pg_catalog.regclass and d.refobjid = c.relnamespace and d.deptype = 'n'
                  and l.kind = 'schema' and pg_catalog.substr(l.file, 1, 4) collate "C" > '0011'
                  and pg_catalog.substr(l.file, 1, 4) collate "C" <= '${upTo}') as made
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'os' and c.relkind in ('r', 'p')`;

/** The reading's bound: the last schema file of the piece. */
const BOUNDED = THE_TABLES("0013");
/** The same reading with its upper bound lifted — the instrument that shows the bound keeps a later file's tables out. */
const UNBOUNDED = THE_TABLES("9999");

const NAMES = (reading: string, made: boolean) => `select t.relname::pg_catalog.text from (${reading}) t where t.made = ${made} order by t.relname::pg_catalog.text collate "C"`;

/** Whatever anyone but os_owner holds DIRECTLY on one of the tables read as made by 0012 and 0013 — its owner, a grant on it, a grant on a column of it. */
const HELD_BUT_BY_THE_OWNER = `
with made as (select * from (${BOUNDED}) t where t.made)
select held.line from (
  select 'os.' || m.relname || ' owned by ' || pg_catalog.pg_get_userbyid(m.relowner) as line from made m where m.relowner <> 'os_owner'::pg_catalog.regrole
  union all
  select 'os.' || m.relname || ' ' || case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::pg_catalog.text end || ' holds ' || pg_catalog.lower(a.privilege_type)
    from made m cross join lateral pg_catalog.aclexplode(coalesce(m.relacl, pg_catalog.acldefault('r', m.relowner))) a
   where a.grantee <> 'os_owner'::pg_catalog.regrole
  union all
  select 'os.' || m.relname || ' column ' || a.attname || ' holds a grant' from made m join pg_catalog.pg_attribute a on a.attrelid = m.oid where a.attacl is not null
) held order by held.line collate "C"`;

/** Each privilege one of these roles holds on one of those tables, or on a column of one — by membership too: what is effective. */
const WHAT_THEY_HOLD = `
with made as (select * from (${BOUNDED}) t where t.made)
select held.line from (
  select 'os.' || m.relname || ' ' || r.role || ' ' || p.privilege || ' on the table' as line
    from made m cross join unnest($1::pg_catalog.text[]) r(role) cross join unnest($2::pg_catalog.text[]) p(privilege)
   where pg_catalog.has_table_privilege(r.role, m.oid, p.privilege)
  union all
  select 'os.' || m.relname || ' ' || r.role || ' ' || p.privilege || ' on a column'
    from made m cross join unnest($1::pg_catalog.text[]) r(role) cross join unnest($3::pg_catalog.text[]) p(privilege)
   where pg_catalog.has_any_column_privilege(r.role, m.oid, p.privilege)
) held order by held.line collate "C"`;

/** Each role of the cluster that can log in, and os_owner, that may SELECT one of the named tables, as the server counts it: `<role> <table>`. */
const WHO_MAY_SELECT = `
select r.rolname::pg_catalog.text || ' ' || t.name as line
  from pg_catalog.pg_roles r cross join unnest($1::pg_catalog.text[]) t(name)
 where (r.rolcanlogin or r.rolname = 'os_owner') and pg_catalog.has_table_privilege(r.oid, pg_catalog.to_regclass('os.' || t.name), 'select')`;

/** os.principals as the catalogue holds it: its owner, every entry of its ACL with its grantor, and any column that carries a grant. */
const THE_PRINCIPALS_HELD = `
select held.line from (
  select 'owner ' || pg_catalog.pg_get_userbyid(c.relowner) as line from pg_catalog.pg_class c where c.oid = 'os.principals'::pg_catalog.regclass
  union all
  select 'acl ' || case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::pg_catalog.text end || ' ' || pg_catalog.lower(a.privilege_type)
         || ' by ' || pg_catalog.pg_get_userbyid(a.grantor) || case when a.is_grantable then ' with grant option' else '' end
    from pg_catalog.pg_class c cross join lateral pg_catalog.aclexplode(coalesce(c.relacl, pg_catalog.acldefault('r', c.relowner))) a
   where c.oid = 'os.principals'::pg_catalog.regclass
  union all
  select 'column ' || a.attname || ' holds a grant' from pg_catalog.pg_attribute a where a.attrelid = 'os.principals'::pg_catalog.regclass and a.attacl is not null
) held order by held.line collate "C"`;

/** The four logins, PUBLIC, and the platform's four roles of its API (piece 16). */
const ASKED = [...THE_FOUR, "public", "anon", "authenticated", "service_role", "authenticator"];
const ON_THE_TABLE = ["select", "insert", "update", "delete", "truncate", "references", "trigger", "maintain"];
const ON_A_COLUMN = ["select", "insert", "update", "references"];

const byCodeUnit = (lines: readonly string[]): string[] => [...lines].sort((one, other) => (one < other ? -1 : one > other ? 1 : 0));

/** The ten tables of SPEC §1, by name, in the reading's order. */
const THE_TEN = byCodeUnit(["departments", "tools", "seat_roles", "seat_role_tools", "agents", "job_types", "books", "book_tools", "model_makers", "models"]);

/** The roles the committed separation text says read everything — each `power <role> reads-all by …` line, the name unquoted — read when the case runs. */
function readersOfEverything(): string[] {
  const named = realText()
    .split("\n")
    .map((line) => /^power ("(?:[^"]|"")*"|[^\s"]+) reads-all by \S+$/.exec(line)?.[1])
    .filter((name): name is string => name !== undefined);
  return named.map((name) => (name.startsWith('"') ? name.slice(1, -1).replaceAll('""', '"') : name));
}

type Reading = { made: string[]; outside: string[]; held: string[]; holding: string[] };

const readingOn = async (installer: Client): Promise<Reading> => ({
  made: await columnOf(installer, NAMES(BOUNDED, true)),
  outside: await columnOf(installer, NAMES(BOUNDED, false)),
  held: await columnOf(installer, HELD_BUT_BY_THE_OWNER),
  holding: await columnOf(installer, WHAT_THEY_HOLD, [ASKED, ON_THE_TABLE, ON_A_COLUMN]),
});

const theReading = (): Promise<Reading> => onTheInstance(readingOn);

const saidOf = (read: Reading): string => `the ${read.made.length} tables read as made by 0012 and 0013: ${read.made.join(" ")} · the ${read.outside.length} others: ${read.outside.join(" ")}`;

export function nobodyButTheOwner(aCase: Step): void {
  aCase("T1.12 the reading, from the catalogue and the ledger with no table named — a table's pg_depend row on its schema, written in the transaction that made it, against the transactions of the ledger rows of the schema files numbered after 0011 and not after 0013, by xid's own equality: on this fresh instance it finds exactly the ten tables of SPEC §1; the others it reads are exactly the other ordinary tables of os, os.principals among them — given a column and two keys by 0012, still read as 0008's; an older table given a column and a grant in a transaction rolled back is still read older; and in a transaction rolled back, a table made in the transaction of a ledger row of a file numbered 0014 is not read as made by 0012 or 0013, where the reading without its upper bound reads it so — the bound keeps the next piece's tables out", LOOK_MS, async () => {
    const read = await theReading();
    const everyTable = await onTheInstance((installer) => columnOf(installer, `select c.relname::pg_catalog.text from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace where n.nspname = 'os' and c.relkind in ('r', 'p') order by c.relname::pg_catalog.text collate "C"`));
    expect(read.made, saidOf(read)).toEqual(THE_TEN);
    expect(read.outside, saidOf(read)).toEqual(everyTable.filter((name) => !THE_TEN.includes(name)));
    expect(read.outside, saidOf(read)).toContain("principals");
    const altered = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        await installer.query("set local role os_owner");
        await installer.query("alter table os.principals add column t1_12_probe pg_catalog.int4");
        await installer.query("grant select on table os.principals to os_engine");
        await installer.query("reset role");
        const rewritten = await valueOf(installer, "select c.xmin = pg_catalog.xid(pg_catalog.pg_current_xact_id()) from pg_catalog.pg_class c where c.oid = 'os.principals'::pg_catalog.regclass");
        return { rewritten, reading: await readingOn(installer) };
      }),
    );
    expect(altered.rewritten, "os.principals's pg_class row rewritten by the transaction that altered it").toBe(true);
    expect(altered.reading.made, saidOf(altered.reading)).toEqual(THE_TEN);
    expect(altered.reading.outside, saidOf(altered.reading)).toEqual(read.outside);
    const later = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        await installer.query(
          "insert into os_chain.ledger (position, file, kind, hash, applied_at, applied_by, runner_version) select max(position) + 1, '0014-t1-12-a-later-file.sql', 'schema', $1, pg_catalog.now(), session_user, '1' from os_chain.ledger",
          [HASH],
        );
        await installer.query("set local role os_owner");
        await installer.query("create table os.t1_12_later (id pg_catalog.uuid)");
        await installer.query("reset role");
        return { bounded: await columnOf(installer, NAMES(BOUNDED, true)), unbounded: await columnOf(installer, NAMES(UNBOUNDED, true)) };
      }),
    );
    expect(later.bounded, "read with the bound").toEqual(THE_TEN);
    // Lifted, the bound lets in every later file's tables, the real ones too: only that this one is among them is held,
    // so that no later piece moves this case.
    expect(later.unbounded, "read without it").toEqual(expect.arrayContaining([...THE_TEN, "t1_12_later"]));
    expect(await stands("os.t1_12_later")).toBe(false);
  });

  aCase("T1.12 no DIRECT privilege on the ten for anyone but os_owner: each is owned by os_owner, and no entry of its ACL — read from pg_class.relacl through aclexplode — nor of a column of it names another role or PUBLIC; and nothing effective, by membership included, for the four chain logins, PUBLIC and the platform's four roles (anon, authenticated, service_role, authenticator): no privilege on a table, none on a column", LOOK_MS, async () => {
    const read = await theReading();
    expect(read.made, saidOf(read)).toEqual(THE_TEN);
    // Each half judged by itself: a red names what is held directly and what is effective alike.
    expect.soft(read.held, `held directly · ${saidOf(read)}`).toEqual([]);
    expect.soft(read.holding, `effective for the nine · ${saidOf(read)}`).toEqual([]);
  });

  aCase("T1.12 of every role of the cluster that can log in, and os_owner, asked has_table_privilege(role, table, 'select') of each of the ten — membership, pg_read_all_data and superuser counted as the server counts them: the roles that answer yes are exactly the roles the committed separation text says read everything (each `power <role> reads-all by …` line of foundation/tests/separation/expected/real.separation.txt, read when the case runs), the superusers the catalogue marks, and os_owner — each of all ten, and no other role of any", LOOK_MS, async () => {
    const readers = readersOfEverything();
    expect(readers.length, "the separation text's reads-all lines").toBeGreaterThan(0);
    const { asked, superusers, mayRead } = await onTheInstance(async (installer) => ({
      asked: byCodeUnit(await columnOf(installer, "select r.rolname::pg_catalog.text from pg_catalog.pg_roles r where r.rolcanlogin or r.rolname = 'os_owner'")),
      superusers: await columnOf(installer, "select r.rolname::pg_catalog.text from pg_catalog.pg_roles r where r.rolsuper"),
      mayRead: byCodeUnit(await columnOf(installer, WHO_MAY_SELECT, [THE_TEN])),
    }));
    const theReaders = new Set([...readers, ...superusers, "os_owner"]);
    const expected = asked.filter((role) => theReaders.has(role)).flatMap((role) => THE_TEN.map((table) => `${role} ${table}`));
    expect(mayRead, `asked: ${asked.join(" ")} · the text's readers: ${readers.join(" ")} · superusers: ${superusers.join(" ")}`).toEqual(byCodeUnit(expected));
  });

  aCase("T1.12 in a real session of each of the four logins, a read of each of the ten tables is refused, 42501: at the table for os_engine, os_executor and os_intake, which may use os; at the schema for os_reader, which holds no USAGE on os — the ten being exactly the tables the catalogue reading finds", LOOK_MS, async () => {
    const read = await theReading();
    expect(read.made, saidOf(read)).toEqual(THE_TEN);
    const reads = THE_TEN.map((table) => `select * from os.${table}`);
    for (const login of THE_FOUR) {
      const answers = await asItself(login, (client) => answersTo(client, reads));
      expect(answers, login).toEqual(THE_TEN.map((table) => (login === "os_reader" ? refusedAtTheSchema("os") : `42501 permission denied for table ${table}`)));
    }
  });

  aCase("T1.12 os.principals holds what it held — as piece 15 states it: owned by os_owner, its ACL os_owner's alone, every privilege of a table granted by os_owner to itself and no other entry, no column carrying a grant — agent_id, 0012's new column, among them; by the catalogue nothing on the table or on a column of it for the four logins, PUBLIC and the platform's four roles, where os_owner holds every one", LOOK_MS, async () => {
    const asked = [...ASKED, "os_owner"];
    const heldOnTheTable = `
select r || ' on the table: ' || coalesce((select pg_catalog.string_agg(p, ' ' order by nth) from unnest($2::text[]) with ordinality as known(p, nth) where pg_catalog.has_table_privilege(r, 'os.principals', p)), 'nothing')
         || ' · on a column: ' || coalesce((select pg_catalog.string_agg(p, ' ' order by nth) from unnest($3::text[]) with ordinality as known(p, nth) where pg_catalog.has_any_column_privilege(r, 'os.principals', p)), 'nothing')
  from unnest($1::text[]) with ordinality as asked(r, at) order by at`;
    const { held, effective } = await onTheInstance(async (installer) => ({
      held: await columnOf(installer, THE_PRINCIPALS_HELD),
      effective: await columnOf(installer, heldOnTheTable, [asked, ON_THE_TABLE, ON_A_COLUMN]),
    }));
    expect(held).toEqual([...byCodeUnit(ON_THE_TABLE).map((privilege) => `acl os_owner ${privilege} by os_owner`), "owner os_owner"]);
    expect(effective).toEqual([
      ...ASKED.map((role) => `${role} on the table: nothing · on a column: nothing`),
      // The instrument is seen to say yes, for every word asked.
      "os_owner on the table: select insert update delete truncate references trigger maintain · on a column: select insert update references",
    ]);
  });

  aCase("T1.12 red, apart: the owner grants SELECT on the first table of the reading to os_engine — the reading still finds the ten; what is held directly is exactly that grant (os.<table> os_engine holds select); what the nine hold is exactly os_engine's SELECT on that table and on its columns; and os_engine's own session reads it. The owner takes it back, in a finally — the reading is as before, and os_engine is refused at the table again", LOOK_MS, async () => {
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
