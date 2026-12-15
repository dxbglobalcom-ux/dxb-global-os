import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import type { RecordOfWork } from "./fixtures/evidence.ts";
import { checkMove, move } from "./fixtures/moves.ts";
import { doors, firstForms, guard, offences, required, schema, words } from "./fixtures/source.ts";

const other = "functions/another.sql";
const plant = (sql: string) => `create or replace function os.another() returns pg_catalog.void
  language plpgsql as $test$ begin ${sql} end $test$;`;

function spellings(name: string) {
  return [
    "os." + name, "OS." + name.toUpperCase(), `"os"."${name}"`, `"os".${name}`, `os."${name}"`,
    "os . " + name, "os\n.\n" + name, "os/* a */./* b */" + name,
    "os /* a /* nested */ b */ . " + name, "os -- a\n . -- b\n " + name, "postgres.os." + name, name,
  ];
}

const readFiles = () => new Map(["functions", "schema"].flatMap((dir) =>
  readdirSync(join(REAL_ROOT, dir)).filter((file) => file.endsWith(".sql")).sort().map((file) =>
    [dir + "/" + file, readFileSync(join(REAL_ROOT, dir, file), "utf8")] as const)));
const absent = (files: Map<string, string>) => required.filter((file) => !files.get(file)?.trim());

describe("piece 20 — the law without the bench", () => {
  it("L6 L7 Event comparison rejects planted changes to a cascade", () => {
    const before: RecordOfWork = {
      jobs: [{ id: "j", company_id: "c", client_id: null }],
      parts: [
        { id: "a", job_id: "j", status: "working", status_event_id: 1 },
        { id: "b", job_id: "j", status: "waiting", status_event_id: null },
      ],
      edges: [{ part_id: "b", needs_id: "a" }], events: [], alerts: [], looks: [],
    };
    const message = (id: string) => ({
      id, topic: "os:job:j", event: "look", payload: { id }, extension: "broadcast", private: true,
      inserted_at: "now", updated_at: "now", binary_payload: null,
    });
    const shared = { job_id: "j", company_id: "c", client_id: null, own: true, actor_id: "p", happened_at: "now", look_failed: null };
    const after = {
      ...before,
      parts: [
        { id: "a", job_id: "j", status: "failed", status_event_id: 2 },
        { id: "b", job_id: "j", status: "blocked", status_event_id: 4 },
      ],
      looks: [message("00000000-0020-4000-8000-000000000001"), message("00000000-0020-4000-8000-000000000002")],
      events: [
        { ...shared, id: 2, part_id: "a", type: "part.failed", payload: { from: "working" } },
        { ...shared, id: 4, part_id: "b", type: "part.blocked", payload: { from: "waiting", after: "a" } },
      ],
    };
    const judge = (record: RecordOfWork) => checkMove(before, record, "p", 2, "part",
      move("a", "working", "failed"), [move("b", "waiting", "blocked")]);
    judge(after);
    for (const change of [
      { actor_id: "other" }, { type: "part.ready" }, { payload: { from: "working", after: "a" } },
      { payload: { from: "waiting" } }, { payload: { from: "waiting", after: "b" } }, { part_id: "a" },
    ]) {
      expect(() => judge({ ...after, events: [after.events[0], { ...after.events[1], ...change }] })).toThrow();
    }
    expect(() => judge({ ...after, events: after.events.slice(0, 1) })).toThrow();
    expect(() => judge({ ...after, events: after.events.slice().reverse() })).toThrow();
    expect(() => judge({ ...after, looks: after.looks.map((m) => ({ ...m, topic: "os:company:c" })) })).toThrow();
    expect(() => judge({ ...after, alerts: [{ event_id: 4 }] })).toThrow();
  });

  it("L9 Missing files turn the reading red", () => {
    const all = new Map(required.map((path) => [path, "present"]));
    expect(absent(new Map())).toEqual(required);
    expect(absent(all)).toEqual([]);
    for (const path of required) expect(absent(new Map(all).set(path, " "))).toEqual([path]);
  });

  it("L9 Protected SET targets in functions and schema, including upsert and MERGE", () => {
    for (const table of ["jobs", "parts"] as const) {
      const wrong = table === "jobs" ? doors.parts : doors.jobs;
      for (const column of table === "jobs" ? ["status", "waits_on", "status_event_id"] : ["status", "status_event_id"]) {
        for (const target of spellings(table)) {
          for (const sql of [
            `update ${target} set ${column} = null;`,
            `UpDaTe /*a*/ ONLY (${target}) as t SeT -- line\n "${column}" = null;`,
            `with x as (UPDATE only ${target} t SET (id, ${column.toUpperCase()}) = (id, null) returning *) select * from x;`,
            `update ${target} * set id = coalesce(id, null), /* a */ ${column} = null;`,
            `update ${target} set id = case when true then id else null end, ${column} = null;`,
            `insert into ${target} (id) values (null) on conflict (id) do update /*x*/ set "${column}" = null;`,
            `merge into ${target} t using s on true when matched then update\nset ${column} = null;`,
            `perform 'update ${target} set ${column} = null';`,
          ]) {
            for (const path of [other, wrong, schema]) {
              expect(offences(path, plant(sql)), path + " " + sql).toContain(table + "." + column);
            }
            expect(offences(doors[table], plant(sql)), sql).toEqual([]);
          }
        }
      }
    }
  });

  it("L9 All thirteen words stay with their own door", () => {
    expect(new Set(words).size).toBe(13);
    for (const word of words) {
      const [family, status] = word.split(".");
      const own = family === "job" ? doors.jobs : doors.parts;
      const wrong = family === "job" ? doors.parts : doors.jobs;
      for (const value of [
        `'${word}'`, `E'${word}'`, `$q$${word}$q$`, `'${family}.'\n'${status}'`,
        `'${family}' /* a */ || '.' || -- b\n '${status}'`, `E'${family}\\x2e${status}'`,
        `U&'${family}\\002e${status}'`,
      ]) {
        const sql = plant(`PERFORM "os" /* a */ . fn_event\n(${value}, null);`);
        for (const path of [other, wrong, schema]) expect(offences(path, sql), sql).toContain(word);
        expect(offences(own, sql), sql).toEqual([]);
      }
    }
  });

  it("L9 Static SQL, comments, other columns and other schemas", () => {
    for (const name of ["format", "query_to_xml", "ts_stat"]) {
      for (const target of spellings(name).map((s) => s.replace(/\bos\b/gi, "pg_catalog"))) {
        expect(offences(other, plant(`perform ${target} /* c */\n('x');`))).toContain(name + "(");
      }
    }
    expect(offences(other, plant("ExEcUtE /*x*/\n built;"))).toContain("execute");
    expect(offences(other, plant('update U&"os".jobs set status = null;'))).toContain('U&"');
    for (const target of spellings("events")) {
      expect(offences(schema, `insert into ${target} values (1);`)).toContain("insert os.events");
    }
    for (const sql of [
      "/* update os.jobs set status = null; /* 'job.routed' */ still comment */ null;",
      "-- update os.parts set status = null; 'part.ready'\n null;",
      "update os.jobs set priority = 1 where status = 'received';",
      "update os.parts set agent_id = null returning status;",
      "insert into os.jobs (status) values ('received');",
      "insert into os.parts (status) values ('waiting') on conflict (id) do update set agent_id=null;",
      "update other.jobs set status = null;", 'update "OS".parts set status = null;',
      "select status from os.jobs for no key update;", "perform 'job.routed_later';",
    ]) expect(offences(other, plant(sql)), sql).toEqual([]);
  });

  it("L5 A one-byte difference changes the first form", () => {
    const body = "function os.fn_moved() returns pg_catalog.trigger as $g2$ begin return null; end $g2$";
    const source = `-- create ${body};\ncreate or replace ${body} language plpgsql;`;
    expect(firstForms(source)).toEqual([body]);
    expect(firstForms(source.replaceAll("null", "Null"))).not.toEqual([body]);
    expect(firstForms("/* create " + body + " */")).toEqual([]);
  });

  it("L5 The first form in 0016 equals the function file", () => {
    const files = readFiles();
    const inFile = firstForms(files.get(guard) ?? "");
    expect(inFile, guard).toHaveLength(1);
    expect(firstForms(files.get(schema) ?? ""), schema).toEqual(inFile);
  });

  it("L9 Real files present, one door per family and static SQL", () => {
    const files = readFiles();
    const issues = [...files].flatMap(([path, text]) => offences(path, text).map((line) => path + " " + line));
    expect({ missing: absent(files), issues }).toEqual({ missing: [], issues: [] });
  });

  it("L9 The catalogue has exactly the thirteen move words", () => {
    const data = JSON.parse(readFileSync(join(REAL_ROOT, "reference", "event_types.json"), "utf8")) as { slug: string }[];
    expect(data.map((row) => row.slug).sort()).toEqual(words.slice().sort());
  });
});
