import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { card, claim, inspect as inspectBirth, open, required as prior } from "../birth/fixtures/files.ts";
import {
  ask, body, boundary, complete, eligible, candidates, examples, extra, giver, insert, job,
  joinRows, last, lock, net, schema, spellings,
} from "../birth/fixtures/files-controls.ts";
import {
  decide, guard, inspect, migration, order, read, report, required, review, screen, write, writers,
} from "./fixtures/chain-files.ts";

const signed = "function os.fn_ruling_signed() returns trigger language plpgsql as $g$ begin return new; end $g$;";
const actor = "select case when os.fn_is_ceo() then os.fn_actor() end into who;";
const question = "select s.id,s.job_id into r from os.screenings s where s.id=screening for no key update;";
const principal = "perform 1 from os.principals p where p.id=who for no key update;";
const share = "perform 1 from os.principals p where p.id=who for key share;";
const again = "select os.fn_is_ceo() and os.fn_actor()=who into permitted;";
const force = "select * from os.fn_rulings_in_force();";
const look = "perform * from os.ruling_terms;";
const hit = insert("screenings") + insert("screening_rulings");
const step = "perform * from os.fn_screen(words,true);";
const reach = "perform 1 from os.fn_rulings_in_force() f where f.reach in ('all','own');";
const samples = new Map([
  [write, actor + net("covers") + net("phrases[i]") + principal + again + insert("rulings") + insert("ruling_terms")],
  [decide, actor + net("words") + question + lock + share + again + insert("screening_answers")],
  [open, reach + examples.get(open)!], [order, lock + ask + "select * from os.fn_order_texts(j);"],
  [read, lock + ask + force + step],
  [report, lock + ask + net("about") + force + step + hit], [screen, force + look],
]);

function planted() {
  const files = complete();
  for (const f of required) files.set(f, "-- present");
  for (const [file, text] of samples) files.set(file, body(text));
  files.set(guard, "create or replace " + signed);
  files.set(migration, "set local role os_owner; create " + signed);
  return files;
}

describe("piece 25 — the files", () => {
  it("L Empty scans and missing files fail, the whole planted set passes", () => {
    expect(review(new Map()).missing).toEqual([...prior, ...required]);
    expect(review(planted())).toEqual({ missing: [], issues: [] });
    for (const file of [...prior, ...required]) expect(review(planted().set(file, " ")).missing).toEqual([file]);
  });

  it("L The signing guard has one identical first form through the closing tag", () => {
    for (const file of [migration, guard]) {
      const original = planted().get(file)!;
      for (const wrong of [original + original, "-- " + original, original.replace("return", " return"),
        original.replaceAll("$g$", "$t$"), original.replace("function", "procedure")]) {
        expect(review(planted().set(file, wrong)).issues).toContain("fn_ruling_signed first form");
      }
      expect(review(planted().set(file, "/* outer /* nested */ */" + original + "-- end")).issues).toEqual([]);
    }
  });

  it("L A ruling, term, screening, link or answer has only its named writers", () => {
    for (const [name, doors] of writers) {
      for (const door of doors) for (const fake of ["-- " + insert(name) + "\n", "perform '" + insert(name) + "';"]) {
        expect(inspect(door, body(samples.get(door)!.replace(insert(name), fake)))).toContain("missing " + name);
      }
      for (const t of spellings(name)) {
        const row = "InSeRt /* row */ INTO " + t + " as tgt (id) values (x)";
        const merge = (r: string) => "merge into " + r + " d using s on true when not matched then insert values (1);";
        const adds = [row + " on conflict do nothing;", "insert into " + t + " select * from src;",
          "with x as (" + row + " returning *) select * from x;", ...[t, "only " + t, "only (" + t + ")", t + " *"].map(merge),
          "copy " + t + " (id) from stdin;", "copy binary " + t + " from stdin;"];
        for (const sql of adds) for (const door of doors) {
          expect(inspect(door, body(samples.get(door)!.replace(insert(name), sql))), sql).toEqual([]);
        }
        const changes = ["update only " + t + " set a=1;", "delete from only (" + t + ");",
          "truncate table other.rows, " + t + ";", "truncate " + t + ";",
          "merge into " + t + " d using s on true when matched then update set a=1;"];
        for (const sql of [...adds, ...changes]) {
          for (const f of [extra, guard, read, schema, migration, ...[open, write, decide, report, order].filter(d => !doors.includes(d))]) {
            for (const text of [sql, body(sql), body("perform $s$" + sql + "$s$;"), body("perform '" + sql + "';")]) {
              expect(inspect(f, text), f + " " + sql).toContain("writer " + name);
            }
          }
        }
        for (const sql of ["perform * from " + t + " for no key update;", "copy " + t + " to stdout;",
          "select f.x,f.y into r from " + t + " f;", "declare r " + t + "%rowtype;", "declare r " + t + ";",
          "select f.id into r from " + t + " f where f.id=x for no key update of f;",
          "copy (select * from " + t + ") to stdout;", "insert into other.rows select * from " + t + ";"]) {
          expect(inspect(extra, body(sql))).not.toContain("writer " + name);
        }
      }
    }
  }, 30_000);

  it("L Comments and privileges do not read terms, adjacent queries still do", () => {
    const comment = "comment on function os.zevro() is 'select * from os.ruling_terms; insert into os.rulings';";
    const grants = "grant select on table os.ruling_terms to os_owner; revoke all on os.ruling_terms from public;";
    const query = "select * from os.ruling_terms;";
    for (const [file, metadata] of [[extra, comment], [migration, grants + comment]]) {
      expect(inspect(file, metadata)).toEqual([]);
      expect(inspect(file, metadata + query)).toContain("term reader");
      expect(inspect(file, query + metadata)).toContain("term reader");
      expect(inspect(file, metadata + body("perform $s$" + query + "$s$;"))).toContain("term reader");
      expect(inspect(file, metadata + insert("rulings"))).toContain("writer rulings");
    }
  });

  it("L Only the step, writer and guard read terms, and no file supplies initial rows", () => {
    for (const t of spellings("ruling_terms")) {
      for (const sql of ["perform * from " + t + ";", "select f.x,f.y into r from " + t + " f;",
        "declare r " + t + "%rowtype;", "declare r " + t + ";", "table " + t + ";",
        "perform $s$select 1 from " + t + "$s$;", "copy " + t + " to stdout;"]) {
        for (const file of [open, order, read, report, decide, extra]) expect(inspect(file, body(sql))).toContain("term reader");
        for (const file of [screen, write, guard]) expect(inspect(file, body(sql))).not.toContain("term reader");
      }
      expect(inspect(schema, "create view x as select * from " + t)).toContain("term reader");
    }
    for (const target of spellings("ruling_write")) {
      expect(inspect(schema, "select " + target + "();")).toContain("ruling call");
    }
    for (const table of ["rulings", "ruling_terms"]) {
      expect(inspect("reference/" + table + ".json", "[{}]")).toEqual(["seed"]);
      for (const t of spellings(table)) {
        const seed = "insert into " + t + " default values;";
        const functionOnly = body(samples.get(write)!);
        for (const sql of [seed + functionOnly, functionOnly + seed]) expect(inspect(write, sql)).toContain("seed");
      }
    }
    for (const row of [{ phrase: "zorblat", match: "word" }, { key: "q", withdraws: false, reach: "all" }]) {
      expect(inspect("reference/other.json", JSON.stringify([row]))).toEqual(["seed"]);
    }
    for (const safe of ['insert into "OS".rulings default values;', 'insert into os."Rulings" default values;',
      "/* insert into os.rulings /* nested */ */ null;", "insert into other.ruling_terms default values;"]) {
      expect(inspect(extra, body(safe))).toEqual([]);
    }
  });

  it("L Kept words, principal, job and question locks, the in-force reading and the marks", () => {
    for (const f of [write, decide]) {
      expect(inspect(f, body(samples.get(f)!.replace(actor, "perform os.fn_is_ceo();perform os.fn_actor();"))))
        .toContain("actor");
    }
    for (const expr of [
      "perform os.fn_looks_secret($7[i]);",
      "perform os.fn_looks_secret(t.p) from unnest(ruling_write.phrases) as t(p);",
      "foreach p in array phrases loop perform os.fn_looks_secret(p); end loop;",
      "p := phrases[i]; perform os.fn_looks_secret(p);",
    ]) expect(inspect(write, body(samples.get(write)!.replace(net("phrases[i]"), expr)))).toEqual([]);
    for (const [file, field, arg] of [[write, "covers", "covers"], [write, "phrases", "phrases[i]"],
      [report, "about", "about"], [decide, "words", "words"]]) {
      const sample = samples.get(file)!;
      for (const fn of spellings("fn_looks_secret")) {
        const call = (arg: string) => sample.replace(net(arg.split(".").at(-1)!), "perform " + fn + "(" + arg + ");");
        expect(inspect(file, body(call(arg)))).toEqual([]);
        expect(inspect(file, body(call("p." + arg)))).toContain("net " + field);
      }
      expect(inspect(file, body(sample.replace(net(arg), "-- " + net(arg) + "\n")))).toContain("net " + field);
    }
    for (const [f, removed, issue] of [
      [write, actor, "actor"], [decide, actor, "actor"], [write, principal, "principal lock"],
      [read, ask, "job lock"], [report, lock, "job lock"], [decide, question, "question lock"],
      [order, lock, "job lock"], [report, step, "marks"], [read, step, "marks"],
      [screen, force, "in force"], [screen, look, "terms"],
    ]) expect(inspect(f, body(samples.get(f)!.replace(removed, "")))).toContain(issue);
    expect(inspect(write, body(samples.get(write)!.replace(net("phrases[i]"), net("$6[i]"))))).toContain("net phrases");
    for (const f of [read, report, order]) {
      const example = samples.get(f)!;
      expect(inspect(f, body(example.replace(lock + ask, ask + lock)))).toContain("job lock");
      for (const mode of ["update", "no key update", "share", "key share"]) {
        const wait = lock.replace("jobs", "engines").replace("no key update", mode);
        expect(inspect(f, body(wait + example))).toContain("engine lock");
      }
      expect(inspect(f, body(example.replace(lock, lock.replace("jobs j", "jobs j join os.parts p on true")
        .replace("update", "update of p"))))).toContain("job lock");
    }
    expect(inspect(decide, body(samples.get(decide)!.replace(question + lock, lock + question)))).toContain("question lock");
    for (const type of ["os.screenings", "os.screenings%rowtype", "record"]) {
      for (const q of [question, question.replace("s.id,s.job_id", "s.*")]) {
        const diagnostic = "raise exception using message=pg_catalog.format('bad %s','shape');";
        const example = body(samples.get(decide)!.replace(question, q) + diagnostic, "r " + type + ";");
        expect(review(planted().set(decide, example)).issues).toEqual([]);
      }
    }
    for (const sql of ["execute built;", "perform query_to_xml('x');", "perform ts_stat('x');",
      'insert into U&"os".rulings default values;']) {
      expect(review(planted().set(extra, body(sql))).issues).toContain(extra + ": unresolved");
    }
  });

  it("L A ruling must reach the order before the first insert at birth", () => {
    const base = examples.get(open)!;
    for (const fn of spellings("fn_rulings_in_force")) {
      const probe = reach.replace("os.fn_rulings_in_force", fn);
      expect(inspect(open, body(probe + base))).toEqual([]);
      for (const wrong of [base, base + probe, "/* " + probe + " */" + base, force + base,
        insert("principals") + probe + base, "perform $x$" + probe + "$x$;" + base]) {
        expect(inspect(open, body(wrong))).toContain("reach before insert");
      }
    }
    const loop = "for r in select * from os.fn_rulings_in_force() loop if r.reach='own' then exit; end if; end loop;";
    expect(inspect(open, body(loop + base))).toEqual([]);
    expect(inspect(open, body("select f.reaches into ok from os.fn_screen(array[''],own) f;" + base))).toEqual([]);
    expect(inspect(open, body(step + base))).toContain("reach before insert");
  });

  it("L No chain file names a removed door, column, check or index", () => {
    for (const name of ["fn_order_screened", "fn_screen_keep"]) {
      expect(inspect("functions/" + name + ".sql", "-- present")).toContain("removed");
      expect(review(planted().set("functions/" + name + ".sql", "")).issues).toContain("functions/" + name + ".sql: removed");
      for (const fn of spellings(name)) {
        expect(inspect(extra, body("perform " + fn + "(x);"))).toContain("removed");
      }
      expect(inspect(migration, "-- " + name)).toContain("removed");
    }
    for (const t of spellings("ruling_terms")) {
      expect(inspect(write, body('select r."effect" from ' + t + " r;"))).toContain("removed");
    }
    for (const name of ["ruling_terms_effect_check", "screenings_message_idx", "screenings_one_brief_idx",
      "screenings_follows_fkey", "screenings_kind_key", "screenings_what_check", "screenings_shape_check",
      "screenings_company_fkey", "screenings_client_fkey", "screenings_job_fkey", "screenings_job_own_fkey",
      "screenings_job_client_fkey", "screenings_source_fkey",
      "screening_rulings_term_check"]) {
      expect(inspect(migration, "alter table os.screenings drop constraint " + name)).toContain("removed");
    }
  });

  it("L The principal follows the job by key share and both doors read his right anew after waiting", () => {
    const sample = samples.get(decide)!;
    const without = sample.replace(share, "");
    for (const wrong of [without, without.replace(question, share + question), without.replace(lock, share + lock),
      sample.replace(share, principal)]) expect(inspect(decide, body(wrong))).toContain("principal lock");
    for (const table of spellings("principals")) {
      for (const [file, hold, mode] of [[write, principal, "no key update"], [decide, share, "key share"]]) {
        const byId = "select p.id into seen from " + table + " as p where p.id=who for " + mode + " of p;";
        const replace = (s: string) => inspect(file, body(samples.get(file)!.replace(hold, s)));
        expect(replace(byId)).toEqual([]);
        expect(replace(byId.replace("of p", "of x"))).toContain("principal lock");
      }
    }
    for (const f of [decide, write]) {
      const wait = f === decide ? share : principal;
      const original = samples.get(f)!;
      const missing = original.replace(again, "");
      for (const wrong of [missing, missing + again, missing.replace(wait, again + wait),
        original.replace(again, "/* " + again + " */"), original.replace(again, "perform os.fn_is_ceo();"),
        original.replace(again, "perform os.fn_actor();"),
        missing.replace(wait, wait.replace("1", "os.fn_is_ceo(),os.fn_actor()"))]) {
        expect(inspect(f, body(wrong))).toContain("actor after wait");
      }
    }
  });

  it("L The inherited giver, candidate, scope, proposal, net and writer controls still bite", () => {
    const next = eligible + " and j.id=candidate";
    const source = (sql: string) => inspectBirth(card, body(sql));
    expect(inspectBirth(open, body(giver + job.replace("who", "actor") + insert("job_births")))).toContain("giver");
    expect(inspectBirth(claim, body(candidates(eligible, next.replace("ready", "waiting"))))).toContain("candidate tests");
    for (const on of ["(p.id,p.kind)=(f.proposal,f.kind)", "row(f.kind,f.proposal) is not distinct from row(p.kind,p.id)"]) {
      expect(source(joinRows.replace("p.id=f.proposal", on))).toEqual([]);
    }
    for (const on of ["(p.id,p.kind)=(f.kind,f.proposal)", "p.id=coalesce(f.proposal,p.id)", "p.key=f.key"]) {
      expect(source(joinRows.replace("p.id=f.proposal", on))).toContain("proposal join");
    }
    for (const suffix of ["where (e.kind,e.company_id)=(p.kind,p.company_id)", "join os.jobs j using(client_id)",
      "where coalesce(e.client_id,e.company_id)=p.scope_id"]) {
      expect(source(joinRows + "perform 1 from os.memory_entries e " + suffix + ";")).toContain("second scope");
    }
    expect(inspectBirth(last, body(boundary.replace("is not distinct from", "=")))).toContain("scope");
    for (const t of ["jobs", "job_births", "parts", "part_dependencies", "memory_entries", "memory_proposals",
      "memory_reads", "memory_decisions"]) {
      expect(inspectBirth(extra, body(insert(t)))).toContain((t.startsWith("memory") ? "writer " : "creator ") + t);
    }
    const propose = "functions/memory_propose.sql";
    expect(inspectBirth(propose, body(examples.get(propose)!.replace(net("body"), "")))).toContain("net body");
  });

  it("L The real chain has only its writers and readers and carries no ruling rows", () => {
    const root = join(import.meta.dirname, "../../../db");
    const files = new Map<string, string>();
    for (const name of readdirSync(root, { recursive: true, encoding: "utf8" })) {
      if (/(^|\/)(logins|auditor|ceo)\.json$/.test(name)) throw new Error("unexpected private file under db");
      if (/\.(sql|json)$/.test(name)) files.set(name, readFileSync(join(root, name), "utf8"));
    }
    expect(review(files)).toEqual({ missing: [], issues: [] });
  });
});
