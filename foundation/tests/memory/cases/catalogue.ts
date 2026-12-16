import { expect } from "vitest";
import { one, stage } from "../../runs/fixtures/stage.ts";
import { tables, type Step } from "../fixtures/doors.ts";

const fields = {
  memory_kinds: "slug:text about:text front:bool store:text",
  memory_proposals: "id:uuid job_id:uuid part_id:uuid run_id:uuid request_id:uuid proposed_by:uuid company_id:uuid " +
    "client_id:uuid? own:bool* about:text* kind:text front:bool key:text base:int4 replaces:int4 withdraws:bool headline:text body:text? " +
    "origin:text evidence:int4 proposed_at:timestamptz scope_id:uuid*",
  memory_decisions: "proposal_id:uuid proposed_by:uuid accepted:bool decided_by:uuid reason:text? decided_at:timestamptz entry_id:uuid*",
  memory_entries: "proposal_id:uuid accepted:bool company_id:uuid client_id:uuid? scope_id:uuid* kind:text key:text base:int4 version:int4 before:int4*",
  memory_reads: "id:int8! job_id:uuid part_id:uuid run_id:uuid what:text proposal_id:uuid? entries:int4 characters:int4 read_at:timestamptz",
};
const names = Object.keys(fields).map(t => "os." + t);
const keys = [
  "memory_kinds PRIMARY KEY (slug)",
  "memory_kinds_about_key UNIQUE (slug, about, front)",
  "memory_proposals PRIMARY KEY (id)",
  "memory_proposals_run_fkey (job_id, part_id, run_id) REFERENCES os.runs(job_id, part_id, id)",
  "memory_proposals_request_key UNIQUE (job_id, request_id)",
  "memory_proposals_actor_fkey (proposed_by) REFERENCES os.principals(id)",
  "memory_proposals_job_fkey (company_id, job_id) REFERENCES os.jobs(company_id, id)",
  "memory_proposals_job_client_fkey (job_id, client_id) REFERENCES os.jobs(id, client_id)",
  "memory_proposals_job_own_fkey (job_id, own) REFERENCES os.jobs(id, own)",
  "memory_proposals_kind_fkey (kind, about, front) REFERENCES os.memory_kinds(slug, about, front)",
  "memory_proposals_evidence_fkey (job_id, evidence) REFERENCES os.desk_entries(job_id, number)",
  "memory_proposals_proposer_key UNIQUE (id, proposed_by)",
  "memory_proposals_place_key UNIQUE (id, company_id, scope_id, kind, key, base)",
  "memory_proposals_client_key UNIQUE (id, client_id)",
  "memory_decisions PRIMARY KEY (proposal_id)",
  "memory_decisions_proposal_fkey (proposal_id, proposed_by) REFERENCES os.memory_proposals(id, proposed_by)",
  "memory_decisions_actor_fkey (decided_by) REFERENCES os.principals(id)",
  "memory_decisions_accepted_key UNIQUE (proposal_id, accepted)",
  "memory_decisions_entry_fkey (entry_id) REFERENCES os.memory_entries(proposal_id)",
  "memory_entries PRIMARY KEY (proposal_id)",
  "memory_entries_decision_fkey (proposal_id, accepted) REFERENCES os.memory_decisions(proposal_id, accepted)",
  "memory_entries_place_fkey (proposal_id, company_id, scope_id, kind, key, base) REFERENCES os.memory_proposals(id, company_id, scope_id, kind, key, base)",
  "memory_entries_client_fkey (proposal_id, client_id) REFERENCES os.memory_proposals(id, client_id)",
  "memory_entries_before_fkey (scope_id, kind, key, before) REFERENCES os.memory_entries(scope_id, kind, key, version)",
  "memory_entries_version_key UNIQUE (scope_id, kind, key, version)",
  "memory_reads PRIMARY KEY (id)",
  "memory_reads_run_fkey (job_id, part_id, run_id) REFERENCES os.runs(job_id, part_id, id)",
  "memory_reads_entry_fkey (proposal_id) REFERENCES os.memory_entries(proposal_id)",
];

// Vary every nullable input independently, including invalid shapes. Generated
// fields are present as well so checks expressed in terms of them are exercised.
const grids = {
  memory_kinds: "select 'fact'::text slug,'client'::text about,false front,'plain'::text store",
  memory_proposals: `select gen_random_uuid() id,gen_random_uuid() job_id,gen_random_uuid() part_id,
    gen_random_uuid() run_id,gen_random_uuid() request_id,gen_random_uuid() proposed_by,gen_random_uuid() company_id,
    client_id,client_id is null as own,case when client_id is null then 'company' else 'client' end about,
    'client-fact'::text kind,front,key,base,replaces,withdraws,'A'::text headline,body,'inside'::text origin,
    1 evidence,now() proposed_at,gen_random_uuid() scope_id
    from (values(null::uuid),(gen_random_uuid())) c(client_id)
    cross join (values(null::text),(''),('body')) b(body)
    cross join (values(true),(false)) w(withdraws) cross join (values(0),(1)) v(base)
    cross join (values(true),(false)) f(front) cross join (values('main'),('a')) k(key)
    cross join (values(0),(1),(2)) r(replaces)`,
  memory_decisions: `select id proposal_id,gen_random_uuid() proposed_by,accepted,gen_random_uuid() decided_by,
    reason,now() decided_at,case when accepted then id end as entry_id
    from (values(null::text),(''),('word')) r(reason) cross join (values(true),(false)) a(accepted)
    cross join (select gen_random_uuid() id) n`,
  memory_entries: `select gen_random_uuid() proposal_id,true accepted,gen_random_uuid() company_id,
    client_id,gen_random_uuid() scope_id,'client-fact'::text kind,'a'::text key,base,base+1 as version,
    nullif(base,0) as before from (values(null::uuid),(gen_random_uuid())) c(client_id)
    cross join (values(0),(1)) v(base)`,
  memory_reads: `select 1::bigint id,gen_random_uuid() job_id,gen_random_uuid() part_id,gen_random_uuid() run_id,
    what,proposal_id,entries,characters,now() read_at from (values('entry'),('list'),('other')) w(what)
    cross join (values(null::uuid),(gen_random_uuid())) p(proposal_id)
    cross join (values(-1),(0),(1),(50),(51)) n(entries) cross join (values(-1),(0),(1)) c(characters)`,
};

export function catalogue(test: Step) {
  test("T Vocabulary after the reference pass, columns and keepers", 30_000, () => stage(async w => {
    const words = await w.reader.query("select slug,about,front,store from os.memory_kinds order by slug collate \"C\"");
    expect(words.rows).toEqual([
      { slug: "client-brand", about: "client", front: true, store: "plain" },
      { slug: "client-dislikes", about: "client", front: true, store: "plain" },
      { slug: "client-fact", about: "client", front: false, store: "plain" },
      { slug: "client-identity", about: "client", front: true, store: "plain" },
      { slug: "client-language", about: "client", front: true, store: "plain" },
      { slug: "client-likes", about: "client", front: true, store: "plain" },
      { slug: "client-material", about: "client", front: false, store: "plain" },
      { slug: "company-fact", about: "company", front: false, store: "plain" },
    ]);
    const result = await w.reader.query(`select c.relname||'.'||a.attname||':'||t.typname||
      case when a.attgenerated='s' then '*' when a.attidentity<>'' then '!'
        when a.attnotnull then '' else '?' end as field,
      c.relname='memory_proposals' and a.attgenerated='' and (a.atthasdef or a.attidentity<>'') forbidden_default
      from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_type t on t.oid=a.atttypid
      where c.oid=any($1::regclass[]) and a.attnum>0 and not a.attisdropped and c.relkind='r'
      and c.relowner='os_owner'::regrole and t.typnamespace='pg_catalog'::regnamespace and a.atttypmod=-1`, [names]);
    expect(result.rows.filter(r => r.forbidden_default)).toEqual([]);
    expect(result.rows.map(r => r.field).sort()).toEqual(Object.entries(fields)
      .flatMap(([t, text]) => text.split(" ").map(f => t + "." + f)).sort());
    const kept = await w.reader.query(`select c.relname,bit_or(t.tgtype::int) operations from pg_trigger t
      join pg_class c on c.oid=t.tgrelid where c.oid=any($1::regclass[]) and t.tgfoid='os.fn_keep()'::regprocedure
      and t.tgenabled='A' and t.tgqual is null and t.tgattr=''::int2vector and (t.tgtype & 3)=2 group by c.relname`, [names]);
    expect(kept.rows.filter(r => r.operations === 58).map(r => r.relname).sort()).toEqual([...tables].sort());
  }));

  test("T Named unique and foreign keys, delete restrictions and the deferred link", 30_000, () => stage(async w => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const { rows } = await w.reader.query(`select t.relname tab,c.conname,c.contype,c.convalidated,c.condeferrable,c.condeferred,
      c.contype<>'f' or c.confdeltype='r' restricted,pg_get_constraintdef(c.oid) def
      from pg_constraint c join pg_class t on t.oid=c.conrelid
      where c.conrelid=any($1::regclass[]) and c.contype in ('f','p','u')`, [names]);
    for (const row of rows) {
      expect(row.convalidated && row.restricted, row.conname).toBe(true);
      if (row.conname === "memory_decisions_entry_fkey") expect(row.condeferrable && row.condeferred).toBe(true);
    }
    const lines = rows.map(r => (r.contype === "p" ? r.tab : r.conname) + " " +
      r.def.replaceAll('"', "").replace(/^FOREIGN KEY /, "").split(/ ON | DEFERRABLE/)[0]);
    expect(lines.sort()).toEqual([...keys].sort());
  }));

  test("T No check answers unknown for any nullable combination", 30_000, () => stage(async w => {
    for (const [table, grid] of Object.entries(grids)) {
      const checks = await w.reader.query(`select conname,convalidated,pg_get_expr(conbin,conrelid) expression
        from pg_constraint where conrelid=$1::regclass and contype='c'`, ["os." + table]);
      expect(checks.rows.length).toBeGreaterThan(0);
      for (const { conname, convalidated, expression } of checks.rows) {
        expect(convalidated, conname).toBe(true);
        expect(await one(w.reader, "select count(*)::int n from (" + grid + ") " + table +
          " where (" + expression + ") is unknown"), conname).toEqual({ n: 0 });
      }
    }
  }));
}
