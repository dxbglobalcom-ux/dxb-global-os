import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { builtAtRunTime, callsOf, verbsWriting, type Named } from "./fixtures/reading-a-function-file.ts";
import { THE_ROOT } from "./fixtures/the-root.ts";

// Piece 19's SPEC §5 T4.10 — one writer, one sender (§2 decision 19) and the guard's first form (decision 9) — and
// T4.9's half that needs no instance, read from the root's own files, db/: nothing started, nothing connected. One
// writer and one sender are read as the server reads a name (fixtures/reading-a-function-file.ts): in every spelling it
// takes for one — quoted, spaced, broken over lines, a comment between — a statement held in a literal still found,
// and closed where a text cannot be read: a function file that runs a statement built at run time is refused. The
// keeper's making and a grant are read with a file's comments taken off — `--` to the end of the line and `/* … */` —
// wherever no single-quoted text is open. The names are spelled here by hand from the contract; the files are read whole.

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

/** The files of a directory whose text `holds` finds something in, as `<directory>/<file>`. */
const filesWhere = (directory: "schema" | "functions", holds: (text: string) => boolean): string[] =>
  filesOf(directory).filter((name) => holds(textOf(directory, name))).map((name) => `${directory}/${name}`);

/** The same, of each file's code — its comments taken off. */
const filesWhereIn = (directory: "schema" | "functions", holds: (code: string) => boolean): string[] => filesWhere(directory, (text) => holds(codeOf(text)));

/** The three tables of 0015, the one sender, and the two relations a message row is written through — the view of 0005 and the platform's table behind it, a day's partition of it too — each by its schema and its name, spelled by hand. */
const EVENTS: Named = ["os", "events"];
const ALERTS: Named = ["os", "alerts"];
const EVENT_TYPES: Named = ["os", "event_types"];
const THE_SENDER: Named = ["os", "broadcast"];
const THE_VIEW: Named = ["os", "realtime_messages"];
const THE_PLATFORMS_TABLE: Named = ["realtime", /^messages(_\w+)?$/];

/** All thirty-nine function files at piece 24. */
const THE_FUNCTION_FILES = ["attempt_end.sql", "attempt_start.sql", "broadcast.sql", "call_end.sql", "call_start.sql", "desk_headlines.sql", "desk_open.sql", "desk_read.sql", "desk_write.sql", "engine_start.sql", "engine_sweep.sql", "fn_actor.sql", "fn_book_signed.sql", "fn_client_card.sql", "fn_desk_write.sql", "fn_event.sql", "fn_fixed.sql", "fn_is_ceo.sql", "fn_keep.sql", "fn_look.sql", "fn_looks_secret.sql", "fn_memory_in_force.sql", "fn_memory_last.sql", "fn_moved.sql", "fn_needs_unmet.sql", "fn_part_open.sql", "fn_run_may_act.sql", "fn_run_over.sql", "job_open.sql", "job_transition.sql", "liveness_beat.sql", "memory_decide.sql", "memory_propose.sql", "memory_recall.sql", "needs_sweep.sql", "part_transition.sql", "run_claim.sql", "run_end.sql", "run_renew.sql"];

/** A made-up function file in the house's form, one statement in its body: what a control hands the reading. */
const aFileOf = (statement: string): string =>
  [
    "-- a door of the control's own: insert into os.events, os.broadcast(…) and execute are said here, in a comment",
    "create or replace function os.fn_made_up(topic pg_catalog.text) returns pg_catalog.void",
    "  language plpgsql security definer set search_path = pg_catalog, pg_temp",
    "as $door$",
    "begin",
    `  ${statement}`,
    "end",
    "$door$;",
    "revoke all on function os.fn_made_up(pg_catalog.text) from public;",
    "grant execute on function os.fn_made_up(pg_catalog.text) to os_engine;",
    "",
  ].join("\n");

/** The spellings the server takes for <schema>.<name> — and the name left bare, which a changed search path would make it. */
const spellingsOf = (schema: string, name: string): readonly (readonly [what: string, spelled: string])[] => [
  ["plain", `${schema}.${name}`],
  ["in capitals", `${schema.toUpperCase()}.${name.toUpperCase()}`],
  ["quoted", `"${schema}"."${name}"`],
  ["its schema quoted", `"${schema}".${name}`],
  ["its name quoted", `${schema}."${name}"`],
  ["spaced", `${schema} . ${name}`],
  ["broken over lines", `${schema}\n    .\n    ${name}`],
  ["a comment between", `${schema}/* a */./* b */${name}`],
  ["a nested comment between", `${schema} /* a /* nested */ still the comment */ . ${name}`],
  ["a line comment between", `${schema} -- a\n    . -- b\n    ${name}`],
  ["the database before it", `postgres.${schema}.${name}`],
  ["left bare", name],
];

/** One statement of each way of writing rows, around the relation as it is spelled, and the verb the reading must answer for it. */
const WRITES: readonly (readonly [verb: string, statement: (relation: string) => string])[] = [
  ["insert", (relation) => `insert into ${relation} (x) values (1);`],
  ["update", (relation) => `update ${relation} set x = 1;`],
  ["update", (relation) => `update only (${relation}) set x = 1;`],
  ["delete", (relation) => `delete from only ${relation} where x = 1;`],
  ["merge", (relation) => `merge into ${relation} t using os.liveness s on true when matched then delete;`],
  ["truncate", (relation) => `truncate table os.liveness, only ${relation} cascade;`],
  ["copy", (relation) => `copy ${relation} (x) from stdin;`],
];

/** One call of a routine, around its name as it is spelled: the bracket at once, after a space, after a line and a comment. */
const CALLS: readonly ((routine: string) => string)[] = [
  (routine) => `perform ${routine}(topic, 'look', '{}'::pg_catalog.jsonb);`,
  (routine) => `perform ${routine} (topic, 'look', '{}'::pg_catalog.jsonb);`,
  (routine) => `perform ${routine}\n    -- its arguments\n    (topic, 'look', '{}'::pg_catalog.jsonb);`,
];

/** The controls the reading misses — a write of the relation under each spelling of it by each statement — each said `<spelling>, <verb>: <statement>`; none when every one is found by its verb alone. */
const writesMissed = (relation: Named, schema: string, name: string): string[] =>
  spellingsOf(schema, name).flatMap(([what, spelled]) =>
    WRITES.filter(([verb, statement]) => verbsWriting(aFileOf(statement(spelled)), relation).join(" ") !== verb).map(([verb, statement]) => `${what}, ${verb}: ${statement(spelled)}`),
  );

/** The same of a routine's calls: each spelling of it under each call, found once. */
const callsMissed = (routine: Named, schema: string, name: string): string[] =>
  spellingsOf(schema, name).flatMap(([what, spelled]) => CALLS.filter((call) => callsOf(aFileOf(call(spelled)), routine) !== 1).map((call) => `${what}: ${call(spelled)}`));

/** A statement that builds what it runs, or is spelled past the reading, and what the reading says of the file that holds it — spelled by hand. */
const BUILT: readonly (readonly [statement: string, said: string[]])[] = [
  ["execute 'insert into ' || the_table || ' (x) values (1)';", ["execute"]],
  ["EXECUTE said;", ["execute"]],
  ["execute\n    -- a comment between\n    said using topic;", ["execute"]],
  ["open found for execute said;", ["execute"]],
  ["execute format('insert into %I.%I (x) values (1)', 'os', 'events');", ["execute", "format("]],
  ["said := pg_catalog.format('insert into %I.%I (x) values (1)', 'os', 'events');", ["format("]],
  ['said := "pg_catalog" . "format" /* a */ (\'%s\', topic);', ["format("]],
  ["perform pg_catalog.query_to_xml('select os.' || 'broadcast(''os:x'', ''look'', ''{}'')', true, true, '');", ["query_to_xml("]],
  ["perform 1 from pg_catalog.ts_stat('select ' || said);", ["ts_stat("]],
  ['insert into U&"os".U&"\\0065vents" (x) values (1);', ['U&"']],
];

/** Statements that write no row of os.events, call no sender and build nothing: the reading says nothing of the file that holds one. */
const NOT_ITS_OWN: readonly string[] = [
  "perform 1 from os.events e where e.id = 1 for update of e;",
  "copy os.events to stdout;",
  'insert into "OS"."Events" (x) values (1);',
  "insert into os_clock.events (x) values (1);",
  "-- insert into os.events (x) values (1); perform os.broadcast(topic, 'look', '{}'); execute said;\n  /* update os.events set x = 1; /* os.broadcast( */ execute said; */ null;",
  "insert into os.liveness (id) values ('x') on conflict (id) do update set kind = 'lane';",
  "perform pg_catalog.broadcast('10.0.0.0/8'::pg_catalog.inet);",
  'perform "OS".broadcast(topic);',
];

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
    "revoke all on function os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool) from public;",
  ],
];

describe("piece 19 — what the system tells, read from its files, without the bench", () => {
  it("T4.10 one sender: no file of db/functions calls os.broadcast, in any spelling the server takes for it, but fn_look.sql — which calls it once — and broadcast.sql, which makes it; and none but broadcast.sql writes into a relation a message row is written through — it inserts into the view os.realtime_messages, and none names the platform's table realtime.messages or a day's partition of it. The instrument: the sender's call under twelve spellings of its name by three forms of the call, and a write of the view, of the table and of a partition under twelve spellings by seven statements, each found; a comment's mention, a nested comment's, pg_catalog's own broadcast and another schema's are no call, and a literal's is", () => {
    expect(filesOf("functions")).toEqual(THE_FUNCTION_FILES);
    expect(filesWhere("functions", (text) => callsOf(text, THE_SENDER) > 0)).toEqual(["functions/broadcast.sql", "functions/fn_look.sql"]);
    expect(callsOf(textOf("functions", "fn_look.sql"), THE_SENDER)).toBe(1);
    const writers = (relation: Named): string[] => filesWhere("functions", (text) => verbsWriting(text, relation).length > 0);
    expect(writers(THE_VIEW)).toEqual(["functions/broadcast.sql"]);
    expect(verbsWriting(textOf("functions", "broadcast.sql"), THE_VIEW)).toEqual(["insert"]);
    expect(writers(THE_PLATFORMS_TABLE)).toEqual([]);
    expect(callsMissed(THE_SENDER, "os", "broadcast")).toEqual([]);
    expect(writesMissed(THE_VIEW, "os", "realtime_messages")).toEqual([]);
    expect(writesMissed(THE_PLATFORMS_TABLE, "realtime", "messages")).toEqual([]);
    expect(writesMissed(THE_PLATFORMS_TABLE, "realtime", "messages_2026_12_14")).toEqual([]);
    expect([spellingsOf("os", "broadcast").length, CALLS.length, WRITES.length], "the controls tried: spellings, calls, statements").toEqual([12, 3, 7]);
    expect(NOT_ITS_OWN.map((statement) => callsOf(aFileOf(statement), THE_SENDER))).toEqual(NOT_ITS_OWN.map(() => 0));
    expect(callsOf(aFileOf("execute 'select os.broadcast($1, $2, $3)' using topic, 'look', '{}'::pg_catalog.jsonb;"), THE_SENDER)).toBe(1);
  });

  it("T4.10 one writer: no file of db/functions writes into os.events or os.alerts, in any spelling the server takes for the name, but fn_event.sql — by an insert into each, and by nothing else — none writes into os.event_types, and no file of db/schema writes into any of the three: the schema files seed no event, no alert and no word (decisions 10 and 11). The instrument: for each of the three tables a write under twelve spellings of its name — plain, in capitals, quoted whole and by halves, spaced, broken over lines, a comment, a nested comment and a line comment between, the database before it, left bare — by seven statements — insert into, update, update only (…), delete from only, merge into, truncate in a list, copy … from — each found by its verb; a statement held in a literal is found; a read, a copy out, another relation of the name in capitals or in another schema, a comment's mention and a trigger naming truncate on a table are no write", () => {
    const writers = (directory: "schema" | "functions", table: Named): string[] => filesWhere(directory, (text) => verbsWriting(text, table).length > 0);
    expect(writers("functions", EVENTS)).toEqual(["functions/fn_event.sql"]);
    expect(writers("functions", ALERTS)).toEqual(["functions/fn_event.sql"]);
    expect(writers("functions", EVENT_TYPES)).toEqual([]);
    const theWriters = textOf("functions", "fn_event.sql");
    expect([EVENTS, ALERTS, EVENT_TYPES].map((table) => `${String(table[1])}: ${verbsWriting(theWriters, table).join(" ") || "nothing"}`)).toEqual(["events: insert", "alerts: insert", "event_types: nothing"]);
    for (const table of [EVENTS, ALERTS, EVENT_TYPES]) expect(writers("schema", table), String(table[1])).toEqual([]);
    expect(writesMissed(EVENTS, "os", "events")).toEqual([]);
    expect(writesMissed(ALERTS, "os", "alerts")).toEqual([]);
    expect(writesMissed(EVENT_TYPES, "os", "event_types")).toEqual([]);
    const everyWay = "insert into os.events values (1); update only os.events set x = 1; delete from os.events; merge into os.events e using s on true when matched then delete; truncate table os.alerts, os.events; copy os.events from stdin;";
    expect(verbsWriting(everyWay, EVENTS)).toEqual(["insert", "update", "delete", "merge", "truncate", "copy"]);
    expect(verbsWriting(aFileOf("perform pg_catalog.query_to_xml('insert into os.events (x) values (1) returning x', true, true, '');"), EVENTS)).toEqual(["insert"]);
    expect(NOT_ITS_OWN.map((statement) => verbsWriting(aFileOf(statement), EVENTS).join(" "))).toEqual(NOT_ITS_OWN.map(() => ""));
    expect(verbsWriting("create trigger events_kept before update or delete or truncate on os.events for each statement execute function os.fn_keep();", EVENTS)).toEqual([]);
  });

  it("T4.10 closed where it cannot read: no file of db/functions runs a statement built at run time — none says PL/pgSQL's execute, none calls format(, and none calls query_to_xml( or ts_stat(, which run a text as a query — and none spells a name in Unicode escapes: a write or a send such a file made, the reading of names could not follow, so the file is refused whatever it builds. The instrument: execute alone, in capitals, a comment after it, behind open … for; format( with its schema, quoted and spaced; execute format(; query_to_xml( and ts_stat( over a text glued together; a name in U&\"…\" — each said by what the file holds; and a grant's `execute on function`, which every made-up file carries, is none", () => {
    expect(filesOf("functions").flatMap((name) => builtAtRunTime(textOf("functions", name)).map((found) => `${name}: ${found}`))).toEqual([]);
    expect(BUILT.map(([statement]) => builtAtRunTime(aFileOf(statement)))).toEqual(BUILT.map(([, said]) => said));
    expect(NOT_ITS_OWN.map((statement) => builtAtRunTime(aFileOf(statement)))).toEqual(NOT_ITS_OWN.map(() => []));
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
    expect(GRANTS_A_DOOR.test("grant execute on function os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool) to os_engine;")).toBe(true);
  });
});
