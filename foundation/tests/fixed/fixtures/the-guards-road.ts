// How a case of piece 19's T1 acts on what os.fn_fixed() guards (its SPEC §5): as the owner of os, on a session of the
// installer's past the bench's guard, in UTC, in one transaction rolled back however the case ends — the house's road
// (shape/fixtures/the-owners-acts.ts), with its acts, statements and read-backs as they are: each act in a savepoint of
// its own; an accepted row read back whole by its key; an UPDATE or a DELETE held to one row, read back or not — a
// write of the value a row already holds that touched no row would read back the same row all the same. One
// thing is this road's own, and is why it stands beside that one: a refusal at which the server names no constraint is
// said by its message. A guard raises naming no constraint (SPEC §2 decision 22), and a case accepts its refusal only
// with its SQLSTATE and the guard's own words — the guard, the column, the table; a refusal at a constraint is said as
// the house says it, by the constraint's name. A session may have its replication role set aside — by the installer,
// before it acts as the owner, who is refused the setting (SPEC §3): there no key is checked, and a guard still fires.
import { DatabaseError, type Client, type QueryResult } from "pg";
import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { rolledBack, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { ACCEPTED, asExpected, asTheOwner, rowsOf, type Act, type ReadBack, type Statement } from "../../shape/fixtures/the-owners-acts.ts";
import type { Row } from "../../shape/fixtures/the-shape.ts";

export { ACCEPTED, type Act, type Row };

/** os.fn_fixed()'s refusals as db/functions/fn_fixed.sql words them, each with its SQLSTATE: a fixed column changed; a row's end written twice, or ahead. */
export const THE_GUARD = {
  fixed: (table: string, column: string): string => `23001 os.fn_fixed: ${column} of os.${table} is fixed once written`,
  writtenOnce: (table: string): string => `23001 os.fn_fixed: the end ends_at of os.${table} is written once`,
  neverAhead: (table: string): string => `23001 os.fn_fixed: the end ends_at of os.${table} is written when it takes effect, never ahead`,
} as const;

const digits = (n: number, width: number): string => String(n).padStart(width, "0");

/** The keys of the case `nth` of T1.`item`: keysOf(4, 2)(3) is 00040002-0019-4000-8000-000000000003 — no two cases meet on one, and none is a seeded row's. */
export const keysOf =
  (item: number, nth: number) =>
  (n: number): string =>
    `${digits(item, 4)}${digits(nth, 4)}-0019-4000-8000-${digits(n, 12)}`;

/** A change of the row under `row.id` in os.<table> — `sql` with its `values` — and the row it must leave there, read back whole as soon as it is taken: every table os.fn_fixed guards is keyed by `id`. */
export const changed = (table: string, sql: string, values: readonly unknown[], row: Row): Statement => [sql, values, { relation: `os.${table}`, key: { id: row.id }, row }];

/** Every column of the row written again with the value it holds, each a parameter of its own, in one statement on its key — the row read back whole. */
export const theSameValuesAgain = (table: string, row: Row): Statement => {
  const columns = Object.keys(row);
  return changed(table, `update os.${table} set ${columns.map((column, at) => `${column} = $${at + 2}`).join(", ")} where id = $1`, [row.id, ...Object.values(row)], row);
};

/** Every column of the row written as itself — `column = column` — in one statement on its key, the row read back whole. */
export const everyColumnAsItself = (table: string, row: Row): Statement =>
  changed(table, `update os.${table} set ${Object.keys(row).map((column) => `${column} = ${column}`).join(", ")} where id = $1`, [row.id], row);

/** One fixed column, and the statement that changes it alone with its values. */
export type Change = readonly [column: string, sql: string, values: readonly unknown[]];

/** Each change, an act of its own, refused by the guard in its own words naming its column and the table: a column the trigger does not name turns its own line red. */
export const refusedEach = (table: string, changes: readonly Change[]): Act[] =>
  changes.map(([column, sql, values]): Act => [`its ${column} changed`, [sql, values], THE_GUARD.fixed(table, column)]);

/** A refusal as T1 accepts it: its SQLSTATE and the constraint the server named — or, where it named none, the server's message, a guard's own words. */
const refusalOf = (refusal: DatabaseError): string => `${refusal.code ?? "no SQLSTATE"} ${refusal.constraint ?? refusal.message}`;

/** The commands whose rows an act is held to when it says no count: an UPDATE or a DELETE touches one. */
const ONE_ROW_UNLESS_SAID = new Set(["UPDATE", "DELETE"]);

/** One row, column for column the row it must be: the same columns, each the same value as JSON reads it. */
const theSameRow = (read: Row, row: Row): boolean =>
  Object.keys(read).length === Object.keys(row).length && Object.entries(row).every(([column, value]) => column in read && read[column] === value);

/**
 * One statement in a savepoint of its own — the house's `tried`, but for the words of a refusal: ACCEPTED, and what it
 * did stays; or the refusal, undone. A taken statement is held to the rows it must touch — `touches`, or one for an
 * UPDATE or a DELETE, with a read-back too — and one with a read-back is read back by its key at once, whole. Any
 * failure but the server's refusal is thrown.
 */
async function said(client: Client, statement: Statement, touches?: number): Promise<string> {
  const [sql, values, readBack]: readonly [string, readonly unknown[], ReadBack?] = typeof statement === "string" ? [statement, []] : statement;
  await client.query("savepoint an_act");
  let done: QueryResult;
  try {
    done = await client.query(sql, [...values]);
  } catch (refusal) {
    await client.query("rollback to savepoint an_act");
    await client.query("release savepoint an_act");
    if (refusal instanceof DatabaseError) return refusalOf(refusal);
    throw refusal;
  }
  await client.query("release savepoint an_act");
  const mustTouch = touches ?? (ONE_ROW_UNLESS_SAID.has(done.command) ? 1 : undefined);
  if (mustTouch !== undefined && done.rowCount !== mustTouch) return `${ACCEPTED}, but touched ${String(done.rowCount)} rows`;
  if (readBack === undefined) return ACCEPTED;
  const columns = Object.keys(readBack.key);
  const where = columns.map((column, at) => `t.${column} = $${at + 1}`).join(" and ");
  const read = await rowsOf(client, readBack.relation, where, Object.values(readBack.key));
  const [only] = read;
  return read.length === 1 && only !== undefined && theSameRow(only, readBack.row) ? ACCEPTED : `${ACCEPTED}, but read back ${JSON.stringify(read)}`;
}

/** Each act in order, said `<what>: <answer>`. */
export async function answered(client: Client, acts: readonly Act[]): Promise<string[]> {
  const answers: string[] = [];
  for (const [what, statement, , touches] of acts) answers.push(`${what}: ${await said(client, statement, touches)}`);
  return answers;
}

/** A session of the owner's, in UTC, in one transaction rolled back however its work ends. */
export type Session = <T>(work: (owner: Client) => Promise<T>) => Promise<T>;

/**
 * The owner's session with its replication role set aside, as a restore sets it: said by the installer — the owner may
 * not say it — before the session takes the owner; each seen in force before the work begins.
 */
export const asTheOwnerTheReplicationRoleSetAside: Session = (work) =>
  onTheInstance((client) =>
    rolledBack(client, async () => {
      await client.query("set local session_replication_role = replica");
      await client.query("set local role os_owner");
      expect(await whoIs(client)).toBe(`os_owner ${INSTALLER}`);
      expect(await valueOf(client, "select pg_catalog.current_setting('session_replication_role')")).toBe("replica");
      await client.query("set local timezone = 'UTC'");
      return work(client);
    }),
  );

/** The acts in a session of the owner's — the house's unless another is given: seen to answer as expected, then `readBack` asked in the same transaction, before its rollback. */
export async function actedOut(acts: readonly Act[], readBack: (owner: Client) => Promise<void> = async () => undefined, session: Session = asTheOwner): Promise<void> {
  await session(async (owner) => {
    expect(await answered(owner, acts)).toEqual(asExpected(acts));
    await readBack(owner);
  });
}
