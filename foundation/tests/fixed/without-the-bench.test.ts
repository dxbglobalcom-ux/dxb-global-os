import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { THE_ROOT } from "./fixtures/the-root.ts";

// Piece 19's SPEC §5 T1.8 — the guard's first form is its whole form (§2 decision 9) — and T1.10's half that needs no
// instance: read from the root's own files, db/, nothing started, nothing connected. A trigger needs its function when
// it is made, so 0014 makes os.fn_fixed() itself; a first form unlike the function's file would guard a clean build and
// an upgrade differently. The schema file carries the function's text as its file has it — byte for byte, from the word
// `function` to the closing tag of its body, in the last schema file that makes the function.

const textOf = (...path: string[]): string => readFileSync(join(THE_ROOT, ...path), "utf8");

/** A text with every `--` comment taken off: what the server runs. */
const codeOf = (text: string): string =>
  text
    .split("\n")
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n");

/** The making of os.fn_fixed, `create function` or `create or replace function`. */
const MAKES_THE_GUARD = /\bcreate\s+(?:or\s+replace\s+)?function\s+os\.fn_fixed\s*\(/i;

/** From the word `function` of the guard's making to its body's closing tag — the dollar tag after it, found again — or "" where the text makes no guard. */
function theGuardsText(text: string): string {
  const made = MAKES_THE_GUARD.exec(text);
  if (made === null) return "";
  const from = made.index + made[0].search(/function/i);
  const opening = /\$[A-Za-z_]*\$/.exec(text.slice(from));
  if (opening === null) return "";
  const closing = text.indexOf(opening[0], from + opening.index + opening[0].length);
  return closing < 0 ? "" : text.slice(from, closing + opening[0].length);
}

/** The schema files that make the guard, in the chain's order. */
const schemaFilesMakingTheGuard = (): string[] =>
  readdirSync(join(THE_ROOT, "schema"))
    .filter((name) => name.endsWith(".sql"))
    .sort()
    .filter((name) => MAKES_THE_GUARD.test(codeOf(textOf("schema", name))));

/** A grant of anything on os.fn_fixed, outside a comment. */
const GRANTS_THE_GUARD = /\bgrant\b[^;]*\bon\s+function\s+os\.fn_fixed\b/i;

describe("piece 19 — the guard's files, without the bench", () => {
  it("T1.8 the first form is the whole form: 0014-what-stands-fixed.sql is the first schema file that makes os.fn_fixed(), and the guard's text in the last that makes it equals db/functions/fn_fixed.sql's, byte for byte, from the word function to the closing tag of its body — each read whole, from `function os.fn_fixed()` to `$guard$`. The instrument: the same reading of fn_fixed.sql with one character of its body changed is not equal, and a text that makes no guard reads as nothing", () => {
    const makers = schemaFilesMakingTheGuard();
    expect(makers[0], makers.join(" ")).toBe("0014-what-stands-fixed.sql");
    const last = makers.at(-1) ?? "";
    const inTheSchemaFile = theGuardsText(textOf("schema", last));
    const inItsFile = theGuardsText(textOf("functions", "fn_fixed.sql"));
    for (const read of [inTheSchemaFile, inItsFile]) {
      expect(read.startsWith("function os.fn_fixed() returns pg_catalog.trigger"), read.slice(0, 80)).toBe(true);
      expect(read.endsWith("\nend\n$guard$"), read.slice(-40)).toBe(true);
    }
    expect(inTheSchemaFile).toBe(inItsFile);
    // The instrument: the comparison sees one character, and the reading finds nothing where there is nothing.
    const itsFile = textOf("functions", "fn_fixed.sql");
    expect(itsFile.split("return null;").length, "the body says `return null;` once").toBe(2);
    expect(theGuardsText(itsFile.replace("return null;", "return new;"))).not.toBe(inItsFile);
    expect(theGuardsText("create function os.fn_other() returns pg_catalog.int4 language sql as $body$ select 1 $body$;")).toBe("");
  });

  it("T1.10 at the source: no file of db/schema or db/functions grants anything on os.fn_fixed, outside its comments — the functions pass then leaves it to its owner alone (the-chain.md §3) — and fn_fixed.sql and 0014 each take PUBLIC's EXECUTE: `revoke all on function os.fn_fixed() from public;`. The instrument: the matcher finds a grant in a text that holds one", () => {
    const files = [
      ...readdirSync(join(THE_ROOT, "schema")).filter((name) => name.endsWith(".sql")).map((name) => ["schema", name] as const),
      ...readdirSync(join(THE_ROOT, "functions")).filter((name) => name.endsWith(".sql")).map((name) => ["functions", name] as const),
    ];
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter(([directory, name]) => GRANTS_THE_GUARD.test(codeOf(textOf(directory, name)))).map(([directory, name]) => `${directory}/${name}`)).toEqual([]);
    for (const [directory, name] of [["functions", "fn_fixed.sql"], ["schema", "0014-what-stands-fixed.sql"]] as const) {
      expect(codeOf(textOf(directory, name)), `${directory}/${name}`).toContain("revoke all on function os.fn_fixed() from public;");
    }
    expect(GRANTS_THE_GUARD.test("grant execute on function os.fn_fixed() to os_engine;")).toBe(true);
  });
});
