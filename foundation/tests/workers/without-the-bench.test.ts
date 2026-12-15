import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { THE_ROOT } from "./fixtures/the-root.ts";

// Piece 18's SPEC §5 T1, the half that needs no instance: the two files of SPEC §4 as the chain's discipline reads them
// (foundation/contracts/the-chain.md §3, §8) and as the contract says them — read from the root, db/, and nothing
// started, nothing connected.

const SCHEMA_FILES = ["0012-who-works.sql", "0013-the-menu-and-the-register.sql"] as const;

/** A schema file's name (the-chain.md §3). */
const A_SCHEMA_FILES_NAME = /^[0-9]{4}-[a-z0-9]+(-[a-z0-9]+)*\.sql$/;

/** The ten tables of SPEC §1, by the file that makes them. */
const MADE_BY = {
  "0012-who-works.sql": ["departments", "tools", "seat_roles", "seat_role_tools", "agents"],
  "0013-the-menu-and-the-register.sql": ["job_types", "books", "book_tools", "model_makers", "models"],
} as const;

/** The names in os the fixture chains own, which a real file must not take (the-chain.md §8, and SPEC §3's reading hands). */
const THE_FIXTURE_CHAINS_NAMES = [
  "kinds", "widgets", "widgets_view", "notes", "ticket_seq", "mood", "next_ticket", "widgets_touch", "code", "bytes", "count_widgets",
  // The identity sequence and indexes share the tables' namespace, including the index made only over standing rows.
  "widgets_id_seq", "kinds_pkey", "widgets_pkey", "widgets_kind_idx", "widgets_code_idx", "widgets_grade_idx",
];

const textOf = (...path: string[]): string => readFileSync(join(THE_ROOT, ...path), "utf8");

/** A schema file's text with every `--` comment taken off: what the server runs. */
const codeOf = (name: string): string =>
  textOf("schema", name)
    .split("\n")
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n");

/** The code with every string literal blanked to `''` — a comment's text and a check's pattern are data, not statements: 0012's comment on seat_role_tools says "a row is the grant". */
const statementsOf = (name: string): string => codeOf(name).replace(/'(?:[^']|'')*'/g, "''");

/** Each name a file's code gives after `<words> os.`, in the order written. */
const namesAfter = (code: string, words: string): string[] => [...code.matchAll(new RegExp(`\\b${words}\\s+os\\.([a-z_][a-z0-9_]*)`, "gi"))].map((found) => String(found[1]));

it("no schema file of the real chain creates an object in os under a name the fixture chains own", () => {
  const create = String.raw`create\s+(?:or\s+replace\s+)?(?:(?:materialized|unlogged|foreign|recursive)\s+)?`;
  const kind = String.raw`(?:table|view|sequence|type|domain|collation|function|procedure|aggregate)(?:\s+if\s+not\s+exists)?`;
  const collisions = (code: string): string[] => {
    const sql = code.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/"([a-z_][a-z0-9_]*)"/g, "$1").replace(/\s*\.\s*/g, ".").toLowerCase();
    const objects = namesAfter(sql, create + kind);
    // An index inherits its schema from the table after ON.
    const index = /\bcreate\s+(?:unique\s+)?index\s+(?:if\s+not\s+exists\s+)?([a-z_][a-z0-9_]*)\s+on\s+(?:only\s+)?os\./g;
    for (const found of sql.matchAll(index)) objects.push(String(found[1]));
    return objects.filter((name) => THE_FIXTURE_CHAINS_NAMES.includes(name));
  };
  expect(collisions("create table os.widgets (id int); create table public.widgets (id int);")).toEqual(["widgets"]);
  expect(collisions('CREATE UNIQUE INDEX widgets_grade_idx ON "os".other (id);')).toEqual(["widgets_grade_idx"]);
  for (const file of readdirSync(join(THE_ROOT, "schema"))) expect(collisions(statementsOf(file)), file).toEqual([]);
});

describe("piece 18 — the shape's two files, without the bench", () => {
  it("the schema files on the disk numbered after 0011 — every entry of schema/ whose name opens with a number above 11 — are each named by the chain's rule, and 0012-who-works.sql and 0013-the-menu-and-the-register.sql are the two that follow 0011-accounts.sql", () => {
    const listed = readdirSync(join(THE_ROOT, "schema")).sort();
    const afterTheEleventh = listed.filter((name) => Number(/^[0-9]+/.exec(name)?.[0] ?? "0") > 11);
    expect(afterTheEleventh.length, listed.join(" ")).toBeGreaterThanOrEqual(SCHEMA_FILES.length);
    for (const name of afterTheEleventh) expect(A_SCHEMA_FILES_NAME.test(name), name).toBe(true);
    const eleventh = listed.indexOf("0011-accounts.sql");
    expect(eleventh, listed.join(" ")).toBeGreaterThanOrEqual(0);
    expect(listed.slice(eleventh + 1, eleventh + 3)).toEqual([...SCHEMA_FILES]);
  });

  it("each of the two files, after its comments, opens with `set local role os_owner;`, and outside its comments and its string literals names no grant and no revoke, no insert, no function, no policy and no row security, no trigger, no index of its own and no created_at: no door, no grant, no seeded row (SPEC §1, §2 decisions 4 and 21). The instrument: with the literals blanked, each file still makes its five tables, and each of its five `comment on table` statements still stands, its text blanked whole", () => {
    for (const name of SCHEMA_FILES) {
      const firstStatement = textOf("schema", name)
        .split("\n")
        .find((line) => line.trim() !== "" && !line.trimStart().startsWith("--"));
      expect(firstStatement, name).toBe("set local role os_owner;");
      // The instrument: the blanking takes away literals and nothing else — what is left still makes the file's tables,
      // and still comments on each of them, every comment's text blanked whole.
      const code = statementsOf(name);
      expect(namesAfter(code, "create\\s+table"), name).toEqual([...MADE_BY[name]]);
      expect(namesAfter(code, "comment\\s+on\\s+table"), name).toEqual([...MADE_BY[name]]);
      expect(code.match(/\bcomment\s+on\s+table\s+os\.[a-z_]+\s+is\s+''\s*;/gi)?.length, name).toBe(MADE_BY[name].length);
      for (const word of ["grant", "revoke", "insert", "function", "procedure", "policy", "security", "trigger", "index", "created_at"]) {
        expect(code.match(new RegExp(`\\b${word}\\b`, "gi")), `${name}: ${word}`).toBeNull();
      }
    }
  });

  it("what the two files make in os, by name: 0012 makes departments, tools, seat_roles, seat_role_tools and agents, and alters os.principals alone; 0013 makes job_types, books, book_tools, model_makers and models, and alters nothing; neither makes a view, a sequence, a type, a domain, a collation or a schema; and neither names an object the fixture chains own in os — kinds, widgets, widgets_view, notes, ticket_seq, the type mood, next_ticket, widgets_touch, the domain code, the collation bytes, the function count_widgets", () => {
    for (const name of SCHEMA_FILES) {
      const code = statementsOf(name);
      expect(namesAfter(code, "create\\s+table"), name).toEqual([...MADE_BY[name]]);
      expect(namesAfter(code, "alter\\s+table"), name).toEqual(name === "0012-who-works.sql" ? ["principals", "principals", "principals", "principals", "principals"] : []);
      expect(code.match(/\bcreate\s+(or\s+replace\s+)?(view|materialized|sequence|type|domain|collation|schema|function|procedure|aggregate|operator|extension)\b/gi), name).toBeNull();
      const named = [...code.matchAll(/\bos\.([a-z_][a-z0-9_]*)/gi)].map((found) => String(found[1]));
      expect(named.filter((object) => THE_FIXTURE_CHAINS_NAMES.includes(object)), name).toEqual([]);
    }
  });

  it("neither file makes a subtransaction — outside its comments and its string literals, no `do` block and no savepoint — so each table it makes is written in its ledger row's own transaction, as T1.12's reading of the catalogue asks (cases/nobody-but-the-owner.ts, its limit). The instrument: the same matcher finds a `do` block with an exception handler, and a savepoint, in a text that holds them", () => {
    const aSubtransaction = /\bdo\b|\bsavepoint\b/gi;
    for (const name of SCHEMA_FILES) expect(statementsOf(name).match(aSubtransaction), name).toBeNull();
    const holdingBoth = "do $$ begin create table os.t (id uuid); exception when others then null; end $$;\nsavepoint a; create table os.u (id uuid); release savepoint a;";
    expect(holdingBoth.match(aSubtransaction)).toEqual(["do", "savepoint", "savepoint"]);
  });

  it("every key of the two files is NO ACTION, as the removals T1 refuses ask — neither file says on delete or on update, deferrable or initially; and no file of db/reference names one of the ten tables: no vocabulary is made (SPEC §2 decision 4)", () => {
    for (const name of SCHEMA_FILES) {
      const code = statementsOf(name);
      expect(code.match(/\bon\s+(delete|update)\b|\bdeferrable\b|\binitially\b/gi), name).toBeNull();
    }
    const vocabularies = readdirSync(join(THE_ROOT, "reference")).filter((entry) => entry.endsWith(".json"));
    const ten = Object.values(MADE_BY).flat();
    expect(vocabularies.filter((entry) => (ten as readonly string[]).includes(entry.replace(/\.json$/, "")))).toEqual([]);
  });
});
