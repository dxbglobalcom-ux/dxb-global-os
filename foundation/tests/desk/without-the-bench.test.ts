import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import { doors, inspect, readers, required, review, writer } from "./fixtures/source.ts";

const extra = "functions/another.sql";
const schema = "schema/9999-example.sql";
const lock = "perform 1 from os.jobs j where j.id = target for no key update;";
const ask = "perform os.fn_run_may_act(run);";
const body = (sql: string) => `create or replace function os.sample() returns pg_catalog.void
  language plpgsql security definer as $body$ begin ${sql} end $body$;`;
const insert = (table: string) => "insert into os." + table + " default values;";
const allowed = (file: string) => file === writer ? insert("desk_entries") + insert("desk_inputs")
  : readers.includes(file) ? insert("desk_reads") : "perform os.fn_desk_write();";

function complete() {
  const files = new Map([[required[0], "-- test migration"], [writer, body(lock + allowed(writer))]]);
  for (const file of doors) files.set(file, body(lock + ask + allowed(file)));
  return files;
}

function spellings(name: string) {
  return [
    name, "os." + name, "OS." + name.toUpperCase(), `"os"."${name}"`, `os."${name}"`, `"os".${name}`,
    "os  .  " + name, "os\n.\n" + name, "os/* a */./* b */" + name, "postgres.os." + name,
    "os /* a /* nested */ b */ . " + name, "os -- a\n . -- b\n " + name,
  ];
}

describe("piece 22 — desk without the bench", () => {
  it("L Planted controls detect empty scans, missing files and a missing writer", () => {
    expect(review(new Map()).missing).toEqual(required);
    expect(review(complete())).toEqual({ missing: [], issues: [] });
    for (const file of required) expect(review(complete().set(file, "   ")).missing).toEqual([file]);
    for (const [file, missing] of [
      [writer, "desk_entries"], [writer, "desk_inputs"], ...readers.map(file => [file, "desk_reads"]),
    ]) {
      const files = complete();
      files.set(file, files.get(file)!.replace(insert(missing), "-- absent\n"));
      expect(review(files).issues).toContain(file + ": missing " + missing);
    }
    for (const file of [extra, schema]) {
      expect(review(complete().set(file, body(insert("desk_entries")))).issues).toEqual([file + ": desk_entries"]);
    }
  });

  for (const table of ["desk_entries", "desk_inputs", "desk_reads"]) {
    it(`L Planted writes to ${table} are flagged outside its named writers`, () => {
      const permitted = table === "desk_reads" ? readers : [writer];
      for (const target of spellings(table)) for (const sql of [
        `insert into ${target} default values;`,
        `InSeRt /* row */ InTo -- here\n ${target} as r (job_id) values (null) returning job_id;`,
        `with x as (insert\ninto ${target} select * from a returning *) select * from x;`,
        `insert into ${target}(job_id) values (null) on conflict do nothing;`,
        `insert into ${target} values (null) on conflict (job_id) do update set job_id=null;`,
        `UpDaTe /* before */ ONLY (${target}) as r SeT -- after\n "job_id" = null;`,
        `update ${target} * set job_id=null;`,
        `delete /* comment */ from only ${target};`,
        `MeRgE /* branch */ InTo ${target} r using s on true when matched then do nothing
          when not matched then -- here\n InSeRt (job_id) values (s.id);`,
        `merge into only (${target}) r using s on true when matched then delete;`,
        `merge into ${target} r using s on true when matched then update set job_id=null;`,
        `CoPy /* a */ ${target} ("job_id")\n FrOm stdin;`,
        `copy binary ${target} from stdin;`,
        `truncate table other.t, only ${target} restart identity;`, `truncate ${target};`,
        `perform $s$insert into ${target} select * from a$s$;`,
        `perform 'delete from ${target}';`,
      ]) {
        for (const file of [...doors, writer, extra, schema]) {
          const issues = inspect(file, body(lock + ask + sql));
          expect(issues.includes(table), file + ": " + sql).toBe(!permitted.includes(file));
          expect(issues, file + ": " + sql).not.toContain("missing " + table);
        }
        expect(inspect(schema, sql), sql).toContain(table);
      }
    });
  }

  for (const file of doors) {
    it(`L Planted lock, act check and desk access sequences in ${file} are checked in order`, () => {
      const issues = (prefix: string) => inspect(file, body(prefix + allowed(file)));
      expect(issues(lock)).toContain("missing fn_run_may_act");
      expect(issues("declare e os.desk_entries%rowtype; h os.desk_entries.headline%type; begin " + lock + ask)).toEqual([]);
      for (const jobs of spellings("jobs")) {
        for (const action of spellings("fn_run_may_act")) {
          const check = `select * into permit from ${action} /* ask */ (run);`;
          for (const hold of [
            `perform 1 from ${jobs} where id=j for no key update;`,
            `select id into k from only (${jobs}) AS "J" where id=j FOR /* lock */ NO KEY UPDATE OF "J";`,
            `perform 1 from os.runs r join ${jobs} j on j.id=r.job_id for no key update of j;`,
          ]) {
            expect(issues(hold + check), hold + check).toEqual([]);
            expect(issues(check + hold)).toContain("missing prior job lock");
          }
        }
      }
      for (const wrong of [
        "", "perform 1 from other.jobs for no key update;", "perform 1 from os.jobs for update;",
        "perform 1 from os.jobs for share;", "perform 1 from os.jobs; perform 1 from os.runs for no key update;",
        "perform 1 from os.jobs j join os.runs r on true for no key update of r;",
        "perform 1 from os.jobs where exists(select 1 from os.runs for no key update);",
        "perform 1 from os.runs where exists(select 1 from os.jobs) for no key update;",
        "-- " + lock + "\n", "/* " + lock + " */", "perform '" + lock + "';",
      ]) expect(issues(wrong + ask), wrong).toContain("missing prior job lock");
      for (const target of ["desk_entries", "desk_inputs", "desk_reads"].flatMap(spellings)) {
        const premature = `perform 1 from ${target};`;
        expect(issues(lock + premature + ask)).toContain("desk before fn_run_may_act");
        expect(issues(premature + lock + ask)).toContain("desk before fn_run_may_act");
      }
      expect(issues(lock + "perform os.fn_desk_write();" + ask)).toContain("desk before fn_run_may_act");
      expect(issues(lock + "-- " + ask + "\n")).toContain("missing fn_run_may_act");
      expect(issues(lock + "perform '" + ask + "';")).toContain("missing fn_run_may_act");
      expect(issues(lock + "perform other.fn_run_may_act(run);")).toContain("missing fn_run_may_act");
    });
  }

  it("L A planted private writer is flagged for using the desk before the job lock", () => {
    expect(inspect(writer, body(allowed(writer) + lock))).toContain("missing prior job lock");
    expect(inspect(writer, body(lock + allowed(writer)))).toEqual([]);
  });

  it("L Planted reads, COPY TO, nested comments and other schemas pass the write scan", () => {
    for (const sql of [
      "select * from os.desk_entries for no key update;", "copy os.desk_reads to stdout;",
      "/* delete from os.desk_reads /* update os.desk_inputs */ insert into os.desk_entries */ null;",
      "-- truncate os.desk_entries\n null;", 'update "OS".desk_entries set job_id = null;',
      'insert into os."Desk_inputs" default values;', "delete from other.desk_reads;",
      "grant execute on function os.sample() to os_engine;",
    ]) expect(inspect(extra, body(sql)), sql).toEqual([]);
  });

  it("L Planted unresolved dynamic statements and Unicode-escaped names fail the reading", () => {
    expect(inspect(extra, body('update U&"os".desk_entries set job_id=null;'))).toContain('U&"');
    expect(inspect(extra, body("ExEcUtE /* split */ built;"))).toContain("execute");
    for (const name of ["format", "query_to_xml", "ts_stat"]) {
      for (const target of spellings(name).map(s => s.replace(/\bos\b/gi, "pg_catalog"))) {
        expect(inspect(extra, body(`perform ${target} /* c */\n('x');`))).toContain(name + "(");
      }
    }
  });

  it("L Real files have all and only the permitted direct writers and ordered job locks", () => {
    const files = new Map<string, string>();
    for (const dir of ["functions", "schema"]) {
      for (const name of readdirSync(join(REAL_ROOT, dir)).sort()) {
        if (name.endsWith(".sql")) files.set(dir + "/" + name, readFileSync(join(REAL_ROOT, dir, name), "utf8"));
      }
    }
    expect(review(files)).toEqual({ missing: [], issues: [] });
  });
});
