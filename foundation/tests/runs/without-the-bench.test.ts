import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import { inspect, migration, required, review } from "./fixtures/source.ts";
import { checkExplanation } from "./fixtures/explanation.ts";

const other = "functions/another.sql";
const claim = "functions/run_claim.sql";
const end = "functions/fn_run_over.sql";
const job = "functions/job_transition.sql";
const part = "functions/part_transition.sql";
const example = "schema/9999-example.sql";
const body = (sql: string) => `create or replace function os.another() returns pg_catalog.void
    language plpgsql as $test$ begin ${sql} end $test$;`;

function spellings(name: string) {
  return [
    name, "os." + name, "OS." + name.toUpperCase(), `"os"."${name}"`, `os."${name}"`, `"os".${name}`,
    "os  .  " + name, "os\n.\n" + name, "os/* a */./* b */" + name,
    "os /* a /* nested */ b */ . " + name, "os -- a\n . -- b\n " + name, "postgres.os." + name,
  ];
}

// The same statement must be found in the permitted file and condemned
// elsewhere. The exact offence matters even where a second one is possible.
function control(field: string, sql: string, permitted: string[], forbidden: string[]) {
  const planted = body(sql);
  for (const file of permitted) {
    const result = inspect(file, planted);
    expect(result.found, sql).toContain(field);
    expect(result.offences, sql).toEqual([]);
  }
  for (const file of [other, ...forbidden, migration, example]) {
    expect(inspect(file, planted).offences, file + " " + sql).toContain(field);
  }
  expect(inspect(example, sql).offences, sql).toContain(field);
}

describe("piece 21 — runs without the bench", () => {
  it("E Refusal explanations exclude unsupplied outcomes even beside a rule naming one", () => {
    for (const prefix of ["os.run_renew: run.job_ended:", "os.run_end:"]) {
      checkExplanation(prefix + " no further action", prefix, []);
      for (const word of ["broken", "lost", "outage", "withdrawn", "job_ended", "paused", "answered", "refused"]) {
        const message = prefix + " result (" + word.toUpperCase() + ")";
        expect(() => checkExplanation(message, prefix, ["done"])).toThrow();
        checkExplanation(message, prefix, [word]);
      }
    }
  });

  it("L Empty scans, missing files and absent writes fail the reading", () => {
    expect(review(new Map()).missing).toEqual(required);
    const files = new Map(required.map((path) => [path, "-- present"]));
    for (const path of required) {
      expect(review(new Map(files).set(path, "  ")).missing).toEqual([path]);
    }
    expect(review(files).issues.sort()).toEqual([
      claim + " missing runs.insert", end + " missing runs.ended_at", end + " missing runs.outcome",
      end + " missing parts.attempts", part + " missing parts.attempts",
      part + " missing parts.status", part + " missing parts.status_event_id",
      job + " missing jobs.status", job + " missing jobs.status_event_id", job + " missing jobs.waits_on",
    ].sort());
  });

  it("L A complete reading still fails on one extra writer in either directory", () => {
    const files = new Map(required.map((path) => [path, "-- present"]));
    files.set(claim, body("insert into os.runs default values;"));
    files.set(end, body("update os.runs set ended_at=null, outcome=null; update os.parts set attempts=1;"));
    files.set(job, body("update os.jobs set status=null, waits_on=null, status_event_id=null;"));
    files.set(part, body("update os.parts set status=null, status_event_id=null, attempts=0;"));
    expect(review(files)).toEqual({ missing: [], issues: [] });
    for (const extra of [example, other]) {
      const wrong = new Map(files).set(extra, body("update os.runs set ended_at=null;"));
      expect(review(wrong).issues).toEqual([extra + " writes or uses runs.ended_at"]);
    }
  });

  it("L Only run_claim opens a run by INSERT, MERGE or COPY FROM", () => {
    for (const target of spellings("runs")) {
      for (const sql of [
        `insert into ${target} default values;`,
        `InSeRt /* open */ InTo -- here\n ${target} as r (id) values (null) returning id;`,
        `with x as (insert\ninto ${target} select * from a returning *) select * from x;`,
        `insert into ${target}(id) values (null) on conflict (id) do nothing;`,
        `MeRgE /* branch */ InTo ${target} r using s on true when matched then do nothing
          when not matched then -- here\n InSeRt (id) values (s.id);`,
        `CoPy /* a */ ${target} ("id")\n FrOm stdin;`,
        `copy binary ${target} from stdin;`,
        `perform $s$insert into ${target} select * from a$s$;`,
      ]) control("runs.insert", sql, [claim], [end]);
    }
  });

  const assignments: [string, string, string[], string[]][] = [
    ["runs", "ended_at", [end], [claim, "functions/run_end.sql", "functions/engine_sweep.sql"]],
    ["runs", "outcome", [end], [claim, "functions/run_renew.sql"]],
    ["parts", "attempts", [end, part], [claim, job]],
    ["parts", "status", [part], [end, job]],
    ["parts", "status_event_id", [part], [end, job]],
    ["jobs", "status", [job], [claim, part]],
    ["jobs", "status_event_id", [job], [claim, part]],
    ["jobs", "waits_on", [job], [claim, part]],
  ];
  for (const [table, column, permitted, forbidden] of assignments) {
    it(`L Writers of ${table}.${column} in UPDATE, upsert and MERGE`, () => {
      const field = table + "." + column;
      for (const target of spellings(table)) {
        for (const sql of [
          `update ${target} set ${column} = null;`,
          `UpDaTe /* before */ ONLY (${target}) as r SeT -- after\n "${column}" = null;`,
          `with x as (update only ${target} r set (id, ${column.toUpperCase()}) = (id, null) returning *) select * from x;`,
          `update ${target} * set id = coalesce(id, null), /* next */ ${column} = null;`,
          `update ${target} set id = case when id is distinct from null then id end, ${column} = null;`,
          `merge into ${target} t using s on true when matched and false then update set id = null
             when matched then update\n set "${column}" = null;`,
          `perform 'update ${target} set ${column} = null';`,
        ]) control(field, sql, permitted, forbidden);

        const upsert = `insert into ${target} (id) values (null) on conflict (id) do UpDaTe /*x*/ SeT "${column}" = null;`;
        if (table !== "runs") control(field, upsert, permitted, forbidden);
        else {
          // A run upsert writes on two roads. No single file owns both.
          expect(inspect(claim, body(upsert)).offences, upsert).toEqual([field]);
          expect(inspect(end, body(upsert)).offences, upsert).toEqual(["runs.insert"]);
          expect(inspect(example, upsert).offences, upsert).toEqual(["runs.insert", field]);
        }
      }
    });
  }

  it("L Reads, comments, other columns, other schemas and 0017 initialization are distinct", () => {
    for (const sql of [
      "/* insert into os.runs /* nested */ update os.jobs set status = null */ null;",
      "-- update os.parts set attempts = 0\n null;",
      "select ended_at, outcome from os.runs for no key update;",
      "update os.runs set renewed_at = now() where ended_at is null returning outcome;",
      "update os.parts set cap = coalesce(attempts, 1) from os.jobs where status = 'ready';",
      "update os.jobs set priority = case when status = 'waiting' then 5 end returning waits_on;",
      "insert into os.parts (attempts, status) values (0, 'waiting') on conflict (id) do update set cap = 3;",
      "merge into os.runs r using s on true when matched then update set renewed_look = s.n;",
      "update other.jobs set status = null;", 'update "OS".parts set attempts = 1;',
      'insert into os."Runs" default values;', "copy os.runs to stdout;",
    ]) expect(inspect(other, body(sql)).offences, sql).toEqual([]);

    const backfill = "update os.parts set attempts = 0, cap = 3;";
    expect(inspect(migration, backfill).offences).toEqual([]);
    expect(inspect(migration, body(backfill)).offences).toEqual(["parts.attempts"]);
    expect(inspect(example, backfill).offences).toEqual(["parts.attempts"]);
    expect(inspect(migration, "update os.parts set status = null;").offences).toEqual(["parts.status"]);
  });

  it("L Rejects EXECUTE, format, query_to_xml, ts_stat and Unicode-escaped names in functions", () => {
    expect(inspect(other, body('update U&"os".parts set attempts = 0;')).offences).toContain('U&"');
    expect(inspect(other, body("ExEcUtE /* split */\n built;")).offences).toContain("execute");
    expect(inspect(other, "grant execute on function os.another() to os_engine;").offences).toEqual([]);
    for (const name of ["format", "query_to_xml", "ts_stat"]) {
      for (const target of spellings(name).map((s) => s.replace(/\bos\b/gi, "pg_catalog"))) {
        expect(inspect(other, body(`perform ${target} /* c */\n('x');`)).offences).toContain(name + "(");
      }
    }
  });

  it("L Real schema and function files have all and only the permitted direct writers", () => {
    const files = new Map<string, string>();
    for (const dir of ["functions", "schema"]) {
      for (const name of readdirSync(join(REAL_ROOT, dir)).sort()) {
        if (name.endsWith(".sql")) files.set(dir + "/" + name, readFileSync(join(REAL_ROOT, dir, name), "utf8"));
      }
    }
    expect(review(files)).toEqual({ missing: [], issues: [] });
  });
});
