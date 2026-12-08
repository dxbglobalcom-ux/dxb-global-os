// Piece 15's SPEC §5 T1.9 (ASTRA A2): the test's own comparison of an expected rows' text with a database's — the
// lines only expected and the lines only in the database. The expected side is a committed text, written by hand from
// SPEC §4 and the rows' form (piece 6b's SPEC §4); the database's side is what the chain's `rows` prints of the
// instance (upgrade/fixtures/the-rows.ts). The comparison itself — which lines are only expected, which only in the
// database — is this file's own: no code of the chain's decides it, and it uses no record the bench command keeps of
// its runs.
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { rowsPrinted, textOf } from "../../upgrade/fixtures/the-rows.ts";

/** The real chain's rows after a clean build (T1.7, T1.9, T1.10). */
export const EXPECTED_CLEAN = fileURLToPath(new URL("../expected/real.clean.rows.txt", import.meta.url));
/** The real chain's rows after the real upgrade (T1.8). */
export const EXPECTED_UPGRADED = fileURLToPath(new URL("../expected/real.upgraded.rows.txt", import.meta.url));
/** The lines the real upgrade adds, and nothing else (T1.8). */
export const EXPECTED_DIFFERENCE = fileURLToPath(new URL("../expected/real.upgrade.difference.txt", import.meta.url));

/** What the comparison answers: each list sorted by the line's bytes, a line held twice against once said once. */
export type Compared = { onlyExpected: string[]; onlyInTheDatabase: string[] };

/** Nothing on either side. */
export const EQUAL: Compared = { onlyExpected: [], onlyInTheDatabase: [] };

/** Ascending by UTF-8 bytes, as the rows' form sorts — never by UTF-16 code units. */
const byBytes = (one: string, other: string): number => Buffer.compare(Buffer.from(one, "utf8"), Buffer.from(other, "utf8"));

/** The lines of a text: its one final newline taken off, then split at each newline. */
export const linesIn = (text: string): string[] => (text.endsWith("\n") ? text.slice(0, -1) : text).split("\n");

/** Pure. The lines of `expected` that `database` does not hold, and the other way round — as multisets. */
export function compared(expected: string, database: string): Compared {
  const held = new Map<string, number>();
  for (const line of linesIn(database)) held.set(line, (held.get(line) ?? 0) + 1);
  const onlyExpected: string[] = [];
  for (const line of linesIn(expected)) {
    const left = held.get(line) ?? 0;
    if (left > 0) held.set(line, left - 1);
    else onlyExpected.push(line);
  }
  const onlyInTheDatabase = [...held].flatMap(([line, count]) => Array.from({ length: count }, () => line));
  return { onlyExpected: onlyExpected.sort(byBytes), onlyInTheDatabase: onlyInTheDatabase.sort(byBytes) };
}

/** `rows` printed now, exit 0, and compared with the committed text at `file`. */
export async function theDatabaseComparedWith(file: string): Promise<Compared> {
  const printed = await rowsPrinted();
  expect(printed.code, printed.stderr.slice(-1_500)).toBe(0);
  return compared(textOf(file), printed.stdout);
}
