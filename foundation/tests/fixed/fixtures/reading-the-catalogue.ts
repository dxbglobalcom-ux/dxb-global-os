// How a case of piece 19's T1 reads the catalogue: each line a query prints, sorted here by code unit — the order a
// case spells must not hang on the database's collation — and, where the server prints names, read with the search
// path holding pg_catalog alone, so that every name it prints is said with its schema, as the cases spell them.
import type { Client } from "pg";
import { columnOf } from "../../chain/fixtures/looking.ts";

export const byCodeUnit = (lines: readonly string[]): string[] => [...lines].sort((one, other) => (one < other ? -1 : one > other ? 1 : 0));

/** The first column of every row of `sql`, as text, in code-unit order — read inside the caller's transaction, its search path set to pg_catalog alone for the rest of it. */
export async function qualifiedLinesOf(client: Client, sql: string, values: unknown[] = []): Promise<string[]> {
  await client.query("set local search_path = pg_catalog, pg_temp");
  return byCodeUnit(await columnOf(client, sql, values));
}
