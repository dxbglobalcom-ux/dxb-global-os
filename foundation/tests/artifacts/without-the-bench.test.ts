import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { body, extra, insert, lock, ask, net, schema, spellings } from "../birth/fixtures/files-controls.ts";
import { review as inherited } from "../halal/fixtures/chain-files.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { previousRoot } from "../outward/fixtures/installation.ts";
import { answering, callsAnswerWriter, events, inspect, migration, path, required, review, writers } from "./fixtures/tables-files.ts";

const question = "perform 1 from os.asks for no key update;";
const source = "perform 1 from os.message_sources for no key update;";
const principal = "perform 1 from os.principals for key share;";
const actor = "select case when os.fn_is_ceo() then os.fn_actor() end into who;";
const write = "perform os.fn_answers_write(j,who);";
const desk = "perform os.fn_desk_write(j,null,null,who,r,'answer',null,h,b,n,false,null,null,null);";
const read = "perform * from os.fn_answers(j);";
const verify = "perform os.fn_client_reply_verify();";
const facts = "select * from os.contact_authorities,os.contacts,os.relationships,os.channel_uses," +
  "os.job_births,os.ask_versions,os.artifacts,os.delivery_receipts,os.action_requests,os.asks;";
const samples = new Map([
  ["artifact_put", net("name") + net("about") + net("files") + lock + ask + insert("artifacts")],
  ["artifact_check", net("words") + lock + ask + insert("artifact_checks")],
  ["artifact_open", lock + ask], ["artifacts_read", lock + ask],
  ["artifact_ask", net("about") + lock + ask + insert("asks") + insert("ask_versions")],
  ["choice_decide", actor + net("words") + question + lock + principal + actor + insert("choices") + write],
  ["verdict_write", actor + net("words") + lock + principal + actor + insert("verdicts") + write],
  ["fn_approval_give", net("words") + source + question + lock + verify + insert("approvals") + write],
  ["fn_correction_write", net("words") + source + question + lock + verify + insert("job_corrections")],
  ["fn_client_reply_verify", facts], ["action_decide", net("words") + write],
  ["screen_decide", write], ["fn_answers_write", read + desk],
]);
const words = "reference/event_types.json";
const eventText = (list: string[]) => JSON.stringify(list.map(slug => ({ slug })));
function planted() {
  const files = new Map(required.map(f => [f, "-- here"]));
  for (const [door, sql] of samples) files.set(path(door), body(sql));
  return files.set(words, eventText(events));
}

describe("piece 26 — the chain files", () => {
  it("L Empty and incomplete sets fail, all seven event words are required once", () => {
    expect(review(new Map()).missing).toEqual(required);
    expect(review(planted())).toEqual({ missing: [], issues: [] });
    for (const f of required) expect(review(planted().set(f, " ")).missing).toEqual([f]);
    for (const name of events) for (const list of [[...events, name], events.filter(x => x !== name)]) {
      expect(inspect(words, eventText(list))).toEqual([name]);
    }
  });

  it("L Only each table's writer makes rows, including CTE, COPY, MERGE and quoted SQL", () => {
    for (const [table, owner] of writers) {
      const sample = samples.get(owner)!;
      const right = (sql: string) => inspect(path(owner), body(sample.replace(insert(table), () => sql)));
      for (const fake of ["-- " + insert(table) + "\n", "perform '" + insert(table) + "';"]) {
        expect(right(fake)).toContain("missing " + table);
      }
      expect(inspect("reference/" + table + ".json", "[{}]")).toContain("seed");
      for (const t of spellings(table)) {
        const row = "InSeRt /* row */ INTO " + t + " as tgt (id) values (x)";
        const forms = [t, "only " + t, "only (" + t + ")", t + " *"];
        const add = [row + " on conflict do nothing;", "insert into " + t + " select * from src;",
          "with x as (" + row + " returning *) select * from x;", "copy " + t + " (id) from stdin;",
          "copy binary " + t + " from stdin;",
          ...forms.map(r => "merge into " + r + " d using s on true when not matched then insert values (1);")];
        for (const sql of add) expect(right(sql), sql).toEqual([]);
        const change = forms.flatMap(r => ["update " + r + " set a=1;", "delete from " + r + ";",
          "truncate table other.rows, " + r + ";", "truncate " + r + ";",
          "merge into " + r + " d using s on true when matched then update set a=1;"]);
        for (const sql of [...add, ...change]) {
          for (const [file, text] of [[schema, sql], [migration, body(sql)], [extra, body("perform $s$" + sql + "$s$;")],
            [path("artifact_open"), body("perform '" + sql + "';")]]) {
            expect(inspect(file, text), sql).toContain("writer " + table);
          }
        }
        for (const sql of ["perform * from " + t + " for no key update;", "copy " + t + " to stdout;",
          "select f.x,f.y into r from " + t + " f;", "declare r " + t + "%rowtype;", "table " + t + ";",
          "copy (select * from " + t + ") to stdout;", "insert into other.rows select * from " + t + ";"]) {
          expect(inspect(extra, body(sql))).toEqual([]);
        }
      }
      for (const safe of ['insert into "OS".' + table, 'insert into os."' + table.toUpperCase() + '"',
        "/* outer /* nested */ " + insert(table) + "*/", "insert into other." + table]) {
        expect(inspect(extra, body(safe))).toEqual([]);
      }
    }
  }, 30_000);

  it("L One answer writer and four callers, direct and delegated writes", () => {
    // All four original callers must stand on both chains. A release
    // decision is the sole additional caller on the current chain.
    const original = ["choice_decide", "fn_approval_give", "screen_decide", "verdict_write"];
    const callers = (root: string) => readdirSync(join(root, "functions")).filter(name =>
      callsAnswerWriter(readFileSync(join(root, "functions", name), "utf8"))).sort();
    try {
      expect(callers(previousRoot())).toEqual(original.map(name => name + ".sql"));
      expect(callers(join(import.meta.dirname, "../../../db")))
        .toEqual(["action_decide", ...original].map(name => name + ".sql"));
    } finally { removeTheChainRoots(); }
  });

  it("L One answer writer and five callers, direct and delegated writes", () => {
    for (const door of answering) {
      const bad = samples.get(door)!.replace(write, "");
      expect(inspect(path(door), body(bad))).toContain("answer missing");
      for (const fn of spellings("fn_answers_write")) {
        const sql = write.replace("os.fn_answers_write", fn);
        expect(inspect(path(door), body(bad + sql))).toEqual([]);
        expect(inspect(extra, body(sql))).toContain("answer caller");
      }
    }
    const writer = path("fn_answers_write");
    expect(inspect(writer, body(desk))).toContain("answer reading");
    expect(inspect(writer, body(read))).toContain("answer missing");
    for (const name of spellings("fn_desk_write")) {
      const pos = desk.replace("os.fn_desk_write", name);
      for (const sql of [pos, "k := 'answer';" + pos.replace("'answer'", "k"),
        "perform " + name + "(kind => 'answer');", "perform " + name + "(kind := 'answer');"]) {
        expect(inspect(writer, body(read + sql))).toEqual([]);
        expect(inspect(extra, body(sql))).toContain("answer writer");
        expect(inspect(extra, body(sql.replace("'answer'", "'spec'")))).toEqual([]);
      }
    }
    for (const t of spellings("desk_entries")) {
      const sql = "insert into " + t + " (kind) values ('answer');";
      expect(inspect(writer, body(read + sql))).toEqual([]);
      expect(inspect(extra, body(sql))).toContain("writer desk_entries");
      expect(inspect(path("fn_desk_write"), body(sql))).toContain("answer writer");
    }
  });

  it("L Each retained line and name is inspected, the job is locked before the run", () => {
    for (const [door, sample] of samples) {
      const probe = (sql: string) => inspect(path(door), body(sql));
      for (const [arg, n] of [["name", 2], ["about", door === "artifact_put" ? 4 : 3],
        ["words", ["artifact_check", "fn_correction_write", "action_decide"].includes(door) ? 4 : door === "choice_decide" ? 3 : 5]] as const) {
        if (!sample.includes(net(arg))) continue;
        expect(probe(sample.replace(net(arg), net("other")))).toContain("net " + arg);
        for (const fn of spellings("fn_looks_secret")) for (const value of ["$" + n, door + "." + arg, arg]) {
          expect(probe(sample.replace(net(arg), () => net(value).replace("os.fn_looks_secret", fn)))).toEqual([]);
        }
      }
      if (!sample.includes(ask)) continue;
      for (const table of spellings("jobs")) {
        const locked = lock.replace("os.jobs", table);
        expect(probe(sample.replace(lock, locked))).toEqual([]);
        expect(probe(sample.replace(lock + ask, ask + locked))).toContain("job lock");
        expect(probe(sample.replace(lock, locked.replace("for no key update", "for share")))).toContain("job lock");
      }
      for (const table of ["runs", "engines"]) expect(probe(lock.replace("jobs", table) + sample)).toContain("early lock");
    }
  });

  it("L His right is read anew after the last lock, approval facts in one reading after the job", () => {
    for (const name of ["verdict_write", "choice_decide"]) {
      const sample = samples.get(name)!;
      const judge = (s: string) => inspect(path(name), body(s));
      for (const step of [actor, principal + actor]) expect(judge(sample.replace(step, step.replace(actor, "")))).toContain("right");
      for (const [table, step] of [["principals", principal], ["jobs", lock], ["asks", question]]) {
        if (!sample.includes(step)) continue;
        for (const spelling of spellings(table)) {
          const sql = step.replace("os." + table, spelling);
          expect(judge(sample.replace(step, sql))).toEqual([]);
          expect(judge(sql + sample.replace(step, ""))).toContain(step === question || step === lock && name === "verdict_write" ?
            "right" : "lock order");
        }
      }
    }
    for (const door of ["fn_approval_give", "fn_correction_write"]) {
      const give = samples.get(door)!;
      const probe = (s: string) => inspect(path(door), body(s));
      for (const order of [question + source + lock, source + lock + question, question + lock, source + lock, source + question]) {
        expect(probe(give.replace(source + question + lock, order))).toContain("lock order");
      }
      for (const table of ["message_sources", "asks", "jobs", "fn_client_reply_verify"]) for (const t of spellings(table)) {
        expect(probe(give.replace("os." + table, t))).toEqual([]);
      }
      const absent = give.replace(verify, "");
      for (const bad of [absent, absent + verify, give.replace(lock + verify, verify + lock),
        give.replace(verify, "perform '" + verify + "';"), give.replace("os.fn_client", "other.fn_client")]) {
        expect(probe(bad)).toContain("reply verification");
      }
    }
    const check = (s: string) => inspect(path("fn_client_reply_verify"), body(s));
    expect(check(facts)).toEqual([]);
    expect(check(facts.replace(",", "; select * from "))).toContain("one reading");
    for (const table of facts.match(/os\.\w+/g)!) {
      expect(check(facts.replace(table, "other" + table.slice(2)))).toContain("one reading");
    }
  });

  it("L The real chain has its files, writers, locks and seven words", () => {
    const root = join(import.meta.dirname, "../../../db");
    const files = new Map<string, string>();
    for (const name of readdirSync(root, { recursive: true, encoding: "utf8" })) {
      if (/(^|\/)(logins|auditor|ceo)\.json$/.test(name)) throw new Error("unexpected private file under db");
      if (/\.(sql|json)$/.test(name)) files.set(name, readFileSync(join(root, name), "utf8"));
    }
    expect(inherited(files)).toEqual({ missing: [], issues: [] });
    expect(review(files)).toEqual({ missing: [], issues: [] });
  });
});
