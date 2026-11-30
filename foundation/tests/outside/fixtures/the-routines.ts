// What piece 7b's cases judge the real chain's third file with (its SPEC §3, §5 T1.5–T1.8): the file's own text, the
// real chain as it stood before the file, the ACL of every routine outside the new side and the installer's own
// default privileges on routines, each read by a query of the test's own (piece 6c §7: a line of real.outside.txt is
// accepted with a case that reads the thing's final state itself, not the product's lines). For the audits'
// corrections (SPEC §9.1 C1, C2) the same query reads every routine of the database, with its oid, its owner and how
// it runs.
import type { Client } from "pg";
import { chainRoot } from "../../chain/fixtures/chain-on-disk.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { schemaFileOfTheFixture } from "../../snapshot/fixtures/the-chains.ts";
import { sortedByBytes } from "../../snapshot/fixtures/the-check.ts";

/** The real chain's third file: the first that changes anything outside os. */
export const THIRD_FILE = "0003-definer-functions-closed.sql";

/** Its text, read from db/schema when a case runs it by hand — as the wrong role, or a second time. */
export const thirdFileText = (): string => schemaFileOfTheFixture(THIRD_FILE).toString("utf8");

/** A root holding the real chain as it stood before its third file: 0001 and 0002, byte for byte, and no pass. */
export const rootBeforeTheThirdFile = (): string =>
  chainRoot(Object.fromEntries(["0001-roles.sql", "0002-os.sql"].map((name) => [name, schemaFileOfTheFixture(name)])));

/**
 * A routine's ACL as the test reads it: whether pg_proc stores one, and the items of the stored one — or of the
 * owner's default where none is stored — each `<grantee> <privilege> option <t|f> by <grantor>`, sorted by bytes.
 */
export type RoutineAcl = { stored: boolean; items: string[] };

/** By the identity pg_identify_object gives each routine. */
export type RoutineAcls = Map<string, RoutineAcl>;

/**
 * A routine as the corrections' cases read it (SPEC §9.1 C1): its ACL, the oid a closing must not move, and
 * `<definer|invoker> <function|procedure|aggregate|window function> of <owner>`.
 */
export type RoutineRead = RoutineAcl & { oid: string; what: string };

/** By the identity pg_identify_object gives each routine. */
export type RoutinesRead = Map<string, RoutineRead>;

// One row an item of each routine's ACL — the stored one, or the owner's default where none is stored; a routine whose
// stored ACL holds no item answers one row with no item.
const ROUTINES = `
  select (pg_catalog.pg_identify_object('pg_catalog.pg_proc'::pg_catalog.regclass, p.oid, 0)).identity,
         p.proacl is not null,
         case when item.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(item.grantee)::text end
           || ' ' || item.privilege_type || ' option ' || (case when item.is_grantable then 't' else 'f' end)
           || ' by ' || pg_catalog.pg_get_userbyid(item.grantor)::text,
         p.oid::text,
         (case when p.prosecdef then 'definer ' else 'invoker ' end)
           || (case p.prokind when 'f' then 'function' when 'p' then 'procedure' when 'a' then 'aggregate' else 'window function' end)
           || ' of ' || pg_catalog.pg_get_userbyid(p.proowner)::text
    from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    left join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) item on true`;

// Every routine whose schema is neither os, os_chain nor one os_owner owns — the snapshot's own reading of the new side.
const OUTSIDE_THE_NEW_SIDE = "where n.nspname not in ('os', 'os_chain') and n.nspowner is distinct from pg_catalog.to_regrole('os_owner')";

/** The routines `where` keeps — every one of the database when it says nothing — as `client` reads them from pg_proc now. */
export async function routinesReadOn(client: Client, where = ""): Promise<RoutinesRead> {
  const rows = (await client.query({ text: `${ROUTINES} ${where}`, rowMode: "array" })).rows as [string, boolean, string | null, string, string][];
  const routines: RoutinesRead = new Map();
  for (const [routine, stored, item, oid, what] of rows) {
    const read = routines.get(routine) ?? { stored, items: [], oid, what };
    if (item !== null) read.items.push(item);
    routines.set(routine, read);
  }
  for (const read of routines.values()) read.items = sortedByBytes(read.items);
  return routines;
}

/** The same, as the installer reads them now. */
const routinesRead = (where = ""): Promise<RoutinesRead> => onTheInstance((client) => routinesReadOn(client, where));

/** The ACL of every routine outside the new side, as the installer reads it from pg_proc now. */
export async function routineAclsOutside(): Promise<RoutineAcls> {
  const acls: RoutineAcls = new Map();
  for (const [routine, { stored, items }] of await routinesRead(OUTSIDE_THE_NEW_SIDE)) acls.set(routine, { stored, items });
  return acls;
}

/** Every routine of the database, on both sides of the line, with its oid, its owner and how it runs. */
export const everyRoutine = (): Promise<RoutinesRead> => routinesRead();

/**
 * The routines outside the new side that run as their owner and that PUBLIC may execute, as `client` reads them now:
 * by the reading above, a definer routine whose items — stored, or its owner's default — hold PUBLIC's EXECUTE.
 * Sorted by bytes; none is the answer the third file stands for.
 */
export async function openDefinersOutsideOn(client: Client): Promise<string[]> {
  const outside = await routinesReadOn(client, OUTSIDE_THE_NEW_SIDE);
  const open = [...outside].filter(([, { what, items }]) => what.startsWith("definer ") && items.some((item) => item.startsWith("PUBLIC EXECUTE ")));
  return sortedByBytes(open.map(([routine]) => routine));
}

// The installer's own row of pg_default_acl for routines in every schema (schema 0): one row an item of it, each spelled
// as a routine's item is above; a row whose ACL holds no item answers one row with no item, and no row answers none.
const THE_INSTALLERS_DEFAULT_ON_ROUTINES = `
  select case when item.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(item.grantee)::text end
           || ' ' || item.privilege_type || ' option ' || (case when item.is_grantable then 't' else 'f' end)
           || ' by ' || pg_catalog.pg_get_userbyid(item.grantor)::text
    from pg_catalog.pg_default_acl d
    left join lateral pg_catalog.aclexplode(d.defaclacl) item on true
   where d.defaclrole = pg_catalog.to_regrole('postgres') and d.defaclnamespace = 0 and d.defaclobjtype = 'f'`;

/**
 * The installer's default privileges on the routines it makes in any schema of the database, as it reads them from
 * pg_default_acl now: the row's items sorted by bytes, or "no row" where the installer holds none of its own there —
 * every routine it makes then takes the server's built-in default, PUBLIC's EXECUTE among it.
 */
export async function theInstallersDefaultOnRoutines(): Promise<string[] | "no row"> {
  const rows = await onTheInstance(async (client) => (await client.query({ text: THE_INSTALLERS_DEFAULT_ON_ROUTINES, rowMode: "array" })).rows as [string | null][]);
  if (rows.length === 0) return "no row";
  return sortedByBytes(rows.flatMap(([item]) => (item === null ? [] : [item])));
}

// Every role's database-wide row of pg_default_acl for routines (schema 0): one row an item of it, `<role>: <item>`, each
// item spelled as a routine's is above; a row whose ACL holds no item answers `<role>: no item`.
const EVERY_ROLES_DEFAULT_ON_ROUTINES = `
  select pg_catalog.pg_get_userbyid(d.defaclrole)::text || ': ' || coalesce(
           case when item.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(item.grantee)::text end
             || ' ' || item.privilege_type || ' option ' || (case when item.is_grantable then 't' else 'f' end)
             || ' by ' || pg_catalog.pg_get_userbyid(item.grantor)::text,
           'no item')
    from pg_catalog.pg_default_acl d
    left join lateral pg_catalog.aclexplode(d.defaclacl) item on true
   where d.defaclnamespace = 0 and d.defaclobjtype = 'f'`;

/** Every role's default privileges on the routines it makes in any schema of the database, as `client` reads them from pg_default_acl now; sorted by bytes. */
async function everyRolesDefaultOnRoutinesOn(client: Client): Promise<string[]> {
  return sortedByBytes((await client.query({ text: EVERY_ROLES_DEFAULT_ON_ROUTINES, rowMode: "array" })).rows.map(([item]) => item as string));
}

/** What a text said as os_owner met, and every role's database-wide default privileges on routines on either side of it. */
export type TheOwnersDefaults = { code: string; message: string; before: string[]; after: string[] };

/**
 * This text said as os_owner, with nothing planted, in a transaction that is rolled back however it ends: the SQLSTATE
 * and the message the server refused it with — "none" and "not refused" when it was not — and every role's database-wide
 * default privileges on routines read on the same session just before the text and just after it, a refusal's
 * savepoint rolled back first. What a text that passed changed is in the second reading.
 */
export const theOwnersDefaultsAround = (sql: string): Promise<TheOwnersDefaults> =>
  readAfter([], async (client) => {
    const before = await everyRolesDefaultOnRoutinesOn(client);
    await client.query("savepoint the_text");
    let refused = { code: "none", message: "not refused" };
    try {
      await client.query("set local role os_owner");
      await client.query(sql);
    } catch (failure) {
      refused = { code: (failure as { code?: string }).code ?? "no code", message: failure instanceof Error ? failure.message : String(failure) };
      await client.query("rollback to savepoint the_text");
    }
    return { ...refused, before, after: await everyRolesDefaultOnRoutinesOn(client) };
  });

/**
 * These statements said by the installer, then what `read` reads on the same session — in a transaction that is
 * rolled back however it ends, so that nothing of it is left.
 */
export const readAfter = <T>(statements: readonly string[], read: (client: Client) => Promise<T>): Promise<T> =>
  onTheInstance(async (client) => {
    await client.query("begin");
    try {
      for (const statement of statements) await client.query(statement);
      return await read(client);
    } finally {
      await client.query("rollback");
    }
  });

/** A routine read, without its oid: what a case writes down by hand. */
export type RoutineSaid = Omit<RoutineRead, "oid">;

export function saidOf(routine: RoutineRead | undefined): RoutineSaid | undefined {
  if (routine === undefined) return undefined;
  const { oid: _oid, ...said } = routine;
  return said;
}

const spelled = (routine: RoutineAcl | RoutineRead | undefined): string => {
  if (routine === undefined) return "no such routine";
  const itself = "oid" in routine ? `${routine.oid} ${routine.what}: ` : "";
  return `${itself}${routine.stored ? "stored" : "default"} ${routine.items.join(", ")}`;
};

/**
 * The routines that are not the same in the two readings — the ACL stored or not and item for item, and the oid, the
 * owner and how it runs where the readings carry them — or that stand in one alone; sorted by bytes.
 */
export const differing = (before: ReadonlyMap<string, RoutineAcl>, after: ReadonlyMap<string, RoutineAcl>): string[] =>
  sortedByBytes([...new Set([...before.keys(), ...after.keys()])].filter((routine) => spelled(before.get(routine)) !== spelled(after.get(routine))));

/**
 * This text said by the installer — as `role`, when one is named, after `planted` said as the installer itself — in a
 * transaction that is rolled back however it ends: the message the server refused it with, or "not refused".
 */
const refusalTo = (role: string | undefined, sql: string, planted: readonly string[] = []): Promise<string> =>
  readAfter(planted, async (client) => {
    try {
      if (role !== undefined) await client.query(`set local role ${role}`);
      await client.query(sql);
      return "not refused";
    } catch (failure) {
      return failure instanceof Error ? failure.message : String(failure);
    }
  });

/** As the owner of os, after what `planted` makes as the installer — all of it rolled back. */
export const refusalToTheOwner = (sql: string, planted: readonly string[] = []): Promise<string> => refusalTo("os_owner", sql, planted);

/** As the installer itself: what the chain's own run of the text would meet, with nothing of it left. */
export const refusalToTheInstaller = (sql: string): Promise<string> => refusalTo(undefined, sql);
