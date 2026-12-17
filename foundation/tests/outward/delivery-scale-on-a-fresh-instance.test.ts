import type { Client } from "pg";
import { describe, expect } from "vitest";
import { rpc, signIn } from "../artifacts/fixtures/world.ts";
import { add, asOwner, channel, deal, source, use, type Scene } from "../birth/fixtures/scene.ts";
import { scene } from "../birth/fixtures/screened.ts";
import { write } from "../desk/fixtures/desk.ts";
import { status } from "../halal/fixtures/answers.ts";
import { blocked } from "../halal/fixtures/gate.ts";
import { transaction } from "../memory/fixtures/doors.ts";
import { instance } from "../runs/fixtures/instance.ts";
import { call, one, scalar, take } from "../runs/fixtures/stage.ts";
import { answer, dispatch } from "./fixtures/authority.ts";
import { clearReader, decide, delivery, readDelivery, request, sweep, type Proposal } from "./fixtures/delivery.ts";
import { install } from "./fixtures/delivery-site.ts";
import { submit } from "./cases/delivery-story.ts";

const size = 200_000;
const width = 40;
const elapsed = (start: number) => +(performance.now() - start).toFixed(2);

// 22 allows at most forty current decisions. Build all 200,000 revisions
// through the engine, keeping forty live lines. Finish before the first slice.
async function history(w: Scene, job: string, run: string) {
  const first = await write(w, run, { kind: "decision", headline: "First" });
  const sql = `select os.desk_write($1,gen_random_uuid(),'decision',null,'Review',null,
    case when n>=$3::int then n-$3::int+$2::int end,false,null,null,null) number
    from generate_series($4::int,$5::int) n`;
  for (let from = 1; from < size; from += 1000) {
    const through = Math.min(size - 1, from + 999);
    const batch = await w.engine.query(sql, [run, first, width, from, through]);
    expect(batch.rowCount).toBe(through - from + 1);
    expect(batch.rows.at(-1)?.number).toBe(first + through);
  }
  await w.owner.query("analyze os.desk_entries; analyze os.desk_inputs; analyze os.artifacts");
  expect(await one(w.reader, `select count(*)::int total,count(*) filter(where s.number is null)::int standing
    from os.desk_entries e left join os.desk_entries s on s.job_id=e.job_id and s.replaces=e.number
    where e.job_id=$1 and e.kind='decision'`, [job])).toEqual({ total: size, standing: width });
  return first;
}

// Include executor work inside definer functions. An outer EXPLAIN by itself
// would conceal a complete history walk for each of the forty standing lines.
async function visits(c: Client) {
  const { n } = await one(c, `select pg_stat_get_xact_tuples_returned('os.desk_entries'::regclass)
    + coalesce(sum(pg_stat_get_xact_tuples_returned(indexrelid)),0) n
    from pg_index where indrelid='os.desk_entries'::regclass`);
  return Number(n);
}

async function trial(c: Client, label: string, query: ReturnType<typeof call>, job?: string) {
  await transaction(c, async () => {
    if (job) await one(c, "select id from os.jobs where id=$1 for no key update", [job]);
    const baseline = await visits(c);
    const plan = (await one(c, "explain (analyze,buffers,format json) " + query[0], query[1]))["QUERY PLAN"][0];
    const reads = await visits(c) - baseline;
    const root = plan.Plan;
    console.log(JSON.stringify({ label, reads, ms: plan["Execution Time"], rows: root["Actual Rows"],
      hits: root["Shared Hit Blocks"], temp: root["Temp Written Blocks"] }));
    expect(root["Actual Rows"]).toBeGreaterThan(0);
    expect(reads).toBeGreaterThan(0);
    // Allow multiple set operations but not even one full walk per standing fact.
    expect(reads).toBeLessThan(size * width);
  });
}

async function timeout(w: Scene, q: Proposal) {
  await transaction(w.owner, async () => {
    const { pid } = await one(w.owner,
      "select pg_backend_pid() pid from os.jobs where id=$1 for no key update", [q.job]);
    const start = performance.now();
    const waiting = rpc("action_decide", answer(q));
    await blocked(w, pid, "os.jobs");
    const failed = await waiting;
    const ms = elapsed(start);
    expect(failed.status).toBeGreaterThanOrEqual(400);
    expect(failed.body).toMatchObject({ code: "57014", message: "canceling statement due to statement timeout" });
    expect(ms).toBeGreaterThanOrEqual(7900);
    console.log(JSON.stringify({ authenticated_timeout_ms: ms }));
  });
  expect(await one(w.reader, `select (select count(*)::int from os.releases where request_id=$1) decisions,
    (select count(*)::int from os.outbox where request_id=$1) queued,
    (select count(*)::int from os.events where job_id=$2 and type='release.answered') events,
    (select count(*)::int from os.desk_entries where job_id=$2 and kind='answer') letters`,
  [q.request, q.job])).toEqual({ decisions: 0, queued: 0, events: 0, letters: 1 });
}

async function large(w: Scene) {
  const d = await readDelivery(w);
  await clearReader(w, d);
  d.run = await take(w, d.part);
  const setup = performance.now();
  const first = await history(w, d.job, d.run);
  console.log(JSON.stringify({ setup_ms: elapsed(setup), decisions: size, live: width }));
  const reading = call("desk_read", d.run, 24_000);
  await trial(w.engine, "slice", reading);
  const { rows } = await w.engine.query(...reading);
  expect(rows.filter(r => r.section === "decision").map(r => r.entry))
    .toEqual(Array.from({ length: width }, (_, i) => first + size - width + i));
  d.slice = rows[0].slice_key;
  expect(d.slice).toEqual(expect.any(String));
  expect(rows.every(row => row.slice_key === d.slice && row.desk_at === first + size - 1)).toBe(true);
  await trial(w.engine, "submission", submit(d));
  const q = await request(w, d);
  await timeout(w, q);
  const start = performance.now();
  await decide(q);
  console.log(JSON.stringify({ authenticated_decision_ms: elapsed(start) }));
  await trial(w.owner, "dispatch", call("fn_action_eligibility", q.request, "dispatch"), q.job);
  expect(await dispatch(w, q.job, q.request)).toBe("eligible");
  await sweep(w);
  expect(await dispatch(w, q.job, q.request)).toBe("eligible");
  expect(await one(w.reader, `select r.decided_by,r.approved,r.entry from os.releases r
    join os.outbox o using(request_id) where request_id=$1`, [q.request]))
    .toEqual({ decided_by: w.ceo, approved: true, entry: first + size });
}

async function held(w: Scene, jobs: string[], body: () => Promise<void>): Promise<void> {
  const [next, ...rest] = jobs;
  if (!next) return body();
  await asOwner(c => transaction(c, async () => {
    await one(c, "select id from os.jobs where id=$1 for no key update", [next]);
    await held(w, rest, body);
  }));
}

async function contention(w: Scene) {
  const profile = await install(w);
  const healthy: string[] = [];
  const busy: Proposal[] = [];
  const channels: string[] = [];
  for (let i = 0; i < 45; i++) {
    const other = { ...w, channel: await channel(w), deal: await deal(w) };
    other.source = await source(other);
    other.use = await use(other, null);
    const q = await request(other, await delivery(other, { profile }));
    await decide(q);
    await sweep(w);
    if (i < 32) healthy.push(q.request);
    else {
      busy.push(q);
      channels.push(other.channel);
    }
  }
  const last = busy.pop()!;
  expect((await w.owner.query(`update os.channels set platform_ref='new-'||platform_ref
    where id=any($1::uuid[])`, [channels])).rowCount).toBe(busy.length + 1);
  await w.owner.query("analyze os.action_requests; analyze os.outbox; analyze os.jobs; analyze os.parts");
  const kept = async () => expect(await one(w.reader, `select count(*)::int n from os.outbox o
    join os.action_requests a on a.id=o.request_id join os.parts p on p.request_id=a.id
    left join os.action_voids v on v.request_id=a.id where o.request_id=any($1::uuid[])
    and p.status='waiting' and v.request_id is null`, [healthy])).toEqual({ n: healthy.length });
  const started = performance.now();
  await held(w, busy.map(q => q.job), async () => {
    await w.engine.query("set statement_timeout='2s'");
    try {
      for (let i = 0; i < 25; i++) expect((await one(w.engine, ...call("needs_sweep"))).answer).toBe("again");
    } finally { await w.engine.query("set statement_timeout='12s'"); }
    expect(await one(w.reader, `select request_id,reason from os.action_voids
      where request_id=any($1::uuid[])`, [[last.request, ...busy.map(q => q.request)]]))
      .toEqual({ request_id: last.request, reason: "authority" });
    await kept();
  });
  const heldMs = elapsed(started);
  await sweep(w);
  await kept();
  await status(w, last.job, "working");
  expect(await one(w.reader, `select count(*)::int progressed from os.action_voids v
    join os.action_requests a on a.id=v.request_id join os.parts p on p.id=a.part_id
    where v.request_id=any($1::uuid[]) and v.reason='authority' and p.request_id is null and p.status='ready'`,
  [[last.request, ...busy.map(q => q.request)]])).toEqual({ progressed: busy.length + 1 });
  expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "nothing", job: null });
  console.log(JSON.stringify({ heldMs, drainedMs: elapsed(started) - heldMs, healthy: healthy.length, busy: busy.length }));
}

describe("piece 27 — history and sustained contention", () => instance((test, sysid) => {
  signIn(test, sysid);
  for (const [label, body] of [["I6 Forty healthy decisions across 200,000 records", large],
    ["I7 An unaffected prefix and twelve held jobs cannot starve the next stale head", contention]] as const) {
    test(label, 600_000, () => scene(async w => {
      w.giver = await add(w, "principals", { kind: "external", contact_id: w.contact });
      await body(w);
    }));
  }
}));
