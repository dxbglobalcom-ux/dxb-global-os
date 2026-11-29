import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { getConstructionPlans } from "pg-boss";
import { expect } from "vitest";
import { CLOCK_SCHEMA_VERSION } from "@dxb-foundation/clock";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { LOOK_MS, REAL_ROOT, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheOwner } from "../fixtures/the-clocks.ts";

// Piece 10's SPEC §5 T1.1: the chain's sixth file holds the library's own construction text and not one byte of
// ours between its two marked lines. The other side of the comparison is the installed library itself — the one case
// whose source is not the contract: a library raised in the workspace without its step turns it red before anything
// runs (§3.1). The version is the contract's: 36, written here by hand.

const THE_FILE = join(REAL_ROOT, "schema", "0006-clock.sql");

/** The two marked lines, each a whole line of the file (SPEC §4.1). */
const OPENS = "-- >>> pg-boss construction text";
const CLOSES = "-- <<< pg-boss construction text";

/**
 * The three things the file's text is less than the library's, as the library writes them, each with how its words
 * are counted in any spelling. `BEGIN;` and `COMMIT;` go with their own lines — and `COMMIT;` with the two blanks that
 * end the text; the schema statement goes without the `;` after it, which stays as the library itself leaves it when
 * it is told not to create the schema.
 */
const THE_OPENING_BEGIN = { part: "    BEGIN;\n", words: /\bBEGIN\s*;/g };
const THE_CLOSING_COMMIT = { part: "    COMMIT;\n  ", words: /\bCOMMIT\b/g };
const THE_SCHEMA_STATEMENT = { part: "CREATE SCHEMA IF NOT EXISTS os_clock", words: /\bCREATE\s+SCHEMA\b/gi };

/** SPEC §1.1 and §5 T1.1, by hand: the library's schema version this piece installs. */
const THE_VERSION = 36;

/** The lines between the two marked lines, each of which must stand exactly once, as the bytes the file holds there. */
function betweenTheMarkedLines(file: string): string {
  const lines = file.split("\n");
  const at = (marked: string): number[] => lines.flatMap((line, index) => (line === marked ? [index] : []));
  const [opens, closes] = [at(OPENS), at(CLOSES)];
  expect({ opens: opens.length, closes: closes.length }).toEqual({ opens: 1, closes: 1 });
  return lines.slice((opens[0] ?? 0) + 1, closes[0]).map((line) => `${line}\n`).join("");
}

/** `text` less the one thing, which must stand in it exactly once — as this part, and as its words in any spelling. */
function less(text: string, { part, words }: { part: string; words: RegExp }): string {
  expect({ part, asThisPart: text.split(part).length - 1, inAnySpelling: text.match(words)?.length ?? 0 }).toEqual({ part, asThisPart: 1, inAnySpelling: 1 });
  return text.replace(part, () => "");
}

/** The schema version the installed library asks a database for at its start — its own manifest's word. */
function theLibrarysSchemaVersion(): unknown {
  const manifest = createRequire(import.meta.url)("pg-boss/package.json") as { pgboss?: { schema?: unknown } };
  return manifest.pgboss?.schema;
}

export function theFileIsTheLibrarys(aLook: Step, aCase: Step): void {
  aLook("T1.1 the file is the library's: the bytes of db/schema/0006-clock.sql between the two marked lines equal the installed library's getConstructionPlans('os_clock') less exactly three things — the opening BEGIN;, the closing COMMIT;, the one CREATE SCHEMA IF NOT EXISTS os_clock statement — each found exactly once", LOOK_MS, async () => {
    const librarys = getConstructionPlans("os_clock");
    // The opening and the closing: the text begins with the one and ends with the other.
    expect({ begins: librarys.startsWith(`\n${THE_OPENING_BEGIN.part}`), ends: librarys.endsWith(THE_CLOSING_COMMIT.part) }).toEqual({ begins: true, ends: true });
    const expected = [THE_OPENING_BEGIN, THE_SCHEMA_STATEMENT, THE_CLOSING_COMMIT].reduce(less, librarys);
    expect(betweenTheMarkedLines(readFileSync(THE_FILE, "utf8"))).toBe(expected);
  });

  aCase("T1.1 the version is the library's: the installed library's schema version is 36, CLOCK_SCHEMA_VERSION is 36, and os_clock.version holds one row, 36", LOOK_MS, async () => {
    expect(theLibrarysSchemaVersion()).toBe(THE_VERSION);
    expect(CLOCK_SCHEMA_VERSION).toBe(THE_VERSION);
    expect(await asTheOwner((owner) => columnOf(owner, "select v.version::text from os_clock.version v"))).toEqual([String(THE_VERSION)]);
  });
}
