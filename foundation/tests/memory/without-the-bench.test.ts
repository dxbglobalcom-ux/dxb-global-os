import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { inspect, required, review } from "./fixtures/source.ts";

const extra = "functions/another.sql";
const schema = "schema/9999-sample.sql";
const propose = "functions/memory_propose.sql";
const card = "functions/fn_client_card.sql";
const recall = "functions/memory_recall.sql";
const decide = "functions/memory_decide.sql";
const last = "functions/fn_memory_last.sql";
const force = "functions/fn_memory_in_force.sql";
const lock = "perform 1 from os.jobs j where j.id=parent for no key update;";
const ask = "perform os.fn_run_may_act(run);";
const body = (s: string, declarations = "") => "create or replace function os.sample() returns void language plpgsql as $test$ " +
  (declarations ? "declare " + declarations : "") + " begin " + s + " end $test$;";
const insert = (name: string) => "insert into os." + name + " default values;";
const joinRows = "select * from os.fn_memory_in_force(c,u,k,n) f join os.memory_proposals p on p.id=f.proposal;";
const boundary = "select * from os.memory_entries e where e.company_id=company and e.client_id is not distinct from client;";
const latest = "perform os.fn_memory_last(c,u,k,n);";
const net = (field: string) => "perform os.fn_looks_secret(" + field + ");";
const screen = net("key") + net("headline") + net("body");
const authority = "perform os.fn_is_ceo();perform os.fn_actor();";
const examples = new Map([
  [propose, lock + ask + screen + latest + insert("memory_proposals")],
  [decide, authority + net("reason") + latest + insert("memory_decisions") + insert("memory_entries")],
  [recall, lock + ask + joinRows + insert("memory_reads")], [last, boundary], [force, latest], [card, joinRows],
]);

function complete() {
  const files = new Map(required.map(f => [f, f.endsWith(".json") ? "[]" : "-- present"]));
  for (const [file, text] of examples) files.set(file, body(text));
  return files;
}
function spellings(name: string) {
  return [name, "os." + name, "OS." + name.toUpperCase(), '"os"."' + name + '"', 'os."' + name + '"',
    '"os".' + name, "os  .  " + name, "os\n.\n" + name, "os/* a */./* b */" + name,
    "postgres.os." + name, "os /* a /* nested */ b */ . " + name, "os -- a\n . -- b\n " + name];
}

describe("piece 23 — memory without the bench", () => {
  it("L Empty scans and missing files fail, complete planted files pass", () => {
    expect(review(new Map()).missing).toEqual(required);
    expect(review(complete())).toEqual({ missing: [], issues: [] });
    for (const f of required) expect(review(complete().set(f, "  ")).missing).toEqual([f]);
  });

  it("L One direct writer for each table in either chain directory", () => {
    for (const t of spellings("memory_kinds")) {
      expect(inspect(schema, "insert into " + t + " default values;")).toContain("vocabulary outside reference");
    }
    for (const [table, writer] of [
      ["memory_proposals", propose], ["memory_decisions", decide], ["memory_entries", decide], ["memory_reads", recall],
    ]) {
      const original = examples.get(writer)!;
      expect(inspect(writer, body(original.replace(insert(table), "perform '" + insert(table) + "';"))))
        .toContain("missing " + table);
      for (const t of spellings(table)) {
        const sql = "InSeRt /* row */ InTo " + t + " as tgt (a) values (1);";
        expect(inspect(writer, body(original.replace(insert(table), sql)))).toEqual([]);
        for (const s of [sql, "with w as (insert into " + t + " select * from a returning *) select * from w;",
          "update only (" + t + ") set a=1;", "update " + t + " * set a=2;",
          "delete from only " + t + ";", "merge into " + t + " d using s on true when matched then delete;",
          "merge into only (" + t + ") d using s on true when not matched then insert values (1);",
          "copy " + t + "(a) from stdin;", "copy binary " + t + " from stdin;",
          "truncate " + t + ";", "truncate table other.t, only " + t + " restart identity;",
          "perform $x$insert into " + t + " select * from t$x$;", "perform 'delete from " + t + "';",
        ]) {
          for (const file of [extra, schema, propose, recall, decide, last, force].filter(f => f !== writer)) {
            expect(inspect(file, body(s)), file + " " + s).toContain("writer " + table);
          }
          expect(inspect(schema, s)).toContain("writer " + table);
        }
      }
    }
  });

  it("L Proposal readers and joins follow the in-force proposal id", () => {
    for (const t of spellings("memory_proposals")) {
      for (const s of ["perform 1 from " + t + ";", "declare r " + t + "%rowtype;",
        "perform 'select * from " + t + "';", "perform $s$select * from " + t + "$s$;"]) {
        for (const f of [extra, force, "functions/fn_looks_secret.sql"]) expect(inspect(f, body(s))).toContain("reader");
        for (const f of [propose, decide, recall, last, card]) expect(inspect(f, body(s))).not.toContain("reader");
      }
      for (const fn of spellings("fn_memory_in_force")) {
        const from = "select * from " + fn + "(c,u,k,n) as f inner join " + t + " as p on ";
        const check = (join: string) => inspect(recall, body(lock + ask + from + join + ";" + insert("memory_reads")));
        expect(check("p.id=f.proposal")).toEqual([]);
        expect(check('f."proposal" = p."id"')).toEqual([]);
        for (const join of ["p.key=f.key and p.kind=f.kind", "p.id=q.proposal", "p.id=f.key",
          "p.id<>f.proposal", "p.kind=f.kind /* p.id=f.proposal */", "p.id=f.key and 'p.id=f.proposal' is null"]) {
          expect(check(join)).toContain("proposal join");
        }
      }
    }
    for (const sql of [
      "with visible as (select * from os.fn_memory_in_force(c,u,k,n)) select * from visible v join os.memory_proposals p on (p.id)=(v.proposal);",
      "for v in select * from os.fn_memory_in_force(c,u,k,n) loop perform 1 from os.memory_proposals where id=v.proposal; end loop;",
      "select f.proposal into ref from os.fn_memory_in_force(c,u,k,n) f; select * from only (os.memory_proposals) as p where ref=p.id;",
    ]) expect(inspect(recall, body(lock + ask + sql + insert("memory_reads")))).toEqual([]);
    for (const bad of [joinRows.replace("fn_memory_in_force", "fn_memory_last"),
      joinRows.replace("os.fn_", "other.fn_"), "perform '" + joinRows + "';", ""]) {
      expect(inspect(recall, body(lock + ask + bad + insert("memory_reads")))).toContain("proposal join");
    }
  });

  it("L The client card takes words only by the live proposal id through either CTE materialization choice", () => {
    for (const mode of ["materialized", "not materialized"]) {
      const sql = "with live as " + mode + " (select * from os.fn_memory_in_force(c,u,k,n)) " +
        "select * from live v join os.memory_proposals p on p.id=v.proposal;";
      expect(inspect(card, body(sql))).toEqual([]);
      expect(inspect(card, body(sql.replace("v.proposal", "v.key")))).toEqual(["proposal join"]);
      expect(inspect(extra, body(sql))).toEqual(["reader"]);
    }
  });

  it("L A record selected into a local carries the in-force proposal id", () => {
    for (const fields of ["f.proposal, f.kind, f.key", "*"]) {
      const read = "select " + fields + " into item from os.fn_memory_in_force(c,u,k,n) f;";
      const lookup = (where: string) => "perform 1 from os.memory_proposals p where " + where + ";";
      const check = (sql: string) => inspect(recall, body(lock + ask + read + sql + insert("memory_reads"), "item record;"));
      const right = lookup("p.id = item.proposal");
      const wrong = lookup("p.kind = item.kind and p.key = item.key");
      expect(check(right)).toEqual([]);
      expect(check(wrong)).toContain("proposal join");
      expect(check(right + wrong)).toContain("proposal join");
      expect(check(lookup("p.id = unrelated.proposal"))).toContain("proposal join");
    }
  });

  it("L Each free text input reaches the net and his decision asks who acts", () => {
    for (const [file, field, n] of [[propose, "key", 4], [propose, "headline", 7], [propose, "body", 8], [decide, "reason", 3]] as const) {
      const check = (replacement: string) => inspect(file, body(examples.get(file)!.replace(net(field), replacement)));
      for (const fn of spellings("fn_looks_secret")) {
        for (const arg of [field, '"' + field + '"', file.slice(10, -4) + "." + field, "$" + n]) {
          expect(check("perform " + fn + " /* here */ (" + arg + ");")).toEqual([]);
        }
        expect(check("perform " + fn + "(p." + field + ");")).toContain("net " + field);
      }
      for (const bad of ["", net("another"), "perform '" + net(field) + "';", "/* " + net(field) + " */",
        net(field).replace("os.", "other.")]) expect(check(bad)).toContain("net " + field);
    }
    for (const f of ["fn_is_ceo", "fn_actor"]) {
      for (const name of spellings(f)) expect(inspect(decide, body(examples.get(decide)!.replace("os." + f, name)))).toEqual([]);
      expect(inspect(decide, body(examples.get(decide)!.replace(f, "other")))).toContain("decider");
    }
    expect(inspect(decide, body("perform 1 from os.memory_proposals;" + examples.get(decide)))).toContain("decider");
  });

  it("L One scope comparison, both writers and the in-force reader ask for the last version", () => {
    for (const t of spellings("memory_entries")) {
      const text = boundary.replace("os.memory_entries", t);
      expect(inspect(last, body(text))).toEqual([]);
      for (const other of [propose, decide, recall, extra, force]) expect(inspect(other, body(text))).toContain("second scope");
      for (const bad of ["", text.replace("e.company_id=company", "true"), text.replace("is not distinct from", "="),
        text.replace("e.client_id", "e.other"), "perform '" + text + "';"]) expect(inspect(last, body(bad))).toContain("scope");
    }
    for (const file of [propose, decide, force]) {
      const change = (s: string) => inspect(file, body(examples.get(file)!.replace(latest, s)));
      for (const fn of spellings("fn_memory_last")) expect(change("perform " + fn + "(c,u,k,n);")).toEqual([]);
      for (const bad of ["", "/* " + latest + " */", latest.replace("os.", "other.")]) expect(change(bad)).toContain("last");
    }
  });

  it("L Deciding locks the owning row by id without repeating the scope comparison", () => {
    const proposal = "select * into p from os.memory_proposals where id = proposal for no key update;";
    const readLast = "perform os.fn_memory_last(p.company_id,p.client_id,p.kind,p.key);";
    const check = (sql: string) => inspect(decide, body(examples.get(decide)!.replace(latest, proposal + sql + readLast),
      "p os.memory_proposals%rowtype; owner_id uuid;"));
    for (const [table, column] of [["clients", "client_id"], ["companies", "company_id"]]) {
      const hold = (id: string) => "perform 1 from os." + table + " c where c.id = " + id + " for no key update;";
      const direct = hold("p." + column);
      expect(check(direct)).toEqual([]);
      expect(check("owner_id := p." + column + ";" + hold("owner_id"))).toEqual([]);
      expect(check(direct + "perform 1 from os.memory_entries e where e." + column + " = p." + column + ";"))
        .toContain("second scope");
    }
    expect(check("perform 1 from os.memory_entries e where p.scope_id = e.scope_id;")).toContain("second scope");
    expect(check("perform 1 from os.memory_entries e where e.scope_id = client;")).toContain("second scope");
    expect(check("perform 1 from os.jobs j where j.client_id = client;")).toEqual([]);
  });

  it("L Row comparisons pair proposal ids only at the same position", () => {
    const check = (on: string) => inspect(recall, body(examples.get(recall)!.replace("p.id=f.proposal", on)));
    expect(check("(p.kind,(p.id),p.key) = (f.kind,f.proposal,f.key)")).toEqual([]);
    expect(check("row(f.proposal,f.kind) is not distinct from ROW(p.id,p.kind)")).toEqual([]);
    expect(check("(p.id,p.job_id) = (c,f.proposal)")).toEqual(["proposal join"]);
    expect(check("p.id = coalesce(f.proposal,p.id)")).toEqual(["proposal join"]);
  });

  it("L A scope inside a row stays in the last-version reader", () => {
    const from = "perform 1 from os.memory_entries e where ";
    const check = (where: string) => inspect(propose, body(examples.get(propose)! + from + where + ";",
      "prior os.memory_proposals%rowtype;"));
    for (const comparison of [
      "(e.scope_id,e.kind,e.key) = (prior.scope_id,prior.kind,prior.key)",
      "ROW(prior.kind,(prior.client_id),prior.key) is not distinct from row(e.kind,e.client_id,e.key)",
      "(prior.kind,prior.company_id) = (e.kind,e.company_id)",
    ]) expect(check(comparison), comparison).toEqual(["second scope"]);
    expect(check("(prior.scope_id,prior.job_id) = (e.proposal_id,e.scope_id)")).toEqual([]);
    const valid = "(e.company_id,e.client_id) is not distinct from ($1,$2)";
    expect(inspect(last, body(from + valid + ";"))).toEqual([]);
    expect(inspect(last, body(from + valid.replace("$1,$2", "$2,$1") + ";"))).toEqual(["scope"]);
  });

  it("L USING reads each joined column without rejecting a join by name", () => {
    const join = (columns: string) => "perform 1 from os.memory_entries e join os.memory_proposals p using (" + columns + ");";
    const check = (cols: string) => inspect(decide, body(examples.get(decide)! + join(cols)));
    for (const cols of ["company_id", 'kind,"scope_id",key', "key,client_id"]) {
      expect(check(cols)).toEqual(["second scope"]);
      expect(inspect(last, body(boundary + join(cols)))).toEqual([]);
    }
    expect(check("kind,key")).toEqual([]);
  });

  it("L COALESCE on either side exposes a second scope without treating a proposal id as scope", () => {
    const check = (where: string) => inspect(decide, body(examples.get(decide)! +
      "perform 1 from os.memory_entries e where " + where + ";", "p os.memory_proposals%rowtype;"));
    for (const comparison of [
      "e.scope_id=coalesce(p.client_id,p.company_id)",
      "coalesce(e.client_id,e.company_id) = p.scope_id",
      "(coalesce(e.client_id,e.company_id)) is not distinct from coalesce(p.client_id,p.company_id)",
      "(e.kind,e.scope_id) = (p.kind,coalesce(p.client_id,p.company_id))",
    ]) expect(check(comparison), comparison).toEqual(["second scope"]);
    expect(check("e.proposal_id = coalesce(p.client_id,p.company_id)")).toEqual([]);
    expect(inspect(last, body("perform 1 from os.memory_entries e where e.company_id=$1 " +
      "and e.scope_id=coalesce($2,$1);"))).toEqual([]);
  });

  it("L Row declarations do not read memory before the guards", () => {
    for (const type of ["os.memory_proposals%rowtype", "os.memory_proposals"]) {
      for (const file of [decide, propose, recall]) {
        expect(inspect(file, body(examples.get(file)!, "p " + type + ";"))).toEqual([]);
      }
      expect(inspect(extra, body("null;", "p " + type + ";"))).toContain("reader");
    }
  });

  it("L Job lock and run check precede any reading of memory", () => {
    for (const file of [propose, recall]) {
      const check = (s: string) => inspect(file, body(examples.get(file)!.replace(lock + ask, s)));
      for (const t of spellings("jobs")) for (const fn of spellings("fn_run_may_act")) {
        const hold = "perform 1 from only (" + t + ') as "J" for no key update of "J";';
        const act = "perform " + fn + "(run);";
        expect(check(hold + act)).toEqual([]);
        expect(check(act + hold)).toContain("job lock");
      }
      for (const t of ["memory_entries", "memory_reads", "memory_proposals", "memory_decisions",
        "fn_memory_last", "fn_memory_in_force"]) for (const target of spellings(t)) {
        const early = "perform 1 from " + target + (t.startsWith("fn_") ? "(c,u,k,n)" : "") + ";";
        expect(check(lock + early + ask)).toContain("early memory");
      }
      expect(check(lock)).toContain("missing run check");
      expect(check("perform '" + lock + "';" + ask)).toContain("job lock");
      expect(check("perform 1 from os.jobs j join os.runs r on true for no key update of r;" + ask)).toContain("job lock");
    }
  });

  it("L Dynamic SQL and escaped identifiers fail closed, harmless comments and reads pass", () => {
    const message = "raise exception using message = pg_catalog.format('bad %s', 'shape');";
    expect(inspect(propose, body(examples.get(propose)! + message))).toEqual([]);
    expect(inspect(extra, body(message + "perform pg_catalog.format('x');"))).toContain("unresolved");
    for (const s of ['update U&"os".memory_entries set a=1;', "execute built;", "perform pg_catalog.format('x');",
      "perform query_to_xml('x');", "perform ts_stat('x');"]) expect(inspect(extra, body(s))).toContain("unresolved");
    for (const s of ["copy os.memory_reads to stdout;", "/* outer /* os.memory_proposals */ inner */ null;",
      "select * from other.memory_proposals;", "delete from other.memory_entries;", 'select * from os."Memory_proposals";']) {
      expect(inspect(extra, body(s))).toEqual([]);
    }
  });

  it("L Real memory files, readers, writers, scope and ordered guards", () => {
    const files = new Map<string, string>();
    const root = join(import.meta.dirname, "../../../db");
    for (const dir of ["schema", "functions", "reference"]) for (const name of readdirSync(join(root, dir)).sort()) {
      const path = dir + "/" + name;
      if (name.endsWith(".sql") || required.includes(path)) files.set(path, readFileSync(join(root, path), "utf8"));
    }
    expect(review(files)).toEqual({ missing: [], issues: [] });
  });
});
