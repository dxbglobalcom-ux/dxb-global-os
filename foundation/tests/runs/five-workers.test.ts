import { randomInt } from "node:crypto";
import type { Client } from "pg";
import { describe, expect } from "vitest";
import { completion } from "../law/cases/completion.ts";
import { signIn } from "../memory/fixtures/doors.ts";
import type { Step } from "../roles/fixtures/the-run.ts";
import { instance, instanceAt22 } from "./fixtures/instance.ts";
import { claim, deny, engine, job, move, needs, one, part, ready, scalar, stage, sweep, take, tick, type Stage } from "./fixtures/stage.ts";

// A run begun too early remains a violation even after the dependency
// finishes. Use the job's serialized event numbers, never wall time.
const observe = `
with parts as (select id,status from os.parts where job_id=$1),
history as (select id,part_id,run_id,type from os.events where job_id=$1),
runs as (select id,part_id,outcome,ended_at from os.runs where job_id=$1),
live as (select part_id,count(*) n from runs where ended_at is null group by part_id),
bad as (
  select p.id, 'open count' why from parts p left join live l on p.id=l.part_id
    where coalesce(l.n,0) <> case when p.status='working' then 1 else 0 end
  union all
  select r.id,'no matching start' from runs r where
    (select count(*) from history h where h.type='part.working' and h.part_id=r.part_id and h.run_id=r.id) <> 1
  union all
  select h.part_id,'early start' from history h join os.part_dependencies d on d.part_id=h.part_id
    where h.type='part.working' and
      (select before_move.type from history before_move where before_move.part_id=d.needs_id
         and before_move.id<h.id order by before_move.id desc limit 1) is distinct from 'part.done'
)
select array(select id::text || ' ' || why from bad) faults,
 (select count(*)::int from parts where status='ready') ready,
 array(select case type when 'part.ready' then 1 else -1 end from history
         where type in ('part.ready','part.working') order by id) changes,
 (select count(*)::int from parts) total,
 (select count(*)::int from parts where status='done') done,
 (select count(*)::int from parts where status='blocked') blocked,
 (select count(*)::int from parts p where
    (select count(*) from runs r where r.part_id=p.id and r.outcome='done')=1) once`;

async function named<T>(statement: string, act: () => Promise<T>) {
  try {
    return await act();
  } catch (error) {
    throw new Error(statement + ": " + String(error), { cause: error });
  }
}

async function together(tasks: Promise<void>[]) {
  // Close no connection under an outstanding statement, even on failure.
  const results = await Promise.allSettled(tasks);
  const errors = results.flatMap((r) => r.status === "rejected" ? [r.reason] : []);
  if (errors.length) throw new AggregateError(errors, errors.map(String).join("\n"));
}

function workers(body: (sessions: Client[]) => Promise<void>, sessions: Client[] = []): Promise<void> {
  if (sessions.length === 5) return body(sessions);
  return engine((client) => workers(body, [...sessions, client]));
}

async function network(w: Stage) {
  const parent = await job(w);
  const ids = [];
  for (let n = 0; n < 40; n++) ids.push(await part(w, parent));
  for (const root of [0, 8, 16, 24, 32]) {
    for (const [from, to] of [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5], [4, 6], [5, 7], [6, 7]]) {
      await needs(w, parent, ids[root + to], ids[root + from]);
    }
    await move(w, "part", ids[root], "ready");
  }
  await move(w, "job", parent, "routed");
  return { parent, ids };
}

// Draw by part and attempt number before scheduling. The same seed gives
// the same failures even if a different session wins a race.
function draws(ids: string[]) {
  const seed = Number(process.env.DXB_RUNS_SEED ?? randomInt(0x100000000));
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new Error("DXB_RUNS_SEED must be a uint32");
  console.log("DXB_RUNS_SEED=" + seed);
  let state = seed;
  const draw = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return ["silent", "broken", "done", "done"][state >>> 30];
  };
  return new Map(ids.map((id) => [id, [draw(), draw(), "done"]]));
}

function observer(w: Stage, parent: string) {
  let tail = Promise.resolve();
  return (label: string) => {
    const reading = tail.then(() => named("observer after " + label, async () => {
      const row = await one(w.reader, observe, [parent]);
      expect(row.faults, label).toEqual([]);
      expect(row.total).toBe(40);
      expect(row.blocked, label).toBe(0);
      return row;
    }));
    tail = reading.then(() => undefined, () => undefined);
    return reading;
  };
}

type Queue = { ready: number; changes: number[] };

// All parts here share one eligible seat. Only a claim removes ready work,
// and the job lock serializes its events with returns and newly ready parts.
function checkNothing(before: Queue, after: Queue) {
  let ready = before.ready;
  let least = ready;
  for (const change of after.changes.slice(before.changes.length)) {
    ready += change;
    least = Math.min(least, ready);
  }
  expect(ready).toBe(after.ready);
  // A read leaves no event, so concurrent commits can hide its exact snapshot. Require a possible empty queue.
  expect(least, "nothing despite ready work throughout the claim interval").toBe(0);
}

async function trial(w: Stage, sessions: Client[]) {
  const { parent, ids } = await network(w);
  const choices = draws(ids);
  const check = observer(w, parent);
  const expected = new Map<string, string>();
  let count = 0;
  async function worker(c: Client, n: number, before: Queue) {
    const result = await named("worker " + n + " run_claim", () => claim(w, c));
    const after = await check("worker " + n + " run_claim");
    if (result.answer !== "taken") {
      expect(result).toEqual({ answer: expect.toBeOneOf(["nothing", "again"]), run: null, job: null, part: null, agent: null });
      if (result.answer === "nothing") checkNothing(before, after);
      return;
    }
    count++;
    expect(result.job).toBe(parent);
    expect(result.agent).toBe(w.agent);
    const { run, part: id } = result;
    const outcome = choices.get(id)?.shift();
    if (!outcome || expected.has(run)) throw new Error("unexpected run " + run + " of " + id);
    expected.set(run, outcome === "silent" ? "lost" : outcome);
    if (outcome === "silent") return;
    const answer = await named("worker " + n + " run_end " + run + " " + outcome,
      () => scalar(c, "run_end", run, outcome));
    expect(answer).toBe(outcome === "done" ? "done" : "ready");
    await check("run_end");
  }
  async function inspect() {
    const result = await named("sixth session engine_sweep", () => sweep(w));
    if (result.answer === "ended") {
      expect(result.became).toBe("ready");
      expect(expected.get(result.run)).toBe("lost");
    } else expect(result).toEqual({ answer: expect.toBeOneOf(["again", "none"]), run: null, became: null });
    await check("engine_sweep");
  }
  const start = performance.now();
  // One look per round. All live workers finish before the next look.
  for (let round = 0; round < 1000; round++) {
    await named("owner updates looked_at", () => tick(w));
    const before = await check("looked_at");
    await together([...sessions.map((c, n) => worker(c, n, before)), inspect()]);
    const row = await check("round " + round);
    if (row.done === 40) break;
    if (round === 999) throw new Error("no delivery after 1000 rounds: " + JSON.stringify(row));
  }
  const seconds = (performance.now() - start) / 1000;
  console.log(`RUNS_TRIAL minutes=${(seconds / 60).toFixed(4)} claims_per_second=${(count / seconds).toFixed(2)}`);
  const complete = await check("completion");
  expect(complete.once).toBe(40);
  expect(complete.ready).toBe(0);
  expect(await claim(w, sessions[0])).toEqual({ answer: "nothing", run: null, job: null, part: null, agent: null });
  checkNothing(complete, await check("empty queue claim"));
  const runs = await w.reader.query("select id,outcome from os.runs where job_id=$1", [parent]);
  expect(runs.rows).toHaveLength(count);
  for (const row of runs.rows) expect(row.outcome, row.id).toBe(expected.get(row.id));
  await checkDelivery(w, parent);
  await check("delivery");
}

async function checkDelivery(w: Stage, parent: string) {
  if (w.outward) {
    await deny(w, "job_transition", [parent, "delivered", w.actor, null, null], "job.no_completion", w.owner);
    expect(await one(w.engine, "select * from os.needs_sweep()")).toEqual({ answer: "nothing", job: null });
    expect(await one(w.reader, "select status from os.jobs where id=$1", [parent])).toEqual({ status: "working" });
  } else {
    await named("job_transition delivered", () => move(w, "job", parent, "delivered"));
    expect(await one(w.reader, "select status from os.jobs where id=$1", [parent])).toEqual({ status: "delivered" });
  }
}

function workersToDelivery(test: Step) {
  test("C Five workers, forty parts, diamonds and silent losses", 240_000, () =>
    stage((w) => workers((sessions) => trial(w, sessions))));

  test("C Three unlucky runs stop delivery until the owner returns the part", 30_000, () => stage(async (w) => {
    const row = await ready(w);
    for (const word of ["ready", "ready", "blocked"]) {
      const run = await take(w, row.part);
      expect(await scalar(w.engine, "run_end", run, "broken")).toBe(word);
    }
    expect(await one(w.reader, "select status,attempts from os.parts where id=$1", [row.part]))
      .toEqual({ status: "blocked", attempts: 3 });
    await deny(w, "job_transition", [row.job, "delivered", w.actor, null, null], "job.mandatory_part_not_done", w.owner);
    await move(w, "part", row.part, "waiting");
    await move(w, "part", row.part, "ready");
    const run = await take(w, row.part);
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    await checkDelivery(w, row.job);
  }));
}

describe("piece 21 — five workers at 0022", () => instanceAt22(workersToDelivery));

describe("piece 21 — five workers", () => instance((test, sysid) => {
  signIn(test, sysid);
  completion(test);
  workersToDelivery(test);
  test("C Measure one failure across five hundred parts", 180_000, () => stage(async (w) => {
    const row = await ready(w);
    for (let i = 1; i < 500; i++) await needs(w, row.job, await part(w, row.job), row.part);
    const run = await take(w, row.part);
    // This stage owns the session. Leave room in the outer test for setup and cleanup.
    await w.engine.query("set statement_timeout = '120s'");
    const started = performance.now();
    const result = await named("run_end failed over 500 parts", () => scalar(w.engine, "run_end", run, "failed"));
    const ms = performance.now() - started;
    const { total, blocked } = await one(w.reader, observe, [row.job]);
    console.log(`RUNS_FAILURE parts=${total} result=${result} blocked=${blocked} milliseconds=${ms.toFixed(1)}`);
  }));
}));
