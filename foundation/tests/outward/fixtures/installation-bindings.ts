import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";

// Compare the local and referenced members in pairs. A second independent
// reference to an equally valid job would not bind that job to this request.
const version = "job_id,artifact,manifest_hash -> artifacts(job_id,number,hash)";
const run = "job_id,part_id,run_id -> runs(job_id,part_id,id)";
const keys: Record<string, string[]> = {
  action_handlers: ["primary key(slug)"],
  action_rules: ["primary key(effect,revision)"],
  action_requests: [
    "primary key(id)", "unique(number)", "unique(run_id)", "unique(job_id,part_id,id)",
    "unique(id,action_hash,class)", "unique(id,action_hash,class,handler)",
    "unique nulls not distinct(effect,line,previous)", "unique(effect,line,id)",
    "effect,line,previous -> action_requests(effect,line,id)",
    "effect,rule_revision,class -> action_rules(effect,revision,class)",
    "handler -> action_handlers(slug)", run, version,
    "requested_by -> principals(id)", "company_id,job_id -> jobs(company_id,id)",
    "job_id,client_id -> jobs(id,client_id)", "job_id,deal_id -> job_births(job_id,deal_id)",
    "company_id,use_id -> channel_uses(company_id,id)", "use_id,channel_id -> channel_uses(id,channel_id)",
    "authority_id,client_id -> contact_authorities(id,relationship_id)",
    "authority_id,contact_id,party_id -> contact_authorities(id,contact_id,party_id)",
    "job_id,part_id,run_id,slice_id -> desk_reads(job_id,part_id,run_id,id)",
    "outbox_id -> outbox(request_id) deferred",
  ],
  releases: [
    "primary key(request_id)", "unique(request_id,approved)", version, "decided_by -> principals(id)",
    "request_id,job_id,artifact,manifest_hash,action_hash,class -> action_requests(id,job_id,artifact,manifest_hash,action_hash,class)",
    "outbox_id -> outbox(request_id) deferred", "job_id,entry -> desk_entries(job_id,number) deferred",
  ],
  outbox: ["primary key(request_id)", "unique(number)", "unique(request_id,action_hash,class)",
    "request_id,action_hash,class,handler -> action_requests(id,action_hash,class,handler)",
    "release_id,approved -> releases(request_id,approved)"],
  action_voids: ["primary key(request_id)", "request_id -> action_requests(id)"],
  delivery_receipts: [
    "primary key(request_id)", "unique(receipt_id)", "request_id,action_hash,class -> outbox(request_id,action_hash,class)",
    "request_id,job_id,part_id,artifact,manifest_hash,action_hash -> action_requests(id,job_id,part_id,artifact,manifest_hash,action_hash)",
  ],
  delivery_reads: [run, version], delivery_faults: ["primary key(run_id)", run, version],
  desk_reads: ["unique(job_id,part_id,run_id,id)", "unique(slice_key)"],
  screenings: ["unique(run_id)", version],
  delivery_accounts: ["primary key(company_id,client_id)"],
  job_completion_terms: ["primary key(job_id)"], job_completions: ["primary key(job_id)"],
  program_inputs: ["primary key(job_id,spec,purpose)"], program_executions: ["primary key(call_id)"],
};

export async function bindings(c: Client) {
  await c.query("set search_path = pg_catalog, pg_temp");
  for (const [table, required] of Object.entries(keys)) {
    const rows = await columnOf(c, `select pg_get_constraintdef(oid) from pg_constraint
      where conrelid=$1::regclass and contype in ('f','p','u') and convalidated`, ["os." + table]);
    const found = rows.map(s => s.toLowerCase().replaceAll('"', "").replace(/^foreign key \((.*?)\) references os\./, "$1 -> ")
      .replaceAll(" (", "(").replaceAll(", ", ",").replace(" on delete restrict", "")
      .replace(" deferrable initially deferred", " deferred"));
    expect(found, table).toEqual(expect.arrayContaining(required));
  }

  for (const [child, parent, fields] of [
    ["action_requests", "screenings", ["screening_id","job_id","artifact","manifest_hash","ruling_at"]],
    ["screenings", "delivery_reads", ["job_id","part_id","artifact","manifest_hash","ruling_at"]],
    ["parts", "action_requests", ["id","job_id","request_id"]],
    ["asks", "delivery_receipts", ["sending","job_id","part_id"]],
  ] as const) {
    const { rows } = await c.query(`select array(select attname::text from pg_attribute where attrelid=k.conrelid
      and attnum=any(k.conkey)) as fields from pg_constraint k where conrelid=$1::regclass and confrelid=$2::regclass
      and contype='f' and confdeltype='r' and convalidated`, ["os." + child, "os." + parent]);
    expect(rows, child + " to " + parent).toContainEqual({ fields: expect.arrayContaining([...fields]) });
  }

  for (const [table, prefix] of [
    ["desk_reads","run_id,what,id"], ["action_requests","job_id,number"],
    ["action_requests","job_id,artifact,manifest_hash,contact_id"],
    ["delivery_reads","job_id,artifact,ordinal"], ["delivery_faults","job_id,artifact,ordinal"],
  ]) {
    const indexes = await columnOf(c, `select array_to_string(array(select a.attname from unnest(i.indkey)
        with ordinality as x(n,ord) join pg_attribute a on a.attrelid=i.indrelid and a.attnum=x.n
        where x.ord<=i.indnkeyatts order by x.ord),',')
      from pg_index i where i.indrelid=$1::regclass and i.indisvalid and i.indisready and i.indislive
      and i.indexprs is null`, ["os." + table]);
    expect(indexes.some(i => (i + ",").startsWith(prefix + ",")), table + " " + prefix).toBe(true);
  }

  for (const table of ["action_requests","outbox"]) {
    expect(await columnOf(c, `select attname from pg_attribute where attrelid=$1::regclass and attidentity<>''
      and attnotnull and atttypid='bigint'::regtype`, ["os." + table])).toEqual(["number"]);
  }
}
