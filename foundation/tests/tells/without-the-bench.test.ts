import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { THE_ROOT } from "./fixtures/the-root.ts";

// Piece 19's SPEC §5 T4.10 — one writer, one sender (§2 decision 19) and the guard's first form (decision 9) — and
// T4.9's half that needs no instance, read from the root's own files, db/: nothing started, nothing connected. A file is
// read as the server runs it: its comments taken off — `--` to the end of the line and `/* … */` — wherever no
// single-quoted text is open; what is left, string literals included, is its code: a statement built in a literal is
// still found. The names are spelled here by hand from the contract; the files are read whole.

const textOf = (...path: string[]): string => readFileSync(join(THE_ROOT, ...path), "utf8");

/** The `.sql` files of a directory of the root, in code-unit order. */
const filesOf = (directory: "schema" | "functions"): string[] =>
  readdirSync(join(THE_ROOT, directory))
    .filter((name) => name.endsWith(".sql"))
    .sort();

/** A text with its comments taken off wherever no single-quoted text is open — a `''` inside one closes and opens it again. */
function codeOf(text: string): string {
  let code = "";
  let quoted = false;
  for (let at = 0; at < text.length; ) {
    if (!quoted && text.startsWith("--", at)) {
      const end = text.indexOf("\n", at);
      at = end < 0 ? text.length : end;
    } else if (!quoted && text.startsWith("/*", at)) {
      const end = text.indexOf("*/", at + 2);
      at = end < 0 ? text.length : end + 2;
      code += " ";
    } else {
      if (text[at] === "'") quoted = !quoted;
      code += text[at];
      at += 1;
    }
  }
  return code;
}

/** The code of each file of a directory that `holds` finds something in, as `<directory>/<file>`. */
const filesWhereIn = (directory: "schema" | "functions", holds: (code: string) => boolean): string[] =>
  filesOf(directory).filter((name) => holds(codeOf(textOf(directory, name)))).map((name) => `${directory}/${name}`);

/** A call or a naming of the one sender: `os.broadcast(`. */
const NAMES_THE_SENDER = /\bos\.broadcast\s*\(/i;

/** Every way a statement writes rows into os.<table>, each by its verb: insert into, update, delete from, merge into, truncate (a list among its tables too), copy … from. */
const WAYS_OF_WRITING = (table: string): readonly (readonly [verb: string, matcher: RegExp])[] => [
  ["insert", new RegExp(`\\binsert\\s+into\\s+os\\.${table}\\b`, "i")],
  ["update", new RegExp(`\\bupdate\\s+(?:only\\s+)?os\\.${table}\\b`, "i")],
  ["delete", new RegExp(`\\bdelete\\s+from\\s+(?:only\\s+)?os\\.${table}\\b`, "i")],
  ["merge", new RegExp(`\\bmerge\\s+into\\s+(?:only\\s+)?os\\.${table}\\b`, "i")],
  ["truncate", new RegExp(`\\btruncate\\s+(?:table\\s+)?(?:only\\s+)?(?:[a-z_][a-z0-9_.]*\\s*,\\s*)*os\\.${table}\\b`, "i")],
  ["copy", new RegExp(`\\bcopy\\s+os\\.${table}\\b[^;]*\\bfrom\\b`, "i")],
];

/** The verbs by which a code writes into os.<table>. */
const verbsWriting = (code: string, table: string): string[] => WAYS_OF_WRITING(table).filter(([, matcher]) => matcher.test(code)).map(([verb]) => verb);

/** The three tables of 0015. */
const THE_THREE = ["events", "alerts", "event_types"] as const;

/** The making of os.fn_keep, `create function` or `create or replace function`. */
const MAKES_THE_KEEPER = /\bcreate\s+(?:or\s+replace\s+)?function\s+os\.fn_keep\s*\(/i;

/** From the word `function` of the keeper's making to its body's closing tag — the dollar tag after it, found again — or "" where the text makes no keeper. */
function theKeepersText(text: string): string {
  const made = MAKES_THE_KEEPER.exec(text);
  if (made === null) return "";
  const from = made.index + made[0].search(/function/i);
  const opening = /\$[A-Za-z_]*\$/.exec(text.slice(from));
  if (opening === null) return "";
  const closing = text.indexOf(opening[0], from + opening.index + opening[0].length);
  return closing < 0 ? "" : text.slice(from, closing + opening[0].length);
}

/** A grant of anything on one of the three doors of 0015's side, outside a comment. */
const GRANTS_A_DOOR = /\bgrant\b[^;]*\bon\s+function\s+os\.(?:fn_keep|fn_look|fn_event)\b/i;

/** Each door's file and the revoke of PUBLIC's EXECUTE it says, as the file has it — spelled by hand. */
const THE_REVOKES: readonly (readonly [directory: "schema" | "functions", file: string, revoke: string])[] = [
  ["functions", "fn_keep.sql", "revoke all on function os.fn_keep() from public;"],
  ["schema", "0015-what-the-system-tells.sql", "revoke all on function os.fn_keep() from public;"],
  ["functions", "fn_look.sql", "revoke all on function os.fn_look(pg_catalog.text) from public;"],
  [
    "functions",
    "fn_event.sql",
    "revoke all on function os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool) from public;",
  ],
];

describe("piece 19 — what the system tells, read from its files, without the bench", () => {
  it("T4.10 one sender: no file of db/functions names os.broadcast( outside its comments but fn_look.sql — which calls it once — and broadcast.sql, which makes it. The instrument: the matcher finds the sender in a text that calls it, a comment's mention of it is no naming, and a literal's is", () => {
    expect(filesWhereIn("functions", (code) => NAMES_THE_SENDER.test(code))).toEqual(["functions/broadcast.sql", "functions/fn_look.sql"]);
    expect(codeOf(textOf("functions", "fn_look.sql")).match(new RegExp(NAMES_THE_SENDER.source, "gi"))).toEqual(["os.broadcast("]);
    expect(NAMES_THE_SENDER.test(codeOf("begin perform os.broadcast (topic, 'look', '{}'); end"))).toBe(true);
    expect(NAMES_THE_SENDER.test(codeOf("-- says look through os.broadcast(topic, …)\n/* os.broadcast( */ select 1;"))).toBe(false);
    expect(NAMES_THE_SENDER.test(codeOf("execute 'select os.broadcast($1, $2, $3)';"))).toBe(true);
  });

  it("T4.10 one writer: no file of db/functions writes into os.events or os.alerts but fn_event.sql — by an insert into each, and by nothing else — none writes into os.event_types, and no file of db/schema writes into any of the three: the chain seeds no event, no alert and no word (decisions 10 and 11). The instrument: each way of writing — insert into, update, delete from, merge into, truncate (also in a list), copy … from — is found in a text that holds it, and a trigger naming truncate on a table is no truncate", () => {
    const writers = (directory: "schema" | "functions", table: string): string[] => filesWhereIn(directory, (code) => verbsWriting(code, table).length > 0);
    expect(writers("functions", "events")).toEqual(["functions/fn_event.sql"]);
    expect(writers("functions", "alerts")).toEqual(["functions/fn_event.sql"]);
    expect(writers("functions", "event_types")).toEqual([]);
    const theWriters = codeOf(textOf("functions", "fn_event.sql"));
    expect(THE_THREE.map((table) => `${table}: ${verbsWriting(theWriters, table).join(" ") || "nothing"}`)).toEqual(["events: insert", "alerts: insert", "event_types: nothing"]);
    for (const table of THE_THREE) expect(writers("schema", table), table).toEqual([]);
    const everyWay = "insert into os.events values (1); update only os.events set x = 1; delete from os.events; merge into os.events e using s on true when matched then delete; truncate table os.alerts, os.events; copy os.events from stdin;";
    expect(verbsWriting(everyWay, "events")).toEqual(["insert", "update", "delete", "merge", "truncate", "copy"]);
    expect(verbsWriting("create trigger events_kept before update or delete or truncate on os.events for each statement execute function os.fn_keep();", "events")).toEqual([]);
  });

  it("T4.10 the first form is the whole form (decision 9): 0015-what-the-system-tells.sql is the first schema file that makes os.fn_keep(), and the keeper's text in the last that makes it equals db/functions/fn_keep.sql's, byte for byte, from the word function to the closing tag of its body — each read whole, from `function os.fn_keep()` to `$guard$`. The instrument: the same reading of fn_keep.sql with one character of its body changed is not equal, and a text that makes no keeper reads as nothing", () => {
    const makers = filesOf("schema").filter((name) => MAKES_THE_KEEPER.test(codeOf(textOf("schema", name))));
    expect(makers[0], makers.join(" ")).toBe("0015-what-the-system-tells.sql");
    const inTheSchemaFile = theKeepersText(textOf("schema", makers.at(-1) ?? ""));
    const itsFile = textOf("functions", "fn_keep.sql");
    const inItsFile = theKeepersText(itsFile);
    for (const read of [inTheSchemaFile, inItsFile]) {
      expect(read.startsWith("function os.fn_keep() returns pg_catalog.trigger"), read.slice(0, 80)).toBe(true);
      expect(read.endsWith("\nend\n$guard$"), read.slice(-40)).toBe(true);
    }
    expect(inTheSchemaFile).toBe(inItsFile);
    expect(itsFile.split("'restrict_violation'").length, "the body says 'restrict_violation' once").toBe(2);
    expect(theKeepersText(itsFile.replace("'restrict_violation'", "'raise_exception'"))).not.toBe(inItsFile);
    expect(theKeepersText("create function os.fn_other() returns pg_catalog.int4 language sql as $body$ select 1 $body$;")).toBe("");
  });

  it("T4.9 at the source: no file of db/schema or db/functions grants anything on os.fn_keep, os.fn_look or os.fn_event outside its comments — the functions pass then leaves each to its owner alone (the-chain.md §3) — and each door's file, with 0015 for the keeper it makes, takes PUBLIC's EXECUTE: `revoke all on function os.<door>(<its types>) from public;`. The instrument: the matcher finds a grant in a text that holds one", () => {
    expect([...filesWhereIn("schema", (code) => GRANTS_A_DOOR.test(code)), ...filesWhereIn("functions", (code) => GRANTS_A_DOOR.test(code))]).toEqual([]);
    for (const [directory, file, revoke] of THE_REVOKES) expect(codeOf(textOf(directory, file)), `${directory}/${file}`).toContain(revoke);
    expect(GRANTS_A_DOOR.test("grant execute on function os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool) to os_engine;")).toBe(true);
  });
});
