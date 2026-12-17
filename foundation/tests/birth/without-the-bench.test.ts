import { checkFirstParts, firstParts } from "./cases/first-parts.ts";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { card, claim, guard, inspect, migration, open, part, required, review } from "./fixtures/files.ts";
import {
  ask, authority, body, boundary, candidates, complete, decide, eligible, examples, extra, force,
  giver, insert, job, joinRows, last, latest, lock, net, propose, recall, schema, spellings,
} from "./fixtures/files-controls.ts";

describe("piece 24 — birth without the bench", () => {
  firstParts();

  it("L Empty scans and missing files fail, the whole planted set passes", () => {
    expect(review(new Map()).missing).toEqual(required);
    expect(review(complete())).toEqual({ missing: [], issues: [] });
    for (const f of required) expect(review(complete().set(f, "  ")).missing).toEqual([f]);
  });

  it("L The signing guard has one identical first form through the closing tag", () => {
    const files = complete();
    for (const file of [migration, guard]) {
      const original = files.get(file)!;
      for (const changed of [original + original, "-- " + original, original.replace("return new", "return  new"),
        original.replaceAll("$g$", "$other$"), original.replace("function", "procedure")]) {
        expect(review(complete().set(file, changed)).issues).toContain("fn_book_signed first form");
      }
      expect(review(complete().set(file, "/* outer /* nested */ */ " + original + " -- beyond")).issues).toEqual([]);
    }
  });

  it("L Only job_open creates jobs and births, only fn_part_open creates parts and dependencies", () => {
    for (const [table, writer] of [["jobs", open], ["job_births", open], ["parts", part], ["part_dependencies", part]]) {
      const original = examples.get(writer)!;
      const write = table === "jobs" ? job : insert(table);
      for (const fake of ["-- " + write + "\n", "perform '" + write + "';", "perform $s$" + write + "$s$;"]) {
        expect(inspect(writer, body(original.replace(write, fake)))).toContain("missing " + table);
      }
      for (const t of spellings(table)) {
        const values = "(id, giver_id) values (j, who)";
        const insertRow = "InSeRt /* row */ InTo " + t + " as tgt " + values;
        for (const sql of [
          insertRow + " on conflict (id) do nothing;",
          "insert into " + t + " (id,giver_id) select j, who;",
          "with x as (" + insertRow + " returning *) select * from x;",
          ...[t, "only " + t, "only (" + t + ")", t + " *"].map(target =>
            "merge into " + target + " d using s on true when matched then do nothing when not matched then insert " + values + ";"),
          "copy " + t + "(id) from stdin;", "copy binary " + t + " from stdin;",
        ]) {
          if (!sql.startsWith("copy")) expect(inspect(writer, body(original.replace(write, sql))), sql).toEqual([]);
          for (const file of [extra, schema, migration, writer === part ? open : part]) {
            for (const planted of [sql, "perform $s$" + sql + "$s$;", "perform '" + sql + "';"]) {
              expect(inspect(file, body(planted)), file + " " + planted).toContain("creator " + table);
            }
          }
          expect(inspect(schema, sql)).toContain("creator " + table);
        }
        for (const read of ["perform * from " + t + " for no key update;", "copy " + t + " to stdout;",
          "copy (select * from " + t + ") to stdout;", "update " + t + " set a=1;",
          "merge into " + t + " d using s on true when matched then update set a=1;",
          "insert into other.rows select * from " + t + ";"]) {
          expect(inspect(extra, body(read)), read).toEqual([]);
        }
      }
    }
    for (const safe of ['insert into "OS".jobs default values;', 'insert into os."Parts" default values;',
      "/* insert into os.jobs /* nested */ */ null;", "insert into other.jobs default values;"]) {
      expect(inspect(extra, body(safe))).toEqual([]);
    }
  });

  it("L Both dependency directions have one maker even in separate inserts", () => {
    const edge = (values: string) => "insert into os.part_dependencies(job_id,part_id,needs_id) values " + values + ";";
    const incoming = edge("(j,existing,new_part)");
    const outgoing = edge("(j,new_part,existing)");
    for (const writes of [outgoing + incoming, incoming + outgoing, edge("(j,new_part,a),(j,b,new_part)")]) {
      expect(inspect(part, body(insert("parts") + writes))).toEqual([]);
      expect(inspect(extra, body(writes))).toContain("creator part_dependencies");
    }
    for (const other of [incoming, outgoing]) {
      const files = complete().set(part, body(insert("parts") + incoming + outgoing)).set(extra, body(other));
      expect(review(files).issues).toEqual([extra + ": creator part_dependencies"]);
    }
  });

  it("L The giver column takes the principal of the CEO or of the contact", () => {
    const check = (bindings: string, row = job, decl = "") => inspect(open, body(bindings + row + insert("job_births"), decl));
    for (const target of spellings("principals")) {
      const SQL = giver.replaceAll("os.principals", target);
      for (const typed of ["os.principals%rowtype", "os.principals", "record"]) {
        expect(check(SQL.replaceAll("p.id into who", "p.id,p.kind into who"), job.replace("who", "who.id"),
          "who " + typed + ";")).toEqual([]);
        expect(check(SQL.replaceAll("p.id into who", "p.* into who"), job.replace("who", "who.id"),
          "who " + typed + ";")).toEqual([]);
      }
      expect(check(SQL + "other := who;", job.replace("who", "other"))).toEqual([]);
      expect(check(SQL.replace("p.contact_id=person", "person=p.contact_id"))).toEqual([]);
      for (const bad of [SQL.replace("p.is_ceo", "p.kind='service'"), SQL.replace("p.is_ceo", "not p.is_ceo"),
        SQL.replace("p.contact_id", "p.agent_id"), SQL.replace("p.contact_id=person", "p.contact_id=actor"),
        SQL.replace("person", "job_open.source"), SQL.replace("p.id", "p.agent_id"), "perform $s$" + SQL + "$s$;"]) {
        expect(check(bad), bad).toContain("giver");
      }
    }
    for (const wrong of [job.replace("who", "job_open.actor"), job.replace("who", "$1"),
      job.replace("who", "master"), job.replace("giver_id,owner_id", "owner_id,giver_id"),
      "who := actor;" + job, job + job.replace("who", "actor"),
      job.replace("who", "case when external then who else master end")]) expect(check(giver, wrong)).toContain("giver");
    const either = "select id into inside from os.principals where is_ceo;" +
      "select id into outside from os.principals where person=contact_id;";
    for (const expr of ["case when external then outside else inside end", "coalesce(outside, inside)"]) {
      expect(check(either, job.replace("who", expr))).toEqual([]);
    }
  });

  it("L A fresh SELECT INTO replaces the giver binding, even inside a run branch", () => {
    const read = (sql: string) => inspect(open, body(sql + job + insert("job_births")));
    expect(read(giver.replaceAll("p.id into who", "into who p.id"))).toEqual([]);
    expect(read(giver.replace("where p.contact_id=person", "join os.contact_authorities a using (contact_id)"))).toEqual([]);
    for (const overwrite of [
      "select job_open.actor into who", "select actor into who",
      "select coalesce(who, job_open.actor) into who",
      "select a.id into who from os.principals a where a.id=job_open.actor",
    ]) {
      expect(read(giver + "if job_open.run is not null then " + overwrite + "; end if;"), overwrite).toContain("giver");
    }
  });

  it("L Reordering claim conditions preserves repeated aliases but dropping one condition fails", () => {
    const clause = " and not exists (select 1 from os.fn_needs_unmet(null) m where m.book=j.book_id)";
    const worker = " and exists (select 1 from workers w where w.id=p.agent_id)";
    const other = " and exists (select 1 from workers v where v.seat=p.seat_role_id)";
    const first = eligible.replace(clause, "") + worker + other + clause;
    const second = eligible + other + worker + " and j.id=candidate";
    const read = (later: string) => inspect(claim, body(candidates(first, later)));
    expect(read(second)).toEqual([]);
    for (const missing of [worker, other, clause]) {
      expect(read(second.replace(missing, "")), missing).toContain("candidate tests");
    }
  });

  it("L Paired needs predicates pass as NOT EXISTS or a fresh array on both reads", () => {
    const query = "not exists (select 1 from os.fn_needs_unmet(null) m where m.book=j.book_id)";
    for (const predicate of [
      "not exists (select 1 from os.fn_needs_unmet(null) n where n.book = j.book_id)",
      "(j.book_id is null or j.book_id <> all(array(select n.book from os.fn_needs_unmet(null) n)))",
    ]) {
      const first = eligible.replace(query, predicate);
      expect(first).not.toBe(eligible);
      const later = first + " and j.id=candidate";
      const read = (next: string) => inspect(claim, body(candidates(first, next)));
      expect(read(later)).toEqual([]);
      const renamed = later.replace(predicate, predicate.replace(/\bn\b/g, "shortage"));
      expect(read(renamed)).toEqual([]);
      expect(read(renamed.replace("shortage.book", "shortage.tool"))).toContain("candidate tests");
      expect(read(later.replace("n.book", "n.tool"))).toContain("candidate tests");
      expect(read(later.replace("unmet(null)", "unmet(j.book_id)"))).toContain("candidate tests");
    }
  });

  it("L The claim tests the same candidates before and after the job lock", () => {
    const check = (sql: string) => inspect(claim, body(sql));
    const later = eligible.replace("where ", "where j.id=candidate and ");
    expect(check(candidates(eligible, later))).toEqual([]);
    expect(check(candidates(eligible, later.replaceAll("j.", "a.").replace("jobs j", "jobs a")))).toEqual([]);
    const workers = "with workers as (select a.id from os.agents a join os.principals p on p.agent_id=a.id where a.status='active') ";
    const test = " and case when p.agent_id is not null then p.agent_id in (select w.id from workers w) else true end";
    const first = workers + "select j.id " + eligible + test + " group by j.id;";
    const second = workers + ", first_part as (select p.id " + later + test + " order by p.id) select * from first_part;";
    expect(check(first + lock + second)).toEqual([]);
    expect(check(first + lock + second.replace("active", "suspended"))).toContain("candidate tests");
    expect(check(first.replace("a.id from os.agents", "a.seat_role_id from os.agents") + lock + second)).toContain("candidate tests");
    const once = "select array_agg(book) into absent from os.fn_needs_unmet(null);";
    const array = eligible.replace("not exists (select 1 from os.fn_needs_unmet(null) m where m.book=j.book_id)",
      "(j.book_id is null or j.book_id <> all(absent))");
    const cached = once + candidates(array, array + " and j.id=candidate");
    expect(check(cached)).toContain("candidate tests");
    expect(check(cached.replace(lock, lock + once))).toEqual([]);
    for (const target of spellings("fn_needs_unmet")) {
      expect(check(candidates(eligible, later).replaceAll("os.fn_needs_unmet", target))).toEqual([]);
    }
    for (const bad of [eligible.replace("working", "waiting"), eligible.replace("ready", "waiting"),
      eligible.replace("p.lane=run_claim.lane", "true"), eligible.replace("p.job_id=j.id", "true"),
      eligible.replace("done", "failed"), eligible.replace("m.book=j.book_id", "true"),
      eligible.replace("j.book_id", "j.id"), eligible.replace("not exists", "exists")]) {
      expect(check(candidates(eligible, bad)), bad).toContain("candidate tests");
      expect(check(candidates(bad, eligible)), bad).toContain("candidate tests");
    }
    for (const bad of [candidates(eligible, later).replace(lock, ""), candidates(eligible, ""),
      candidates("", later), candidates(eligible, later).replaceAll("os.fn_needs_unmet", "other.fn_needs_unmet"),
      candidates(eligible, later).replaceAll("j.book_id", "j.id"), "perform $s$" + candidates(eligible, later) + "$s$;"]) {
      expect(check(bad)).toContain("candidate tests");
    }
  });

  it("L Card and recall join the in-force proposal by id, the card in one reading", () => {
    for (const [file, original] of [[card, examples.get(card)!], [recall, examples.get(recall)!]]) {
      const check = (s: string) => inspect(file, body(original.replace(joinRows, s)));
      for (const table of spellings("memory_proposals")) for (const reader of spellings("fn_memory_in_force")) {
        const from = "select f.kind,p.headline into r from " + reader + "(c,u,null,null) f join " + table + " p on ";
        for (const good of ["f.proposal=p.id", "p.id=(f.proposal)", "(p.id,p.kind)=(f.proposal,f.kind)",
          "ROW(f.kind,f.proposal) is not distinct from ROW(p.kind,p.id)"]) {
          expect(check(from + good + ";"), from + good).toEqual([]);
        }
        for (const bad of ["p.kind=f.kind and p.key=f.key", "p.id=q.proposal", "p.id=f.key",
          "p.id=coalesce(f.proposal,p.id)", "(p.id,p.kind)=(f.kind,f.proposal)", "true /* p.id=f.proposal */"]) {
          expect(check(from + bad + ";"), from + bad).toContain("proposal join");
        }
      }
      expect(check("with live as (select * from os.fn_memory_in_force(c,u,null,null)) " +
        "select * from live v join os.memory_proposals p on v.proposal=p.id;")).toEqual([]);
      for (const wrong of [joinRows.replace("fn_memory_in_force", "fn_memory_last"), "perform '" + joinRows + "';",
        joinRows + "perform 1 from os.memory_proposals p where p.kind=k;"]) expect(check(wrong)).toContain("proposal join");
    }
    const split = "select f.proposal, f.kind into r from os.fn_memory_in_force(c,u,null,null) f;" +
      "perform 1 from os.memory_proposals p where p.id=r.proposal;";
    expect(inspect(recall, body(lock + ask + split + insert("memory_reads"), "r record;"))).toEqual([]);
    for (const bad of [split, joinRows + joinRows, "", joinRows + "perform 1 from os.memory_proposals p where p.id=f.proposal;"]) {
      expect(inspect(card, body(bad))).toContain("one in-force reading");
    }
  });

  it("L Only five proposal readers, one writer for each memory table and no new scope comparison", () => {
    for (const table of spellings("memory_proposals")) {
      for (const s of ["perform * from " + table + ";", "declare r " + table + "%rowtype;",
        "declare r " + table + ";", "perform $s$select 1 from " + table + "$s$;"]) {
        for (const f of [extra, open, part, claim, force]) expect(inspect(f, body(s))).toContain("reader");
        for (const f of [propose, decide, recall, last, card]) expect(inspect(f, body(s))).not.toContain("reader");
      }
    }
    for (const [table, writer] of [["memory_proposals", propose], ["memory_decisions", decide],
      ["memory_entries", decide], ["memory_reads", recall]]) {
      const original = examples.get(writer)!;
      expect(inspect(writer, body(original.replace(insert(table), "")))).toContain("missing " + table);
      for (const t of spellings(table)) {
        const row = "insert into " + t + " default values;";
        expect(inspect(writer, body(original.replace(insert(table), row)))).toEqual([]);
        for (const s of [row, "merge into only (" + t + ") t using u on true when not matched then insert values (1);",
          "update only " + t + " set a=1;", "delete from " + t + ";", "copy " + t + " from stdin;",
          "truncate other.rows, " + t + ";"]) {
          for (const file of [extra, card, open, schema]) expect(inspect(file, body(s))).toContain("writer " + table);
        }
      }
    }
    for (const suffix of ["where e.client_id=client", "where e.scope_id=coalesce(client,company)",
      "where coalesce(e.client_id,e.company_id)=p.scope_id", "where (e.kind,e.company_id)=(p.kind,p.company_id)",
      "where ROW(p.client_id,p.kind) is not distinct from ROW(e.client_id,e.kind)",
      "join os.jobs j using (company_id)", "join os.jobs j using (kind,client_id)"]) {
      const second = "perform 1 from os.memory_entries e " + suffix + ";";
      expect(inspect(card, body(joinRows + second)), suffix).toContain("second scope");
      expect(inspect(last, body(boundary + second))).toEqual([]);
    }
    expect(inspect(last, body(boundary.replace("is not distinct from", "=")))).toContain("scope");
    for (const f of [propose, decide, force]) expect(inspect(f, body(examples.get(f)!.replace(latest, "")))).toContain("last");
  });

  it("L Memory still checks its kept texts and guards, declarations and row locks pass", () => {
    const row = "select * into r from os.memory_proposals where id=proposal for no key update;";
    const owner = "perform 1 from os.clients c where c.id=r.client_id for no key update;";
    for (const type of ["os.memory_proposals%rowtype", "os.memory_proposals"]) {
      for (const file of [decide, recall, propose, card]) {
        const sample = examples.get(file)!.replace(authority, authority + row + owner);
        expect(inspect(file, body(sample, "r " + type + ";"))).toEqual([]);
      }
    }
    for (const [file, field] of [[propose, "key"], [propose, "headline"], [propose, "body"], [decide, "reason"]]) {
      const check = (s: string) => inspect(file, body(examples.get(file)!.replace(net(field), s)));
      for (const fn of spellings("fn_looks_secret")) {
        expect(check("perform " + fn + "(" + field + ");")).toEqual([]);
        expect(check("perform " + fn + "(p." + field + ");")).toContain("net " + field);
      }
      expect(check("/* " + net(field) + " */")).toContain("net " + field);
    }
    for (const file of [propose, recall]) {
      const check = (s: string) => inspect(file, body(examples.get(file)!.replace(lock + ask, s)));
      expect(check(ask + lock)).toContain("job lock");
      expect(check(lock)).toContain("missing run check");
      expect(check(lock + row + ask)).toContain("early memory");
    }
    expect(inspect(decide, body(examples.get(decide)!.replace(authority, "")))).toContain("decider");
  });

  it("L Built SQL fails closed, a formatted diagnostic passes", () => {
    const diagnostic = "raise exception using message=pg_catalog.format('bad %s','shape');";
    for (const file of [open, card, part, claim]) {
      expect(inspect(file, body(examples.get(file)! + diagnostic))).toEqual([]);
      for (const s of ["execute built;", "perform pg_catalog.format('bad %s','shape');",
        "perform ts_stat('x');", "perform query_to_xml('x');", 'insert into U&"os".jobs default values;']) {
        expect(inspect(file, body(examples.get(file)! + s))).toContain("unresolved");
      }
    }
  });

  it("L Real chain files have the sole creators, givers, memory readers and paired candidate tests", () => {
    const root = join(import.meta.dirname, "../../../db");
    const files = new Map<string, string>();
    for (const dir of ["schema", "functions", "reference"]) for (const name of readdirSync(join(root, dir)).sort()) {
      const file = dir + "/" + name;
      if (name.endsWith(".sql") || required.includes(file)) files.set(file, readFileSync(join(root, file), "utf8"));
    }
    expect(review(files)).toEqual({ missing: [], issues: [] });
    checkFirstParts(files);
  });
});
