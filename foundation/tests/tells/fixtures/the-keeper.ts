// os.fn_keep()'s words, as db/functions/fn_keep.sql says them (piece 19's SPEC §2 decision 22) — the statement it
// refuses, 23001, naming the guard, the table and the statement, never a value of a row; and a trigger it does not
// serve, 39P01, naming the trigger and the table — and a refusal said whole, for one that names no constraint and is
// known by where it comes from: a TRUNCATE that a referencing key stops before any guard is asked.
import { DatabaseError, type Client } from "pg";
import { ACCEPTED } from "../../fixed/fixtures/the-guards-road.ts";

/** What os.fn_keep() refuses, and what it says of a trigger it does not serve, each with its SQLSTATE; `table` with its schema. */
export const THE_KEEPER = {
  refused: (table: string, statement: "UPDATE" | "DELETE" | "TRUNCATE"): string => `23001 os.fn_keep: ${table} keeps what is written: ${statement} is refused`,
  hungWrongly: (trigger: string, table: string): string => `39P01 os.fn_keep: the trigger ${trigger} on ${table} is no BEFORE trigger of the statement on UPDATE, DELETE or TRUNCATE`,
} as const;

/** One statement in a savepoint of its own, said whole: ACCEPTED, or `<SQLSTATE> <message> (<detail>)` — the refusal undone. Any failure but the server's refusal is thrown. */
export async function saidWhole(session: Client, sql: string): Promise<string> {
  await session.query("savepoint said_whole");
  try {
    await session.query(sql);
    await session.query("release savepoint said_whole");
    return ACCEPTED;
  } catch (refusal) {
    await session.query("rollback to savepoint said_whole");
    await session.query("release savepoint said_whole");
    if (refusal instanceof DatabaseError) return `${refusal.code ?? "no SQLSTATE"} ${refusal.message} (${refusal.detail ?? "no detail"})`;
    throw refusal;
  }
}
