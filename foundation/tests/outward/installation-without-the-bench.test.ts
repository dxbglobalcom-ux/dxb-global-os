import { afterAll, describe, expect, it } from "vitest";
import { allTargets, body, creations, firstForms } from "../birth/fixtures/files-sql.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { chainFiles, events, kept, migration, previousRoot, tables } from "./fixtures/installation.ts";

const owners = new Map([
  ["action_requests", "action_request"], ["releases", "action_decide"],
  ["delivery_reads", "rulings_read"], ["delivery_faults", "delivery_unreadable"],
  ["program_executions", "program_report"], ["job_completions", "fn_job_complete"],
]);
const noWriter = ["action_handlers", "action_rules", "delivery_receipts", "reply_holds", "reply_dispositions",
  "completion_profiles", "commission_terms", "program_cases"];

function writers(files: Record<string, string>) {
  const found = new Map(tables.map(t => [t, [] as string[]]));
  for (const [file, text] of Object.entries(files)) {
    for (const table of allTargets(text)) found.get(table)?.push(file);
  }
  return found;
}

describe("piece 27 — installation files", () => {
  afterAll(removeTheChainRoots);
  it("A The complete file-22 fixture is independent of later schema, routine and reference additions", () => {
    previousRoot();
  });

  it("K The writer check sees nested SQL, quoted names and hidden copies but ignores readings and comments", () => {
    for (const table of tables) {
      const t = 'os."' + table + '"';
      const scan = (sql: string) => writers({ "probe.sql": sql }).get(table);
      for (const sql of ["copy " + t + " from stdin", "with x as (insert into " + t + " values(1)) select 1",
        "merge into " + t + " using x on true when not matched then insert values(1)",
        "do $$ begin execute 'insert into " + t + " values(1)'; end $$"]) expect(scan(sql)).toEqual(["probe.sql"]);
      expect(scan("select * from " + t + "; -- insert into " + t + "\ncopy " + t + " to stdout")).toEqual([]);
    }
  });

  it("A Only test is installed through reference, all five new event names occur exactly once", () => {
    const files = chainFiles("reference");
    expect(Object.keys(files).filter(name => kept.includes(name.slice(0, -5)))).toEqual([]);
    expect(JSON.parse(files["action_handlers.json"] ?? "null")).toEqual([{ slug: "test" }]);
    const words = JSON.parse(files["event_types.json"]).map((r: { slug: string }) => r.slug);
    for (const word of events) expect(words.filter((s: string) => s === word), word).toHaveLength(1);
  });

  it("K Every trigger installed in 0023 has its full live definition before the functions pass", () => {
    const sql = chainFiles("schema")[migration];
    expect(sql, migration).toBeTypeOf("string");
    const files = chainFiles("functions");
    const names = new Set([...sql.matchAll(/execute\s+function\s+os\.([a-z0-9_]+)\s*\(/gi)].map(m => m[1]));
    names.add("fn_moved");
    names.delete("fn_keep");
    names.delete("fn_fixed");
    for (const guard of names) {
      const first = (text: string) => firstForms(text.replaceAll("fn_book_signed", "unused_book_guard")
        .replaceAll(guard, "fn_book_signed"));
      expect(files[guard + ".sql"], guard).toBeTypeOf("string");
      const installed = first(sql);
      expect(installed, guard).toHaveLength(1);
      expect(first(files[guard + ".sql"]), guard).toEqual(installed);
    }
  });

  it("K A single writer for each kept fact and no production receipt, ingress, case or policy writer", () => {
    const schema = chainFiles("schema");
    expect(Object.keys(schema).filter(name => name.startsWith("0023"))).toEqual([migration]);
    const seeds = writers(schema);
    for (const table of tables) {
      expect(seeds.get(table), table).toEqual(["action_rules", "job_completion_terms", "program_inputs"].includes(table) ? [migration] : []);
    }
    const files = chainFiles("functions");
    const actual = writers(files);
    for (const [table, names] of actual) {
      if (noWriter.includes(table)) {
        expect(names, table).toEqual([]);
        continue;
      }
      expect(names, table).toHaveLength(1);
      const owner = owners.get(table);
      if (owner) expect(names).toEqual([owner + ".sql"]);
      expect(creations(body(files[names[0]])).map(t => t.table), names[0]).toContain(table);
    }
    const callers = Object.entries(files).filter(([, text]) => {
      const sql = body(text);
      return sql.some((t, i) => t === "fn_job_complete" && sql[i + 1] === "(");
    });
    expect(callers.map(([file]) => file)).toEqual(["needs_sweep.sql"]);
  });
});
