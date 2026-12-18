import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseError } from "pg";
import { describe, expect, it } from "vitest";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import { exactLooks, type RecordOfWork } from "./fixtures/evidence.ts";
import { ask, checkDenial, checkMove, move } from "./fixtures/moves.ts";
import { argumentsOf, doors, firstForms, guard, lawArguments, offences, required, schema, words } from "./fixtures/source.ts";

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
  it("L6 L7 Refusals hide stored words while allowing the rule and caller's words", () => {
    const refusal = (message: string, code = "OS001") => {
      const error = new DatabaseError(message, 0, "error");
      error.code = code;
      return error;
    };
    const judge = (message: string, to = "delivered", on: string | null = null) =>
      checkDenial(refusal("os.job_transition: " + message), "job", ask("job", "j", to, "a", on), "job.no_such_move");
    judge("job.no_such_move");
    judge("job.no_such_move: requested waiting on choice", "waiting", "choice");
    expect(() => judge("job.no_such_move_extra")).toThrow();
    expect(() => judge("job.no_such_move: from WAITING")).toThrow();
    expect(() => judge("job.no_such_move: 'choice'", "waiting", "need")).toThrow();

    const malformed = (text: string) => checkDenial(refusal("os.job_transition: " + text, "22023"),
      "job", ask("job", "j", "working", null), "22023");
    malformed("actor required");
    expect(() => malformed("actor required for choice")).toThrow();

    const part = (text: string) => checkDenial(refusal("os.part_transition: part.dependency_not_done" + text),
      "part", ask("part", "p", "ready", "a"), "part.dependency_not_done");
    part(": requested ready");
    expect(() => part(": from done")).toThrow();
    expect(() => part(": failed")).toThrow();
    expect(() => part(": approval")).toThrow();

    const unrouted = (text: string) => checkDenial(refusal("os.part_transition: part.job_not_routed" + text),
      "part", ask("part", "p", "working", "a", null, "r"), "part.job_not_routed");
    unrouted(": requested working");
    expect(() => unrouted(": job received")).toThrow();
    expect(() => unrouted(": route before leaving READY")).toThrow();
  });

  it("L6 L7 Event comparison rejects planted changes to a cascade", () => {
    const before: RecordOfWork = {
      jobs: [{ id: "j", company_id: "c", client_id: null }],
      parts: [
        { id: "a", job_id: "j", status: "working", status_event_id: 1, attempts: 0, cap: 3 },
        { id: "b", job_id: "j", status: "waiting", status_event_id: null, attempts: 0, cap: 3 },
      ],
      runs: [{ id: "r", part_id: "a", ended_at: "now", outcome: "failed" }],
      edges: [{ part_id: "b", needs_id: "a" }], events: [], alerts: [], looks: [],
    };
    const message = (id: string) => ({
      id, topic: "os:job:j", event: "look", payload: { id }, extension: "broadcast", private: true,
      inserted_at: "now", updated_at: "now", binary_payload: null,
    });
    const shared = { job_id: "j", run_id: "r", company_id: "c", client_id: null, own: true, actor_id: "p", happened_at: "now", look_failed: null };
    const after = {
      ...before,
      parts: [
        { id: "a", job_id: "j", status: "failed", status_event_id: 2, attempts: 0, cap: 3 },
        { id: "b", job_id: "j", status: "blocked", status_event_id: 4, attempts: 0, cap: 3 },
      ],
      looks: [message("00000000-0020-4000-8000-000000000001"), message("00000000-0020-4000-8000-000000000002")],
      events: [
        { ...shared, id: 2, part_id: "a", type: "part.failed", payload: { from: "working" } },
        { ...shared, id: 4, part_id: "b", type: "part.blocked", payload: { from: "waiting", after: "a" } },
      ],
    };
    const judge = (record: RecordOfWork) => checkMove(before, record, "p", 2, "part",
      move("a", "working", "failed"), [move("b", "waiting", "blocked")], "r");
    judge(after);
    const timedOut = {
      ...after, looks: after.looks.slice(1),
      events: [{ ...after.events[0], look_failed: "55P03" }, after.events[1]],
    };
    judge(timedOut);
    // The writer's unlocked road cannot discount the missing send.
    exactLooks(before, after, "os:job:j", 2);
    expect(() => exactLooks(before, timedOut, "os:job:j", 2)).toThrow();
    expect(() => judge({ ...timedOut, looks: after.looks })).toThrow();
    expect(() => judge({ ...after, looks: timedOut.looks })).toThrow();
    expect(() => judge({ ...after, events: [{ ...after.events[0], look_failed: "42501" }, after.events[1]] })).toThrow();
    for (const change of [
      { run_id: null }, { run_id: "other" }, { actor_id: "other" }, { type: "part.ready" }, { payload: { from: "working", after: "a" } },
      { payload: { from: "waiting" } }, { payload: { from: "waiting", after: "b" } }, { part_id: "a" },
    ]) {
      expect(() => judge({ ...after, events: [after.events[0], { ...after.events[1], ...change }] })).toThrow();
    }
    expect(() => judge({ ...after, events: after.events.slice(0, 1) })).toThrow();
    expect(() => judge({ ...after, events: after.events.slice().reverse() })).toThrow();
    expect(() => judge({ ...after, looks: after.looks.map((m) => ({ ...m, topic: "os:company:c" })) })).toThrow();
    expect(() => judge({ ...after, alerts: [{ id: "alert", event_id: 4 }] })).toThrow();
  });

  it("L6 A wait on need with no missing tools still names the count and raises an alert", () => {
    const row = { id: "j", company_id: "c", client_id: null, status: "routed", status_event_id: 1, waits_on: null };
    const before = { jobs: [row], parts: [], runs: [], edges: [], events: [], alerts: [], looks: [] };
    const event = {
      id: 2, type: "job.waiting", actor_id: "p", happened_at: "now", company_id: "c", client_id: null, own: true,
      job_id: "j", part_id: null, run_id: null, look_failed: "55P03",
      payload: { from: "routed", on: "need", lacking: 0, seat_role: null, tool: null },
    };
    const after = { ...before, jobs: [{ ...row, status: "waiting", status_event_id: 2, waits_on: "need" }],
      events: [event], alerts: [{ id: "a", event_id: 2 }] };
    const judge = (record: RecordOfWork) => checkMove(before, record, "p", 2, "job", move("j", "routed", "waiting", "need"));
    judge(after);
    expect(() => judge({ ...after, alerts: [] })).toThrow();
    expect(() => judge({ ...after, events: [{ ...event, payload: { from: "routed", on: "need" } }] })).toThrow();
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
      for (const column of table === "jobs" ? ["status", "waits_on", "status_event_id"] : ["status", "status_event_id", "request_id"]) {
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
        const sql = plant(`PERFORM "os" /* a */ . fn_event\n(${value}, actor, null, null, j, null, r, payload, false);`);
        for (const path of [other, wrong, schema]) expect(offences(path, sql), sql).toContain(word);
        expect(offences(own, sql), sql).toEqual([]);
      }
    }
  });

  it("L9 Only its own door may build a word from a family literal", () => {
    for (const [family, own, wrong] of [["job", doors.jobs, doors.parts], ["part", doors.parts, doors.jobs]]) {
      for (const value of [
        `'${family}.'`, `'' || '${family}.'`, `'${family.toUpperCase()}.'`, `$q$${family}.$q$`,
        `E'${family}\\x2e'`, `U&'${family}\\002e'`, `'${family}' /* dot */ || '.'`, `'${family}'\n'.'`,
        `'${family}.' || 'suffix'`,
      ]) {
        const sql = plant(`PERFORM os.fn_event(${value} || v, actor, null, null, j, null, r, payload, false);`);
        for (const path of [other, wrong, schema]) expect(offences(path, sql), sql).toContain(family + ".");
        expect(offences(own, sql), sql).toEqual([]);
      }
    }
    for (const path of [other, doors.jobs, doors.parts, schema]) {
      expect(offences(path, plant("PERFORM os.fn_look('os:job:' || v);"))).toEqual([]);
      expect(offences(path, plant("RAISE EXCEPTION 'the part names no job.';"))).toEqual([]);
    }
  });

  it("L9 Outside the doors every fn_event call starts with one plain literal", () => {
    const issue = "fn_event requires a plain literal";
    for (const name of spellings("fn_event")) {
      const call = (arg: string) => plant(`perform ${name} /* call */ (/* word */ ${arg} /* end */, actor, null, null, j, null, r, payload, false);`);
      for (const arg of [
        "'jo' || suffix", "concat('jo', suffix)", "chr(106) || suffix", "format('%s', v)",
        "U&'job!002erouted' UESCAPE '!'", "v", "(select v)", "'other'\n'word'", "'other'::text",
        "E'other.word'", "$word$other.word$word$",
      ]) {
        for (const path of [other, schema]) expect(offences(path, call(arg)), name + " " + arg).toContain(issue);
      }
      for (const path of [other, schema]) expect(offences(path, call("'other.word'"))).toEqual([]);
      for (const door of Object.values(doors)) expect(offences(door, call("v"))).toEqual([]);
    }
  });

  it("L9 Writer signatures are not calls, including the writer's own definition", () => {
    for (const [name, args] of Object.entries(lawArguments)) {
      const definition = (params: string) => `create or replace function os.${name}(${params}) returns pg_catalog.int8`;
      expect(argumentsOf(name, definition(args))).toBe(args);
      expect(argumentsOf(name, definition(args.replace(", run uuid", "")))).not.toBe(args);
      const call = (params: string) => plant(`perform os.${name}(${params});`);
      const values = args.split(", ").map((arg) => arg.split(" ")[0] === "type" ? "'other.word'" : arg.split(" ")[0]);
      expect(offences(other, call(values.join(", ")))).toEqual([]);
      expect(offences(other, call(values.filter((v) => v !== "run").join(", ")))).toContain(
        name + " requires " + values.length + " arguments");
    }
    const signature = '"os" /* schema */ . "fn_event"(pg_catalog.text, uuid, uuid, uuid, uuid, uuid, uuid, jsonb, bool)';
    for (const sql of [
      `create or replace function ${signature} returns void as $$ begin return; end $$ language plpgsql;`,
      `revoke all on function ${signature} from public;`,
      `comment on function ${signature} is 'the writer';`,
      `drop function if exists ${signature};`, `drop function ${signature};`,
      "select other.fn_event(v); -- os.fn_event(v, actor, null, null, j, null, r, payload, false)",
    ]) expect(offences(other, sql), sql).toEqual([]);
    const body = "begin perform os.fn_event(v, actor, null, null, j, null, r, payload, false); end";
    for (const quoted of [`$$${body}$$`, `'${body}'`]) {
      const sql = `create function ${signature} returns void as ${quoted} language plpgsql;`;
      expect(offences("functions/fn_event.sql", sql)).toContain("fn_event requires a plain literal");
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
      "insert into os.parts (status, attempts, cap) values ('waiting', 0, 3) on conflict (id) do update set agent_id=null;",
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

  it("L5 Both the 0016 and 0023 guards equal their own function files", () => {
    const files = readFiles();
    const inFile = firstForms(files.get(guard) ?? "");
    expect(inFile, guard).toHaveLength(1);
    const latest = "schema/0023-the-outward-path.sql";
    expect(firstForms(files.get(latest) ?? ""), latest).toEqual(inFile);
    const original = firstForms(readFileSync(new URL("../tells/fixtures/at-file-22/fn_moved.sql", import.meta.url), "utf8"));
    expect(original).toHaveLength(1);
    expect(firstForms(files.get(schema) ?? ""), schema).toEqual(original);
  });

  it("L9 Real files present, one door per family and static SQL", () => {
    const files = readFiles();
    const issues = [...files].flatMap(([path, text]) => offences(path, text).map((line) => path + " " + line));
    const signatures = Object.fromEntries(Object.keys(lawArguments).map((name) =>
      [name, argumentsOf(name, files.get("functions/" + name + ".sql") ?? "")]));
    expect({ missing: absent(files), issues, signatures }).toEqual({ missing: [], issues: [], signatures: lawArguments });
  });

  it("L9 The catalogue has exactly the thirteen move words, three memory words, two opening words, four screening words, seven artifact words and five outward words", () => {
    const data = JSON.parse(readFileSync(join(REAL_ROOT, "reference", "event_types.json"), "utf8")) as { slug: string }[];
    expect(data.map((row) => row.slug).sort()).toEqual([...words, "job.opened", "part.opened", "memory.accepted", "memory.proposed", "memory.refused",
      "ruling.written", "screen.answered", "screen.asked", "screen.refused",
      "approval.answered", "approval.asked", "artifact.added", "artifact.checked", "choice.answered", "choice.asked", "verdict.given",
      "action.requested", "action.voided", "delivery.unreadable", "outbox.queued", "release.answered"].sort());
  });
});
