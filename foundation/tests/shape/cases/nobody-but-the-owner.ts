import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { theOwnerSays } from "../../principals/fixtures/the-principals.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, answersTo, refusedAtTheSchema, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { realText } from "../../separation/fixtures/text-check.ts";
import { stands } from "../fixtures/the-owners-acts.ts";

// Piece 17's SPEC §5 T1.9 (§2 decision 14): no login is granted a table — nobody but the owner. Held as three things:
// no DIRECT privilege on the twelve tables for anyone but os_owner; nothing effective on them for the four chain
// logins, PUBLIC and the platform's four roles; and, of every role that can log in, the roles that may SELECT them are
// exactly the roles the committed separation text says read everything, the superusers, and the owner.
//
// How the tables 0010 and 0011 made are found, from the catalogue and the ledger and with no list of names:
// the runner writes a schema file's ledger row first and runs the file's text after it, in one transaction
// (foundation/chain/src/run.ts, `apply`) — so a table was made by the transaction of its file's ledger row. That
// transaction is read off the table's pg_depend row on its schema, written with the table: a grant on the table or a
// column added to it leaves that row as it was, where each rewrites the table's own pg_class row (the first case
// shows both; a SET SCHEMA would rewrite the pg_depend row too, and no file of the chain moves a table). Measured
// 2026-12-09 on a fresh instance: the pg_depend row of each of the twelve carries the xmin of its file's ledger row,
// 0010's eight one transaction, 0011's four the next. The two transaction ids are compared with xid's own equality —
// no order is read, so no wraparound is met. A table is read as made by 0010 or 0011 when its transaction wrote the
// ledger row of a schema file numbered after 0009 AND not after 0011: bounded on both sides since piece 18, whose 0012
// and 0013 make ten tables more, so that a later piece's tables move neither this lock nor its own (piece 18's case
// reads its ten in the same form). On a fresh instance the reading finds the twelve exactly; the others it reads are
// the rest of os, the older tables — which the same reading bounded at 0009 finds — among them; an older table given
// a grant and a column later stays older; and a table made in the transaction of a later file's ledger row is kept out
// by the upper bound alone (the first case).

/** Every ordinary table of os; `made` is true for those whose making transaction wrote the ledger row of a schema file numbered after `after` and not after `upTo`. */
const THE_TABLES = (after: string, upTo: string) => `
select c.oid, n.nspname, c.relname, c.relowner, c.relacl,
       exists (select 1 from pg_catalog.pg_depend d join os_chain.ledger l on l.xmin = d.xmin
                where d.classid = 'pg_catalog.pg_class'::pg_catalog.regclass and d.objid = c.oid and d.objsubid = 0
                  and d.refclassid = 'pg_catalog.pg_namespace'::pg_catalog.regclass and d.refobjid = c.relnamespace and d.deptype = 'n'
                  and l.kind = 'schema' and pg_catalog.substr(l.file, 1, 4) collate "C" > '${after}'
                  and pg_catalog.substr(l.file, 1, 4) collate "C" <= '${upTo}') as made
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'os' and c.relkind in ('r', 'p')`;

/** The reading: the tables 0010 and 0011 made — after 0009, and not after 0011. */
const BOUNDED = THE_TABLES("0009", "0011");
/** The same instrument bounded at 0009: the older tables, made by the files before those two. */
const OLDER = THE_TABLES("0000", "0009");
/** The reading with its upper bound lifted — the instrument that shows the bound keeps a later file's tables out. */
const UNBOUNDED = THE_TABLES("0009", "9999");

const NAMES = (reading: string, made: boolean) => `select t.relname::pg_catalog.text from (${reading}) t where t.made = ${made} order by t.relname::pg_catalog.text collate "C"`;

/** Every ordinary table of os by name, read apart from the reading: what its two halves must make up. */
const EVERY_TABLE_OF_OS = `
select c.relname::pg_catalog.text from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'os' and c.relkind in ('r', 'p') order by c.relname::pg_catalog.text collate "C"`;

/** Whatever anyone but os_owner holds DIRECTLY on one of the tables 0010 and 0011 made — its owner, a grant on it, a grant on a column of it. */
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

/** Every role of the cluster that can log in, and os_owner, which cannot: the roles whose SELECT on the twelve is read. */
const LOGINS_AND_THE_OWNER = "select r.rolname::pg_catalog.text from pg_catalog.pg_roles r where r.rolcanlogin or r.rolname = 'os_owner'";

/** Each of those roles that may SELECT one of the twelve, as the server counts it — membership, pg_read_all_data and superuser included: `<role> <table>`. */
const WHO_MAY_SELECT = `
select r.rolname::pg_catalog.text || ' ' || t.name as line
  from pg_catalog.pg_roles r cross join unnest($1::pg_catalog.text[]) t(name)
 where (r.rolcanlogin or r.rolname = 'os_owner') and pg_catalog.has_table_privilege(r.oid, pg_catalog.to_regclass('os.' || t.name), 'select')`;

/** The superusers, as the catalogue marks them. */
const SUPERUSERS = "select r.rolname::pg_catalog.text from pg_catalog.pg_roles r where r.rolsuper";

/** The four logins, PUBLIC, and the platform's four roles of its API (piece 16). */
const ASKED = [...THE_FOUR, "public", "anon", "authenticated", "service_role", "authenticator"];
const ON_THE_TABLE = ["select", "insert", "update", "delete", "truncate", "references", "trigger", "maintain"];
const ON_A_COLUMN = ["select", "insert", "update", "references"];

/** The twelve tables of SPEC §1, by name. */
const THE_TWELVE = ["companies", "company_legal_homes", "parties", "relationship_kinds", "relationships", "clients", "contacts", "contact_authorities", "platforms", "channel_kinds", "channels", "channel_uses"];

const byCodeUnit = (lines: readonly string[]): string[] => [...lines].sort((one, other) => (one < other ? -1 : one > other ? 1 : 0));

/** The twelve in the reading's order: by name, by code unit. */
const TWELVE_BY_NAME = byCodeUnit(THE_TWELVE);

/** The roles the committed separation text says read everything — each `power <role> reads-all by <how>` line, the name unquoted as quote_ident spells it — read when the case runs. */
function readersOfEverything(): string[] {
  const named = realText()
    .split("\n")
    .map((line) => /^power ("(?:[^"]|"")*"|[^\s"]+) reads-all by \S+$/.exec(line)?.[1])
    .filter((name): name is string => name !== undefined);
  return named.map((name) => (name.startsWith('"') ? name.slice(1, -1).replaceAll('""', '"') : name));
}

type Reading = { made: string[]; others: string[]; older: string[]; held: string[]; holding: string[]; mayRead: string[] };

/** The reading on this session: the tables 0010 and 0011 made, the others, the older tables, what anyone but the owner holds on the first, what the nine hold, and who of the logins and the owner may SELECT the twelve. */
const readingOn = async (installer: Client): Promise<Reading> => ({
  made: await columnOf(installer, NAMES(BOUNDED, true)),
  others: await columnOf(installer, NAMES(BOUNDED, false)),
  older: await columnOf(installer, NAMES(OLDER, true)),
  held: await columnOf(installer, HELD_BUT_BY_THE_OWNER),
  holding: await columnOf(installer, WHAT_THEY_HOLD, [ASKED, ON_THE_TABLE, ON_A_COLUMN]),
  mayRead: byCodeUnit(await columnOf(installer, WHO_MAY_SELECT, [THE_TWELVE])),
});

/** The reading, in one session of the installer's. */
const theReading = (): Promise<Reading> => onTheInstance(readingOn);

const saidOf = (read: Reading): string =>
  `the ${read.made.length} tables read as made by 0010 and 0011: ${read.made.join(" ")} · the ${read.others.length} others: ${read.others.join(" ")} · the ${read.older.length} older: ${read.older.join(" ")}`;

/** Each statement a read of one of the twelve, as a login would say it. */
const READS = THE_TWELVE.map((table) => `select * from os.${table}`);

export function nobodyButTheOwner(aCase: Step): void {
  aCase("T1.9 the reading, from the catalogue and the ledger with no table named — a table's pg_depend row on its schema, written in the transaction that made it and left as it was by a grant or a column added, against the transactions of the ledger rows of the schema files numbered after 0009 and not after 0011, by xid's own equality: on this fresh instance it finds exactly the twelve tables of SPEC §1, and the others it reads are exactly the other ordinary tables of os — the older tables, which the same reading bounded at 0009 finds, among them; an older table given a column and a grant in a transaction rolled back — its pg_class row rewritten by that transaction — is still read older, and the twelve still made; and in a transaction rolled back, a table made in the transaction of a ledger row of a file numbered 0012 is not read as made by 0010 or 0011, where the reading without its upper bound reads it so — the bound keeps a later piece's tables out", LOOK_MS, async () => {
    const read = await theReading();
    const everyTable = await onTheInstance((installer) => columnOf(installer, EVERY_TABLE_OF_OS));
    expect(read.made, saidOf(read)).toEqual(TWELVE_BY_NAME);
    expect(read.others, saidOf(read)).toEqual(everyTable.filter((name) => !THE_TWELVE.includes(name)));
    expect(read.others, saidOf(read)).toEqual(expect.arrayContaining(read.older));
    const [older] = read.older;
    expect(older, saidOf(read)).toEqual(expect.any(String));
    if (older === undefined) return;
    const altered = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        await installer.query("set local role os_owner");
        await installer.query(`alter table os.${older} add column t1_9_probe pg_catalog.int4`);
        await installer.query(`grant select on table os.${older} to os_engine`);
        await installer.query("reset role");
        const rewritten = await valueOf(installer, "select c.xmin = pg_catalog.xid(pg_catalog.pg_current_xact_id()) from pg_catalog.pg_class c where c.oid = pg_catalog.to_regclass($1)", [`os.${older}`]);
        return { rewritten, reading: await readingOn(installer) };
      }),
    );
    expect(altered.rewritten, `os.${older}'s pg_class row rewritten by the transaction that altered it`).toBe(true);
    expect(altered.reading.made, saidOf(altered.reading)).toEqual(TWELVE_BY_NAME);
    expect(altered.reading.others, saidOf(altered.reading)).toEqual(read.others);
    expect(altered.reading.older, saidOf(altered.reading)).toEqual(read.older);
    const later = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        await installer.query(
          "insert into os_chain.ledger (position, file, kind, hash, applied_at, applied_by, runner_version) select max(position) + 1, '0012-t1-9-a-later-file.sql', 'schema', pg_catalog.repeat('a', 64), pg_catalog.now(), session_user, '1' from os_chain.ledger",
        );
        await installer.query("set local role os_owner");
        await installer.query("create table os.t1_9_later (id pg_catalog.uuid)");
        await installer.query("reset role");
        return { bounded: await columnOf(installer, NAMES(BOUNDED, true)), unbounded: await columnOf(installer, NAMES(UNBOUNDED, true)) };
      }),
    );
    expect(later.bounded, "read with the bound").toEqual(TWELVE_BY_NAME);
    // Lifted, the bound lets in every later file's tables, the real ones too: only that this one is among them is held,
    // so that no later piece moves this case.
    expect(later.unbounded, "read without it").toEqual(expect.arrayContaining([...TWELVE_BY_NAME, "t1_9_later"]));
    expect(await stands("os.t1_9_later")).toBe(false);
  });

  aCase("T1.9 no DIRECT privilege on the twelve for anyone but os_owner: each is owned by os_owner, and no ACL entry on it or on a column of it names another role or PUBLIC; and nothing effective, by membership included, for the four chain logins, PUBLIC and the platform's four roles (anon, authenticated, service_role, authenticator): no privilege on a table, none on a column", LOOK_MS, async () => {
    const read = await theReading();
    expect(read.made, saidOf(read)).toEqual(TWELVE_BY_NAME);
    // Each half judged by itself: a red names what is held directly and what is effective alike.
    expect.soft(read.held, `held directly · ${saidOf(read)}`).toEqual([]);
    expect.soft(read.holding, `effective for the nine · ${saidOf(read)}`).toEqual([]);
  });

  aCase("T1.9 of every role of the cluster that can log in, and os_owner, asked has_table_privilege(role, table, 'select') of each of the twelve — membership, pg_read_all_data and superuser counted as the server counts them: the roles that answer yes are exactly the roles the committed separation text says read everything (each `power <role> reads-all by …` line of foundation/tests/separation/expected/real.separation.txt, read when the case runs), the superusers the catalogue marks, and os_owner — each of them of all twelve, and no other role of any: a new reader of everything is red here", LOOK_MS, async () => {
    const readers = readersOfEverything();
    expect(readers.length, "the separation text's reads-all lines").toBeGreaterThan(0);
    const { asked, superusers, mayRead } = await onTheInstance(async (installer) => ({
      asked: byCodeUnit(await columnOf(installer, LOGINS_AND_THE_OWNER)),
      superusers: await columnOf(installer, SUPERUSERS),
      mayRead: byCodeUnit(await columnOf(installer, WHO_MAY_SELECT, [THE_TWELVE])),
    }));
    const theReaders = new Set([...readers, ...superusers, "os_owner"]);
    const expected = asked.filter((role) => theReaders.has(role)).flatMap((role) => THE_TWELVE.map((table) => `${role} ${table}`));
    expect(mayRead, `asked: ${asked.join(" ")} · the text's readers: ${readers.join(" ")} · superusers: ${superusers.join(" ")}`).toEqual(byCodeUnit(expected));
  });

  aCase("T1.9 in a real session of each of the four logins, a read of each of the twelve tables is refused, 42501: at the table for os_engine, os_executor and os_intake, which may use os; at the schema for os_reader, which holds no USAGE on os and is refused before a table is asked — the twelve being exactly the tables the catalogue reading finds", LOOK_MS, async () => {
    const read = await theReading();
    expect(read.made, saidOf(read)).toEqual(TWELVE_BY_NAME);
    for (const login of THE_FOUR) {
      const answers = await asItself(login, (client) => answersTo(client, READS));
      const refused = (table: string): string => (login === "os_reader" ? refusedAtTheSchema("os") : `42501 permission denied for table ${table}`);
      expect(answers, login).toEqual(THE_TWELVE.map(refused));
    }
  });

  aCase("T1.9 red, apart: the owner grants SELECT on the first table of the reading to os_engine — the reading still finds the twelve; the direct reading names exactly that grant (os.<table> os_engine holds select); what the nine hold is exactly os_engine's SELECT on that table and its columns; the logins that may SELECT gain exactly os_engine on that table; and os_engine's own session reads it. The owner takes it back — the reading is as before, and os_engine is refused at the table again", LOOK_MS, async () => {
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
      expect(withTheGrant.mayRead).toEqual(byCodeUnit([...before.mayRead, `os_engine ${first}`]));
      expect(await asItself("os_engine", (client) => answersTo(client, reading))).toEqual([ALLOWED]);
    } finally {
      if (planted) await theOwnerSays(`revoke select on table os.${first} from os_engine`);
    }
    expect(await theReading()).toEqual(before);
    expect(await asItself("os_engine", (client) => answersTo(client, reading))).toEqual([`42501 permission denied for table ${first}`]);
  });
}
