// Pre-implementation baseline. No release, digest or delivery logic exists on 0022.
import { describe, expect } from "vitest";
import { instance } from "../../../../../../foundation/tests/runs/fixtures/instance.ts";
import { call, one, scalar, take } from "../../../../../../foundation/tests/runs/fixtures/stage.ts";
import { add, asOwner, deal, type Scene } from "../../../../../../foundation/tests/birth/fixtures/scene.ts";
import { scene } from "../../../../../../foundation/tests/birth/fixtures/screened.ts";
import { pair, respond, sentBack } from "../../../../../../foundation/tests/artifacts/fixtures/decision.ts";
import { ask, gate, open, signIn } from "../../../../../../foundation/tests/artifacts/fixtures/world.ts";
import { work } from "../../../../../../foundation/tests/artifacts/fixtures/versions.ts";
import { status } from "../../../../../../foundation/tests/halal/fixtures/answers.ts";
import { write } from "../../../../../../foundation/tests/desk/fixtures/desk.ts";
import { withoutWaiting } from "../../../../../../foundation/tests/desk/fixtures/barrier.ts";

async function sample<T>(label: string, count: number, run: () => Promise<T>, check: (result: T) => void,
  rollback?: Scene["engine"]) {
  const ms = [];
  for (let i = 0; i < count; i++) {
    if (rollback) await rollback.query("begin");
    try {
      const start = performance.now();
      const result = await run();
      ms.push(+(performance.now() - start).toFixed(3));
      check(result);
    } finally { if (rollback) await rollback.query("rollback"); }
  }
  console.log(JSON.stringify({ label, ms }));
}

// EXPLAIN of the public function alone hides its inner queries. Use the actual installed
// loop statements independently, with the owner's privileges and the same desk parameters.
async function source(w: Scene, signature: string) {
  const row = await one(w.owner, "select prosrc from pg_proc where oid=$1::regprocedure", [signature]);
  return row.prosrc as string;
}

function section(src: string, start: string, end: string) {
  const a = src.indexOf(start), b = src.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error("0022 statement missing");
  return src.slice(a + start.length, b);
}

// Never print query text, predicates, literals, parameters or returned rows.
async function explain(c: Scene["owner"], label: string, sql: string, args: unknown[] = []) {
  const row = await one(c, "explain (analyze, buffers, format json) " + sql, args);
  const plan = row["QUERY PLAN"][0];
  const fields = ["Node Type", "Join Type", "Relation Name", "Index Name", "Plan Rows", "Actual Rows",
    "Actual Loops", "Actual Total Time", "Rows Removed by Filter", "Shared Hit Blocks", "Shared Read Blocks",
    "Temp Read Blocks", "Temp Written Blocks"];
  function compact(node: Record<string, unknown>): unknown {
    return { ...Object.fromEntries(fields.filter(k => k in node).map(k => [k, node[k]])),
      children: Array.isArray(node.Plans) ? node.Plans.map(compact) : [] };
  }
  console.log(JSON.stringify({ label, planMs: plan["Planning Time"], executeMs: plan["Execution Time"],
    tree: compact(plan.Plan) }));
  return plan.Plan["Actual Rows"] as number;
}

// This separate synthetic company lives only on the disposable instance. Use the
// normal transition guard for active jobs. None of the filler jobs has work to claim.
async function background(w: Scene) {
  const company = await add(w, "companies", { slug: w.id(), name: "Trial", kind: "legal",
    currency: "EUR", jurisdiction: "DE" });
  const result = await w.owner.query(`with jobs as (
    insert into os.jobs(id,company_id,came_through,giver_id,owner_id,job_type_id,book_id,value_tier,priority,status)
    select gen_random_uuid(),$1,'ceo',$2,$3,$4,$5,'normal',0,'received' from generate_series(1,20000)
    returning id,giver_id)
    insert into os.desk_entries(job_id,number,request_id,kind,actor_id,closes,headline,body,written_at)
    select id,1,gen_random_uuid(),'brief',giver_id,false,'Brief','Begin',now() from jobs`,
    [company, w.ceo, w.worker, w.type, w.book]);
  expect(result.rowCount).toBe(20_000);
  for (const [from, to, n] of [["received", "routed", 4_000], ["routed", "working", 2_000]] as const) {
    const moved = await w.owner.query(`select os.job_transition(j.id,$1,$2,null,null)
      from os.jobs j where company_id=$3 and status=$4 limit $5`, [to, w.actor, company, from, n]);
    expect(moved.rowCount).toBe(n);
  }
  return async () => {
    const counts = await one(w.reader, `select count(*)::int total,
      count(*) filter(where status='working')::int working, count(*) filter(where status='routed')::int routed,
      count(*) filter(where status='received')::int received from os.jobs where company_id=$1`, [company]);
    expect(counts).toEqual({ total: 20_000, working: 2_000, routed: 2_000, received: 16_000 });
    console.log(JSON.stringify(counts));
  };
}

async function pending(w: Scene) {
  w.deal = await deal(w);
  const job = await pair(w);
  const { run } = await gate(w, job, "choice");
  const id = await ask(w, run, "choice", [1, 2]);
  await sentBack(w, run);
  await status(w, job, "waiting", "choice");
  return { job, answer: () => respond(w, "choice", id, 1, false) };
}

async function sweeps(w: Scene) {
  const a = await pending(w), b = await pending(w);
  await w.owner.query("analyze os.jobs; analyze os.runs; analyze os.parts; analyze os.asks; analyze os.choices");
  const src = await source(w, "os.needs_sweep()");
  const candidates = section(src, "for candidate in\n", "\n  loop");
  const lock = section(src, "perform ", ";\n    if not found").replace("candidate", "$1::uuid");
  const sweep = (label: string, count: number, answer: string, job: string | null, rollback = false) =>
    sample(label, count, () => w.engine.query(...call("needs_sweep")), ({ rows }) => {
      expect(rows.length).toBe(1);
      expect(rows[0].answer).toBe(answer);
      expect(rows[0].job === job).toBe(true);
    }, rollback ? w.engine : undefined);
  await sweep("no answers", 3, "nothing", null);
  await a.answer();
  expect(await explain(w.owner, "one candidate", candidates)).toBe(1);
  // Same real transition three times. Roll back each trial so the job remains eligible.
  await sweep("uncontended resume before rollback", 3, "resumed", a.job, true);
  await status(w, a.job, "waiting", "choice");
  await asOwner(async observer => {
    const plan = (label: string) => explain(observer, label, "select " + lock, [a.job]);
    expect(await plan("free candidate lock")).toBe(1);
    await withoutWaiting(w, a.job, async () => {
      expect(await plan("busy candidate lock")).toBe(0);
      await sweep("only candidate busy", 3, "again", null);
    });
  });
  await b.answer();
  expect(await explain(w.owner, "two candidates", candidates)).toBe(2);
  await withoutWaiting(w, a.job, async () => {
    await sweep("commit other job while first busy", 1, "resumed", b.job);
    await status(w, b.job, "working");
    await status(w, a.job, "waiting", "choice");
    await sweep("remaining job still busy", 1, "again", null);
  });
  await sweep("commit after unlock", 1, "resumed", a.job);
  await status(w, a.job, "working");
  await sweep("drained", 1, "nothing", null);
}

async function desk(w: Scene) {
  const job = await pair(w);
  const writer = await work(w, job);
  const part = await open(w, job);
  const first = await write(w, writer.run, { kind: "decision" });
  const spec = await scalar(w.engine, "desk_write", writer.run, w.id(), "spec", part, "Join", "Join pages",
    null, false, [first, null, null], [null, null, null], ["Text", "Front", "Back"], [null, 1, 2]);
  const run = await take(w, part);
  const src = await source(w, "os.desk_read(uuid,integer)");
  const query = section(src, "for item in\n", "\n  loop")
    .replaceAll(/\bparent\b/g, "$1::uuid").replaceAll(/\bchild\b/g, "$2::uuid")
    .replaceAll(/\binstructions\b/g, "$3::int").replaceAll(/\bowns_job\b/g, "true")
    .replaceAll(/\bchecking\b/g, "false");
  // Keep the named decision on its own short line. Forty standing decisions
  // span the whole correction history. Replace that input twice, restoring the text.
  let at = Number(spec);
  const next = await write(w, writer.run, { kind: "decision", replaces: first, headline: "Change" });
  const restored = await write(w, writer.run, { kind: "decision", replaces: next });
  expect(restored).toBe(at + 2);
  at = restored;
  const base = at, lines = 39;
  for (const size of [10_000, 50_000, 200_000]) {
    while (at < base + size) {
      const result = await w.owner.query(`insert into os.desk_entries
        (job_id,number,request_id,kind,run_id,from_part_id,actor_id,replaces,closes,headline,written_at)
        select $1,n,gen_random_uuid(),'decision',$2,$3,$4,case when n>$5::int then n-$6::int end,
          false,'Decision',now() from generate_series($7::int,$8::int) n`,
        [job, writer.run, writer.part, w.worker, base + lines, lines, at + 1, at + 10_000]);
      expect(result.rowCount).toBe(10_000);
      at += 10_000;
    }
    await w.owner.query("analyze os.desk_entries; analyze os.desk_inputs; analyze os.artifacts");
    const expected = [restored, ...Array.from({ length: lines }, (_, i) => at - lines + i + 1)];
    await sample("desk_read with " + size + " extra decision records", 10,
      () => w.engine.query(...call("desk_read", run, 24_000)), ({ rows }) => {
        expect(rows.every(r => r.desk_at === at && r.left_out === null)).toBe(true);
        expect(rows.filter(r => r.section === "spec").map(r => r.entry)).toEqual([Number(spec)]);
        expect(rows.filter(r => r.section === "decision").map(r => r.entry)).toEqual(expected);
        expect(rows.filter(r => r.section === "input").map(r => [r.entry, r.artifact, r.latest, r.stands]))
          .toEqual([[first, null, restored, null], [null, 1, null, true], [null, 2, null, true]]);
      });
    const n = await explain(w.owner, "desk_read inner query " + size, query, [job, part, spec]);
    expect(n).toBeGreaterThanOrEqual(45);
  }
}

describe("piece 27 measurements on 0022", () => instance((test, sysid) => {
  signIn(test, sysid);
  test("desk history and sweep progress", 420_000, () => scene(async w => {
    expect((await one(w.reader, "select max(position) as n from os_chain.ledger")).n).toBe(22);
    await w.owner.query("set statement_timeout='60s'");
    w.giver = await add(w, "principals", { kind: "external", contact_id: w.contact });
    const verify = await background(w);
    await verify();
    await desk(w);
    await sweeps(w);
    await verify();
  }));
}));
