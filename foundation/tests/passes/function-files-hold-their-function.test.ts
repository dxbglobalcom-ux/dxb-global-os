import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import { statementsOf, whatTheFileHolds } from "./fixtures/the-statements-of-a-file.ts";

// Piece 14's SPEC §6.3 item 4 (Fable B3): a function file holds its function and nothing else. The functions pass
// watches pg_proc alone, so a statement after the function — a grant on a table, an update — would be applied on every
// run under no ledger row. After the function's own statement, whose body is dollar-quoted, every further statement is
// a revoke, a grant or a comment on that function alone, by the file's own name. Read from the tree, no instance; the
// reader is the tests' own (fixtures/the-statements-of-a-file.ts). Every verdict below is written out.

const REAL_FUNCTIONS = join(REAL_ROOT, "functions");

/** A door, its body holding what a reader by guess would take for an end: a `;`, `--`, `/*` and a second tag `$x$`. */
const A_DOOR = [
  "-- a door of os: its file, as the rule for every door writes it",
  "create or replace function os.liveness_beat() returns pg_catalog.void",
  "  language plpgsql security definer set search_path = pg_catalog, pg_temp",
  "as $door$",
  "declare",
  "  said pg_catalog.text := 'a ; b -- c /* d';",
  "begin",
  "  perform $x$ ; $x$;",
  "  update os.liveness set observed_at = pg_catalog.clock_timestamp() where login = session_user;",
  "end",
  "$door$;",
  "revoke all on function os.liveness_beat() from public;",
  "grant execute on function os.liveness_beat() to os_engine, os_executor, os_intake;",
  "comment on function os.liveness_beat() is 'door: a ; that ends nothing -- nor this';",
  "",
].join("\n");

const NOT_ITS_OWN = "statement 5 is not a revoke, a grant or a comment on os.liveness_beat(…)";

/** A door's text with more after it, and what the reader says of it — written out. */
const PLANTED: [what: string, tail: string, said: string[]][] = [
  ["a grant on a table", "grant select on os.x to os_reader;\n", [`${NOT_ITS_OWN}: grant select on os.x to os_reader`]],
  ["an update", "update os.liveness set failure = null;\n", [`${NOT_ITS_OWN}: update os.liveness set failure = null`]],
  [
    "a second create of the function",
    "create or replace function os.liveness_beat() returns pg_catalog.void language sql as $f$ select $f$;\n",
    [`${NOT_ITS_OWN}: create or replace function os.liveness_beat() returns pg_catalog.void language sql as $f$ select $f$`],
  ],
  [
    "a grant on another function",
    "grant execute on function os.broadcast(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb) to os_engine;\n",
    [`${NOT_ITS_OWN}: grant execute on function os.broadcast(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb) to os_engine`],
  ],
  ["a statement hidden after a line comment", "-- nothing more after this line\nupdate os.liveness set failure = null;\n", [`${NOT_ITS_OWN}: update os.liveness set failure = null`]],
  ["a statement hidden after a block comment on its line", "/* the end */ delete from os.liveness;\n", [`${NOT_ITS_OWN}: delete from os.liveness`]],
  ["a statement with no semicolon after it", "update os.liveness set failure = null\n", [`${NOT_ITS_OWN}: update os.liveness set failure = null`]],
  [
    "its own function and another in one grant",
    "grant execute on function os.liveness_beat(), os.broadcast(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb) to os_engine;\n",
    [`${NOT_ITS_OWN}: grant execute on function os.liveness_beat(), os.broadcast(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb) to os_engine`],
  ],
  ["every function of the schema", "grant execute on all functions in schema os to os_engine;\n", [`${NOT_ITS_OWN}: grant execute on all functions in schema os to os_engine`]],
  ["a grant on a procedure of its name", "grant execute on procedure os.liveness_beat() to os_engine;\n", [`${NOT_ITS_OWN}: grant execute on procedure os.liveness_beat() to os_engine`]],
];

/** A door's text with more after it that the reader takes: each holds nothing but its own function's. */
const TAKEN: [what: string, tail: string][] = [
  ["a statement inside a nested block comment — no statement at all", "/* outer /* inner */ update os.liveness set failure = null; */\n"],
  ["an E'…' comment whose backslash-escaped quote does not end it", "comment on function os.liveness_beat() is E'it\\'s; still the comment';\n"],
  ["the names quoted", 'grant execute on function "os"."liveness_beat"() to os_engine;\n'],
  ["a revoke of the grant option, granted by its owner, restricted", "revoke grant option for execute on function os.liveness_beat() from os_engine granted by os_owner restrict;\n"],
  ["a comment that removes the comment", "comment on function os.liveness_beat() is null;\n"],
];

describe("every real file of db/functions holds its function and nothing else — piece 14's SPEC §6.3 item 4", () => {
  it("each file, read from the tree and none by name: its function's own statement first, then revokes, grants and comments on that function alone — and the reader is seen to read further than the first statement of each", () => {
    const files = readdirSync(REAL_FUNCTIONS, { withFileTypes: true })
      .filter((entry) => entry.name !== ".gitkeep")
      .map((entry) => entry.name);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(file, "a file of functions/ is named as the runner reads one").toMatch(/^[a-z][a-z0-9_]{0,62}\.sql$/);
      const text = readFileSync(join(REAL_FUNCTIONS, file), "utf8");
      expect(whatTheFileHolds(file.slice(0, -".sql".length), text), file).toEqual([]);
      expect(statementsOf(text).length, file).toBeGreaterThan(1);
    }
  });
});

describe("the reader on planted texts — red for each, by the statement that is not the function's own", () => {
  it("the planted door alone holds its function and nothing else: four statements, the body's `;`, `--`, `/*` and `$x$` and the comment's `;` ending none", () => {
    expect(statementsOf(A_DOOR).map((statement) => statement.text.split(" ").slice(0, 2).join(" "))).toEqual(["create or", "revoke all", "grant execute", "comment on"]);
    expect(whatTheFileHolds("liveness_beat", A_DOOR)).toEqual([]);
  });

  it.each(PLANTED)("%s after the door → red", (_what, tail, said) => {
    expect(whatTheFileHolds("liveness_beat", `${A_DOOR}${tail}`)).toEqual(said);
  });

  it.each(TAKEN)("%s after the door → nothing said", (_what, tail) => {
    expect(whatTheFileHolds("liveness_beat", `${A_DOOR}${tail}`)).toEqual([]);
  });

  it("the door's text under another file's name: its own statement is not that file's function, nor is anything after it", () => {
    expect(whatTheFileHolds("broadcast", A_DOOR)).toEqual([
      "statement 1 is not create or replace function os.broadcast(…): create or replace function os.liveness_beat() returns pg_catalog.void language plpgsql security definer set search_path = pg_catalog, pg_temp as $door$ declare said pg_catalog.text := 'a ; b -- c /* d'; begin perform $x$ ; $x$; update os.liveness set observed_at = pg_catalog.clock_timestamp() where login = session_user; end $door$",
      "statement 2 is not a revoke, a grant or a comment on os.broadcast(…): revoke all on function os.liveness_beat() from public",
      "statement 3 is not a revoke, a grant or a comment on os.broadcast(…): grant execute on function os.liveness_beat() to os_engine, os_executor, os_intake",
      "statement 4 is not a revoke, a grant or a comment on os.broadcast(…): comment on function os.liveness_beat() is 'door: a ; that ends nothing -- nor this'",
    ]);
  });

  it("a body that is not dollar-quoted is red: a BEGIN ATOMIC body's own `;` ends the statement there, and what follows is no statement of its own function's", () => {
    const atomic = "create or replace function os.liveness_beat() returns pg_catalog.void language sql begin atomic select 1; end;\n";
    expect(whatTheFileHolds("liveness_beat", atomic)).toEqual(["statement 2 is not a revoke, a grant or a comment on os.liveness_beat(…): end"]);
  });

  it.each([
    ["a dollar quote never closed", "create or replace function os.liveness_beat() returns pg_catalog.void language plpgsql as $door$ begin end;\n", "it ends inside the dollar quote $door$"],
    ["a string never closed", `${A_DOOR}comment on function os.liveness_beat() is 'never closed;\n`, "it ends inside a string"],
    ["a block comment never closed", `${A_DOOR}/* a comment /* nested */ never closed\n`, "it ends inside a comment"],
    ["a quoted name never closed", `${A_DOOR}grant execute on function "os.liveness_beat() to os_engine;\n`, "it ends inside a quoted name"],
  ])("%s → the text cannot be read", (_what, text, why) => {
    expect(whatTheFileHolds("liveness_beat", text)).toEqual([`the text cannot be read: ${why}`]);
  });

  it("a file of no statement, and one that only grants", () => {
    expect(whatTheFileHolds("liveness_beat", "-- nothing here\n")).toEqual(["it holds no statement"]);
    expect(whatTheFileHolds("liveness_beat", "grant execute on function os.liveness_beat() to os_engine;\n")).toEqual([
      "statement 1 is not create or replace function os.liveness_beat(…): grant execute on function os.liveness_beat() to os_engine",
    ]);
  });
});
