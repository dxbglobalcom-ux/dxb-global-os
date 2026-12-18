import type { Client } from "pg";
import { describe, expect } from "vitest";
import { end, signIn } from "../artifacts/fixtures/world.ts";
import { add, bookRow, born, channel, deal, first, own, source, typeRow, use, type Scene } from "../birth/fixtures/scene.ts";
import { clear, scene } from "../birth/fixtures/screened.ts";
import { screen } from "../halal/fixtures/first.ts";
import { transaction } from "../memory/fixtures/doors.ts";
import { instance } from "../runs/fixtures/instance.ts";
import { call, move, one, scalar, take } from "../runs/fixtures/stage.ts";
import { dispatch } from "./fixtures/authority.ts";
import { byRule, install } from "./fixtures/delivery-site.ts";
import { decide, delivery, request, slice, sweep } from "./fixtures/delivery.ts";

const small = 128;
const large = 1024;

// A separate type keeps the live delivery graph unchanged. Each historical
// request goes through a real screen, machine claim, queue and cancellation.
async function probeType(w: Scene) {
  const p = { ...w, type: w.id(), book: w.id() };
  await typeRow(w, p.type);
  await bookRow(p, p.book, 1);
  await first(p, { ...screen, seat_role_id: w.otherSeat });
  await first(p, { place: 2, origin: "class", rule: "test.probe", lane: "machine", seat_role_id: w.seat });
  return p;
}

async function grow(p: Scene, count: number) {
  for (let i = 0; i < count; i++) {
    const job = await born(p, own(p));
    await clear(p, job);
    const run = await take(p, await byRule(p, job, "test.probe"), "machine");
    await scalar(p.engine, "action_request", run, "probe", null, null, await slice(p, run));
    await end(p, run);
    await move(p, "job", job, "cancelled");
  }
}

async function pending(w: Scene, profile: string) {
  const client = { ...w, channel: await channel(w), deal: await deal(w) };
  client.source = await source(client);
  client.use = await use(client, null);
  return { ...await request(client, await delivery(client, { profile })), channel: client.channel };
}

// Count entries visited, including repeated visits and scans inside private
// routines. Reading this backend's counters requires no read grant on the data.
async function visits(c: Client) {
  const row = await one(c, `select pg_stat_get_xact_tuples_returned('os.action_requests'::regclass) heap,
    coalesce(sum(pg_stat_get_xact_tuples_returned(indexrelid)),0) indexes
    from pg_index where indrelid='os.action_requests'::regclass`);
  return { heap: Number(row.heap), indexes: Number(row.indexes) };
}

async function measure(w: Scene, history: number, mode: string, job: string | null) {
  const c = w.engine;
  await c.query("begin");
  try {
    const before = await visits(c);
    const start = performance.now();
    const result = await one(c, ...call("needs_sweep"));
    const ms = +(performance.now() - start).toFixed(2);
    const after = await visits(c);
    const heap = after.heap - before.heap;
    const indexes = after.indexes - before.indexes;
    const reads = heap + indexes;
    console.log(JSON.stringify({ history, live: 2, mode, heap, indexes, reads, ms }));
    expect(result).toEqual({ answer: job ? "again" : "nothing", job });
    expect(reads).toBeGreaterThan(0);
    await c.query("commit");
    return reads;
  } catch (error) {
    await c.query("rollback");
    throw error;
  }
}

async function trial(w: Scene, profile: string, history: number, priorDeliveries: number) {
  const held = await pending(w, profile);
  const later = await pending(w, profile);
  await decide(later);
  await sweep(w);
  await w.owner.query(`analyze os.jobs; analyze os.parts; analyze os.action_requests;
    analyze os.action_voids; analyze os.releases; analyze os.outbox`);
  expect(await one(w.reader, `select count(*)::int requests,count(distinct a.job_id)::int jobs,
    count(*) filter(where j.status='cancelled' and v.reason='job' and a.effect='probe' and o.approved is null
      and o.request_id=a.id)::int probes,
    count(*) filter(where j.status='cancelled' and v.reason='authority' and a.effect='delivery')::int previous
    from os.action_requests a join os.jobs j on j.id=a.job_id left join os.action_voids v on v.request_id=a.id
    left join os.outbox o on o.request_id=a.id`)).toEqual({ requests: history + 2, jobs: history + 2,
    probes: history - priorDeliveries, previous: priorDeliveries });
  const ids = [held.request, later.request];
  const frontier = async () => (await w.reader.query(`select a.id,j.status,p.status as part,p.request_id,v.reason
    from os.action_requests a join os.jobs j on j.id=a.job_id join os.parts p on p.id=a.part_id
    left join os.action_voids v on v.request_id=a.id where a.id=any($1::uuid[]) order by a.number`, [ids])).rows;
  const waiting = { id: held.request, status: "waiting", part: "waiting", request_id: held.request, reason: null };
  const queued = { id: later.request, status: "working", part: "waiting", request_id: later.request, reason: null };
  expect(await frontier()).toEqual([waiting, queued]);
  const normal = await measure(w, history, "normal", null);
  expect(await frontier()).toEqual([waiting, queued]);
  expect(await dispatch(w, later.job, later.request)).toBe("eligible");

  expect((await w.owner.query(`update os.channels set platform_ref='changed-'||platform_ref
    where id=any($1::uuid[])`, [[held.channel, later.channel]])).rowCount).toBe(2);
  const returned = { ...queued, reason: "authority", part: "ready", request_id: null };
  const busy = await transaction(w.owner, async () => {
    await one(w.owner, "select id from os.jobs where id=$1 for no key update", [held.job]);
    const reads = await measure(w, history, "busy", later.job);
    expect(await frontier()).toEqual([waiting, { ...queued, reason: "authority" }]);
    // The later gate returns while the earlier stale job is still locked.
    expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "again", job: later.job });
    expect(await frontier()).toEqual([waiting, returned]);
    return reads;
  });
  await sweep(w);
  expect(await frontier()).toEqual([{ ...returned, id: held.request }, returned]);
  expect((await w.reader.query(`select actor_id,payload->>'request' request from os.events
    where job_id=any($1::uuid[]) and type='action.voided' order by id`, [[held.job, later.job]])).rows)
    .toEqual([{ actor_id: w.service, request: later.request }, { actor_id: w.service, request: held.request }]);
  for (const q of [held, later]) await move(w, "job", q.job, "cancelled");
  return { normal, busy };
}

describe("piece 27 — sweep with terminal request history", () => instance((test, sysid) => {
  signIn(test, sysid);
  test("I8 Two active requests remain reachable without a walk of terminal history", 600_000, () => scene(async w => {
    expect(await one(w.engine, `select current_user as login,has_schema_privilege('os','usage') as names,
      has_table_privilege('pg_catalog.pg_index','select') as catalogue,
      has_function_privilege('pg_catalog.pg_stat_get_xact_tuples_returned(oid)','execute') as counters,
      has_table_privilege('os.action_requests','select') as direct`))
      .toEqual({ login: "os_engine", names: true, catalogue: true, counters: true, direct: false });
    w.giver = await add(w, "principals", { kind: "external", contact_id: w.contact });
    const profile = await install(w);
    const p = await probeType(w);
    await grow(p, small);
    const first = await trial(w, profile, small, 0);
    // The first two deliveries just entered history too.
    await grow(p, large - small - 2);
    const next = await trial(w, profile, large, 2);
    // Allow plan changes and repeated checks on the two heads. Even one
    // extra visit per added terminal request exceeds this growth budget.
    for (const mode of ["normal", "busy"] as const) {
      expect.soft(next[mode], mode + " total").toBeLessThan(large);
      expect.soft(next[mode] - first[mode], mode + " growth").toBeLessThan((large - small) / 4);
    }
  }));
}));
