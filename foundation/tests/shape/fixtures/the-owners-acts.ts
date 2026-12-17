// How a case of piece 17 acts on the shape (its SPEC §5 T1): as the owner of os — the installer's session on the bench's
// address, past the bench's guard (chain/fixtures/throwaway-database.ts), with `set local role os_owner`: the owner's
// set-up acts, tried apart from any login's behaviour (§2 A) — in one transaction rolled back however the case ends,
// unless the case says `commit` itself. Each act runs in a savepoint of its own: an accepted act stays for the acts
// after it; a refused one is undone and said by its SQLSTATE and the constraint or index the server named — the two a
// case is judged on, so a refusal at another constraint fails the case as an acceptance does. An accepted row is read
// back whole by its key, every column as to_jsonb spells it, in UTC: a column the contract does not name would show.
// An accepted act that writes no row to read back is held to the rows it touched, as the server counts them: an
// UPDATE or a DELETE must touch exactly one unless the act says how many — one that touched none proved nothing.
import { DatabaseError, type Client, type QueryResult } from "pg";
import { expect } from "vitest";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asTheOwnerRolledBack } from "../../roles/fixtures/catalogue.ts";
import { whoIs } from "../../separation/fixtures/attempts-forms.ts";

/** What an act answers when the server took it. */
export const ACCEPTED = "accepted";

/** The row an insert must leave: the relation, the row's key, and the row whole as it must read back. */
export type ReadBack = { relation: string; key: Readonly<Record<string, unknown>>; row: Readonly<Record<string, unknown>> };

/** A statement with the values of its parameters — and, for an insert, the row it must leave — or a statement that has none. */
export type Statement = string | readonly [sql: string, values: readonly unknown[], readBack?: ReadBack];

/**
 * One act of a case: what it is, its statement, the answer expected of it — ACCEPTED, or `<SQLSTATE> <constraint or
 * index>` — and, when it is taken, how many rows it must touch: for an UPDATE or a DELETE with no read-back, one
 * unless said here; for any other statement, only what is said here.
 */
export type Act = readonly [what: string, statement: Statement, answer: string, touches?: number];

/**
 * A refusal as a case expects it: its SQLSTATE and the constraint or index the server named. A NOT NULL refusal names
 * none on PostgreSQL 17 (measured 2026-12-09: 23502 with the column alone), so it is said by its column, `column
 * <table>.<column>`; `-` where the server named neither.
 */
const refusalOf = (refusal: DatabaseError): string =>
  `${refusal.code ?? "no SQLSTATE"} ${refusal.constraint ?? (refusal.column === undefined ? "-" : `column ${refusal.table ?? "?"}.${refusal.column}`)}`;

/** The commands whose rows an act is held to when it says no count: an UPDATE or a DELETE touches one. */
const ONE_ROW_UNLESS_SAID = new Set(["UPDATE", "DELETE"]);

const sqlOf = (statement: Statement): string => (typeof statement === "string" ? statement : statement[0]);
const valuesOf = (statement: Statement): unknown[] => (typeof statement === "string" ? [] : [...statement[1]]);
const readBackOf = (statement: Statement): ReadBack | undefined => (typeof statement === "string" ? undefined : statement[2]);

/** The rows of the relation under this key, each whole. */
async function underTheKey(client: Client, { relation, key }: ReadBack): Promise<Record<string, unknown>[]> {
  const columns = Object.keys(key);
  const where = columns.map((column, at) => `t.${column} = $${at + 1}`).join(" and ");
  return rowsOf(client, relation, where, Object.values(key));
}

/** File 20 gives books a default that names the transaction, even in a savepoint. */
export const signingTransaction = Symbol("the signing transaction");
type Row = Readonly<Record<string, unknown>>;

// xid8 is a string in to_jsonb. Ask the transaction, never the inserted row.
export async function signedHere(client: Client, rows: readonly Row[]): Promise<Row[]> {
  const { rows: [{ xid }] } = await client.query<{ xid: string }>("select pg_catalog.pg_current_xact_id()::text as xid");
  return rows.map((row) => row.signed_in === signingTransaction ? { ...row, signed_in: xid } : row);
}

/** One row, column for column the same as the row it must be: the same columns, each the same value as JSON reads it. */
export async function theSameRow(client: Client, read: Row, expected: Row): Promise<boolean> {
  const row = expected.signed_in === signingTransaction ? (await signedHere(client, [expected]))[0] : expected;
  return Object.keys(read).length === Object.keys(row).length && Object.entries(row).every(([column, value]) => column in read && read[column] === value);
}

/**
 * One statement in a savepoint of its own: ACCEPTED, and what it did stays; or the server's refusal, undone. A taken
 * statement that must touch a number of rows — `touches`, or one for an UPDATE or a DELETE with no read-back, as the
 * server names its command — answers `accepted, but touched <n> rows` when it touched another number: what it did
 * stays, and the case is red. An insert the server took is read back by its key at once, whole: ACCEPTED only when
 * exactly its row stands as it must read, and otherwise `accepted, but read back <the rows>`. Any failure but the
 * server's refusal is thrown.
 */
export async function tried(client: Client, statement: Statement, touches?: number): Promise<string> {
  await client.query("savepoint an_act");
  let done: QueryResult;
  try {
    done = await client.query(sqlOf(statement), valuesOf(statement));
  } catch (refusal) {
    await client.query("rollback to savepoint an_act");
    await client.query("release savepoint an_act");
    if (refusal instanceof DatabaseError) return refusalOf(refusal);
    throw refusal;
  }
  await client.query("release savepoint an_act");
  const readBack = readBackOf(statement);
  const mustTouch = touches ?? (readBack === undefined && ONE_ROW_UNLESS_SAID.has(done.command) ? 1 : undefined);
  if (mustTouch !== undefined && done.rowCount !== mustTouch) return `${ACCEPTED}, but touched ${String(done.rowCount)} rows`;
  if (readBack === undefined) return ACCEPTED;
  const read = await underTheKey(client, readBack);
  const [only] = read;
  return read.length === 1 && only !== undefined && await theSameRow(client, only, readBack.row) ? ACCEPTED : `${ACCEPTED}, but read back ${JSON.stringify(read)}`;
}

/** Each act in order, said `<what>: <answer>`. */
export async function answered(client: Client, acts: readonly Act[]): Promise<string[]> {
  const said: string[] = [];
  for (const [what, statement, , touches] of acts) said.push(`${what}: ${await tried(client, statement, touches)}`);
  return said;
}

/** What `answered` must say of these acts. */
export const asExpected = (acts: readonly Act[]): string[] => acts.map(([what, , answer]) => `${what}: ${answer}`);

/** `work` as the owner on a session of the installer's — the session seen to be the owner's first — in one transaction rolled back however it ends. */
export const asTheOwner = <T>(work: (owner: Client) => Promise<T>): Promise<T> =>
  onTheInstance((client) =>
    asTheOwnerRolledBack(client, async () => {
      expect(await whoIs(client)).toBe(`os_owner ${INSTALLER}`);
      await client.query("set local timezone = 'UTC'");
      return work(client);
    }),
  );

/** The acts, as the owner, rolled back: seen to answer as expected, then `readBack` asked on the same transaction before its rollback. */
export async function actedOut(acts: readonly Act[], readBack: (owner: Client) => Promise<void> = async () => undefined): Promise<void> {
  await asTheOwner(async (owner) => {
    expect(await answered(owner, acts)).toEqual(asExpected(acts));
    await readBack(owner);
  });
}

/**
 * The acts in a transaction of the owner's that the case commits itself, in UTC as `asTheOwner`'s are: each answer,
 * then `commit: <answer>` — said as an act's is. A commit the server refuses takes the whole transaction with it; one
 * it takes leaves the rows standing, and the case removes them by key.
 */
export function committed(acts: readonly Act[]): Promise<string[]> {
  return onTheInstance(async (client) => {
    await client.query("begin");
    let open = true;
    try {
      await client.query("set local role os_owner");
      expect(await whoIs(client)).toBe(`os_owner ${INSTALLER}`);
      await client.query("set local timezone = 'UTC'");
      const said = await answered(client, acts);
      open = false;
      let atCommit = ACCEPTED;
      try {
        await client.query("commit");
      } catch (refusal) {
        if (!(refusal instanceof DatabaseError)) throw refusal;
        atCommit = refusalOf(refusal);
      }
      return [...said, `commit: ${atCommit}`];
    } finally {
      if (open) await client.query("rollback");
    }
  });
}

/** The rows of `table` that `where` finds, each whole as to_jsonb spells it and JSON reads it back. */
export async function rowsOf(client: Client, table: string, where: string, values: readonly unknown[] = []): Promise<Record<string, unknown>[]> {
  const { rows } = await client.query<{ whole: string }>(`select pg_catalog.to_jsonb(t.*)::pg_catalog.text as whole from ${table} t where ${where}`, [...values]);
  return rows.map(({ whole }) => JSON.parse(whole) as Record<string, unknown>);
}

/** The rows of `table` under these keys of its column `id`, in the keys' order. */
export const byKeys = (client: Client, table: string, keys: readonly string[]): Promise<Record<string, unknown>[]> =>
  rowsOf(client, table, "t.id = any($1::pg_catalog.uuid[]) order by t.id", [keys]);

/** Whether the relation stands, asked on a session of the installer's own: what a case that made a table in a rolled-back transaction ends on. */
export const stands = (relation: string): Promise<boolean> =>
  onTheInstance(async (installer) => (await installer.query<{ stands: boolean }>("select pg_catalog.to_regclass($1) is not null as stands", [relation])).rows[0]?.stands === true);
