import { prepareChoice } from "../fixtures/offer.ts";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { agent, principal } from "../../workers/fixtures/the-workers.ts";
import { JAN, FEB } from "../../shape/fixtures/the-shape.ts";
import {
  claim, deny, insert, job, move, needs, one, part, ready, scalar, snapshot, stage, sweep, take, tick, type Stage,
} from "../fixtures/stage.ts";

export const nothing = { answer: "nothing", run: null, job: null, part: null, agent: null };
const later = "2999-01-01T00:00:00+00:00";

async function empty(w: Stage, lane = "seat") {
  const before = await snapshot(w);
  expect(await claim(w, w.engine, lane)).toEqual(nothing);
  expect(await snapshot(w)).toEqual(before);
}

async function assigned(w: Stage, parent: string, child: string, worker: string | null, lane = "seat") {
  const result = await claim(w, w.engine, lane);
  expect(result).toEqual({ answer: "taken", job: parent, part: child, agent: worker, run: expect.any(String) });
  expect(await one(w.reader, "select part_id, agent_id from os.runs where id=$1", [result.run]))
    .toEqual({ part_id: child, agent_id: worker });
  return result.run as string;
}

async function alternate(w: Stage, represented: boolean, id = w.id()) {
  await w.owner.query(...insert("agents", agent(id, w.slug + "-alt", w.seat, w.home, "active")));
  if (represented) await w.owner.query(...insert("principals", principal(w.id(), "agent", id)));
  return id;
}

// For cases that need the intermediate row before the part moves, or a
// service that has no login on this instance. The owner writes the run.
export async function ownerRun(w: Stage, row: { job: string; part: string }, service = w.service) {
  const id = w.id();
  const wrote = await w.owner.query(`insert into os.runs(id,job_id,part_id,number,agent_id,opened_by,life,claimed_at,renewed_at,
    renewed_look,ended_at,outcome) select $1,$2,$3,1,$4,principal_id,life,now(),now(),looks,null,null
    from os.engines where principal_id=$5`, [id, row.job, row.part, w.agent, service]);
  expect(wrote.rowCount).toBe(1);
  return id;
}

export async function anotherServicesRun(w: Stage, login: string) {
  const row = await ready(w);
  const service = w.id();
  await w.owner.query(...insert("principals", principal(service, "service", null, login)));
  await w.owner.query("insert into os.engines(principal_id,life,looks,started_at,looked_at) values ($1,$2,0,now(),now())", [service, w.life]);
  const run = await ownerRun(w, row, service);
  await move(w, "job", row.job, "working", run);
  await move(w, "part", row.part, "working", run);
  return { ...row, run, service };
}

// Two genuine ready events cannot have the same number. On the disposable
// instance tie just the pointers, leaving both statuses as the law made them.
// The trigger is back before the engine sees anything. Restore the loser too.
async function pointer(w: Stage, child: string, event: string) {
  await w.owner.query("begin");
  try {
    await w.owner.query("alter table os.parts disable trigger parts_moved");
    await w.owner.query("update os.parts set status_event_id=$2 where id=$1", [child, event]);
    await w.owner.query("alter table os.parts enable always trigger parts_moved");
    await w.owner.query("commit");
  } finally {
    await w.owner.query("rollback");
  }
}

export function beforeFirstStart(test: Step) {
  test("K Before first start, shape precedes engine.not_started", LOOK_MS, () => stage(async (w) => {
    expect((await w.reader.query("select * from os.engines")).rows).toEqual([]);
    await deny(w, "run_claim", ["bad", 1], "22023");
    await deny(w, "engine_sweep", [null], "22023");
    await deny(w, "run_claim", ["seat", 1], "engine.not_started");
    await deny(w, "engine_sweep", [1], "engine.not_started");
    // The same session can start after those refusals. Leave the first
    // committed row and its separate-reader check to the first-start race.
    await w.engine.query("begin");
    try {
      expect(await scalar(w.engine, "engine_start")).toBe("1");
    } finally {
      await w.engine.query("rollback");
    }
    expect((await w.reader.query("select * from os.engines")).rows).toEqual([]);
  }, false));
}

export function claims(test: Step) {
  test("K Lane and life shapes, stale and future life, empty queue", LOOK_MS, () => stage(async (w) => {
    await empty(w);
    for (const lane of [null, "", "Seat", "other"]) await deny(w, "run_claim", [lane, w.life], "22023");
    await deny(w, "run_claim", ["seat", null], "22023");
    await deny(w, "engine_sweep", [null], "22023");
    const old = w.life;
    w.life = await scalar(w.engine, "engine_start");
    await ready(w);
    await deny(w, "run_claim", ["bad", old], "22023");
    for (const life of [old, Number(w.life) + 1]) {
      await deny(w, "run_claim", ["seat", life], "engine.life_over");
      await deny(w, "engine_sweep", [life], "engine.life_over");
    }
  }));

  // Each earlier key ties. The loser wins on later keys and was ready first.
  for (const [title, loser, winner] of [
    ["priority", { priority: 1, due_at: JAN }, { priority: 2, due_at: null }],
    ["earlier due", { due_at: FEB }, { due_at: JAN }],
    ["undated last", { due_at: null }, { due_at: FEB }],
  ] as const) test("K Order by " + title, LOOK_MS, () => stage(async (w) => {
    const a = await job(w, loser);
    const b = await job(w, winner);
    for (const parent of [a, b]) await move(w, "job", parent, "routed");
    const first = await ready(w, a);
    const second = await ready(w, b);
    await take(w, second.part);
    await take(w, first.part);
  }));

  test("K Order by earliest eligible event, then part event against both ids", LOOK_MS, () => stage(async (w) => {
    const a = await job(w);
    const b = await job(w);
    for (const parent of [a, b]) await move(w, "job", parent, "routed");
    await ready(w, a, { lane: "studio" });
    const low = await part(w, b);
    const high = await ready(w, b);
    const middle = await ready(w, a);
    await move(w, "part", low, "ready");
    await take(w, high.part);
    await take(w, middle.part);
    await take(w, low);
  }));

  for (const obstacle of ["an unfinished dependency", "no worker"]) {
    test("K Job order ignores an earlier ready part with " + obstacle, LOOK_MS, () => stage(async (w) => {
      const first = await ready(w, undefined, obstacle === "no worker" ? { seat_role_id: w.otherSeat } : {});
      if (obstacle === "an unfinished dependency") {
        // The owner adds the edge after readiness so the claim must recheck it.
        await needs(w, first.job, first.part, await part(w, first.job));
      }
      const middle = await ready(w);
      const last = await ready(w, first.job);
      await take(w, middle.part);
      await take(w, last.part);
      await empty(w);
    }));
  }

  test("K Order by job id on an owner-planted event tie", LOOK_MS, () => stage(async (w) => {
    const low = await job(w);
    const high = await job(w);
    for (const id of [high, low]) await move(w, "job", id, "routed");
    const a = await part(w, high);
    const b = await part(w, low);
    const original = await move(w, "part", a, "ready");
    const tie = await move(w, "part", b, "ready");
    await pointer(w, a, tie);
    try {
      await take(w, b);
    } finally {
      await pointer(w, a, original);
    }
    await take(w, a);
  }));

  test("K A real choice holds an otherwise eligible part even in the highest priority job", LOOK_MS, () => stage(async w => {
    const first = await job(w, { priority: 99, owner_id: w.worker });
    await move(w, "job", first, "routed");
    const ask = await prepareChoice(w, first);
    const pending = await ready(w, first);
    const question = await ask();
    expect(await one(w.reader, `select j.status,j.waits_on,p.status as part,q.id from os.jobs j
      join os.parts p on p.job_id=j.id join os.asks q on q.job_id=j.id where p.id=$1`, [pending.part]))
      .toEqual({ status: "waiting", waits_on: "choice", part: "ready", id: question });
    await empty(w);
    await take(w, (await ready(w)).part);
    await empty(w);
  }));

  test("K Lane, readiness, dependencies, job status and time windows", LOOK_MS, () => stage(async (w) => {
    const first = await job(w, { priority: 99 });
    const wrongLane = await ready(w, first, { lane: "machine" });
    const waiting = await part(w, first);
    const child = await ready(w, first);
    await empty(w); // received
    await move(w, "job", first, "routed");
    await move(w, "job", first, "waiting");
    await empty(w);
    await move(w, "job", first, "working");
    await needs(w, first, child.part, waiting); // deliberately late
    await empty(w);
    const other = await job(w, { wake_at: later });
    await move(w, "job", other, "routed");
    const second = await ready(w, other, { wake_at: JAN, not_after: FEB });
    await take(w, second.part);
    await take(w, wrongLane.part, "machine");
    await empty(w);
    await move(w, "part", waiting, "ready");
    await scalar(w.engine, "run_end", await take(w, waiting), "done");
    await take(w, child.part);
    const expired = await job(w, { wake_at: JAN, not_after: FEB });
    await move(w, "job", expired, "routed");
    await take(w, (await ready(w, expired, { wake_at: later })).part);
  }));

  test("K A ready part in a cancelled or failed job is skipped", LOOK_MS, () => stage(async (w) => {
    for (const end of ["cancelled", "failed"]) {
      const row = await ready(w);
      await move(w, "job", row.job, end);
      await empty(w);
    }
  }));

  test("K A single unmet dependency among completed ones excludes the first job", LOOK_MS, () => stage(async (w) => {
    const first = await job(w, { priority: 10 });
    await move(w, "job", first, "routed");
    const done = await ready(w, first);
    await scalar(w.engine, "run_end", await take(w, done.part), "done");
    const child = await part(w, first);
    await needs(w, first, child, done.part);
    await move(w, "part", child, "ready");
    const unfinished = await part(w, first);
    await needs(w, first, child, unfinished);
    const next = await ready(w);
    await take(w, next.part);
    await empty(w);
  }));

  test("K Only ready parts enter the lane, including after a worker leaves", LOOK_MS, () => stage(async (w) => {
    const parent = await job(w);
    await move(w, "job", parent, "routed");
    await part(w, parent);
    await empty(w);
    for (const word of ["done", "failed", "broken"]) {
      const row = await ready(w, parent, { cap: 1 });
      const run = await take(w, row.part);
      await empty(w);
      await scalar(w.engine, "run_end", run, word);
      await empty(w);
    }
    await ready(w, parent, { lane: "studio" });
    await empty(w);
  }));

  for (const lane of ["seat", "machine", "studio"]) {
    test("K Named worker on " + lane + " requires active status and a principal", LOOK_MS, () => stage(async (w) => {
      const named = await alternate(w, false); // a usable substitute already stands
      const row = await ready(w, undefined, { lane, agent_id: named });
      await empty(w, lane);
      const actor = w.id();
      await w.owner.query(...insert("principals", principal(actor, "agent", named)));
      for (const status of ["suspended", "archived", "active"]) {
        await w.owner.query("update os.agents set status=$2 where id=$1", [named, status]);
        if (status !== "active") await empty(w, lane);
      }
      const run = await assigned(w, row.job, row.part, named, lane);
      await scalar(w.engine, "run_end", run, "done");
      expect(await one(w.reader, "select actor_id from os.events where run_id=$1 and type='part.done'", [run]))
        .toEqual({ actor_id: actor });
    }));
  }

  test("K Unnamed worker by open load then id, or no eligible seat", LOOK_MS, () => stage(async (w) => {
    const other = await alternate(w, true);
    const a = await ready(w);
    const first = await assigned(w, a.job, a.part, w.agent);
    const b = await ready(w, a.job);
    await assigned(w, a.job, b.part, other);
    const c = await ready(w, a.job);
    const third = await assigned(w, a.job, c.part, w.agent);
    await scalar(w.engine, "run_end", first, "done");
    await scalar(w.engine, "run_end", third, "done");
    const d = await ready(w, a.job);
    await assigned(w, a.job, d.part, w.agent); // two closed runs do not count
    await ready(w, a.job, { seat_role_id: w.otherSeat });
    await empty(w);
    await w.owner.query(...insert("principals", principal(w.id(), "agent", w.otherAgent)));
    await w.owner.query("update os.agents set status='suspended' where id=$1", [w.otherAgent]);
    await empty(w);
  }));

  test("K Seat assignment counts open machine and studio runs across jobs", LOOK_MS, () => stage(async (w) => {
    const other = await alternate(w, true);
    for (const lane of ["machine", "studio"]) {
      const named = await ready(w, undefined, { lane, agent_id: w.agent });
      const busy = await assigned(w, named.job, named.part, w.agent, lane);
      const seat = await ready(w);
      const free = await assigned(w, seat.job, seat.part, other);
      for (const run of [busy, free]) expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    }
  }));

  test("K Seat load counts an open run the owner wrote for another service", LOOK_MS, () => stage(async (w) => {
    const other = await alternate(w, true);
    const busy = await anotherServicesRun(w, "load_engine");
    try {
      expect(await one(w.reader, "select agent_id,opened_by,ended_at from os.runs where id=$1", [busy.run]))
        .toEqual({ agent_id: w.agent, opened_by: busy.service, ended_at: null });
      // Without that run the lower id (w.agent) would win the tie.
      expect(w.agent < other).toBe(true);
      const seat = await ready(w);
      await assigned(w, seat.job, seat.part, other);
    } finally {
      await move(w, "job", busy.job, "cancelled");
      await w.owner.query("update os.runs set outcome='job_ended',ended_at=now() where id=$1", [busy.run]);
    }
  }));

  test("K Lower worker id wins a tie even when inserted last", LOOK_MS, () => stage(async (w) => {
    const low = await alternate(w, true, "00000000-0021-4000-8000-000000000001");
    const row = await ready(w);
    await assigned(w, row.job, row.part, low);
  }));

  test("K Unnamed studio and machine runs have no agent and answer as the service", LOOK_MS, () => stage(async (w) => {
    for (const lane of ["studio", "machine"]) {
      const row = await ready(w, undefined, { lane });
      const run = await assigned(w, row.job, row.part, null, lane);
      await scalar(w.engine, "run_end", run, "failed");
      expect(await one(w.reader, "select actor_id from os.events where run_id=$1 and type='part.failed'", [run]))
        .toEqual({ actor_id: w.service });
    }
  }));

  test("K Whole run, next number, service events and one routing move", LOOK_MS, () => stage(async (w) => {
    await tick(w);
    expect(await sweep(w)).toEqual({ answer: "none", run: null, became: null });
    const { looks } = await one(w.reader, "select looks from os.engines where principal_id=$1", [w.service]);
    const row = await ready(w);
    const { at } = await one(w.reader, "select clock_timestamp()::text as at");
    const run = await assigned(w, row.job, row.part, w.agent);
    expect(await one(w.reader, "select claimed_at between $2 and clock_timestamp() as fresh from os.runs where id=$1", [run, at]))
      .toEqual({ fresh: true });
    const { data } = await one(w.reader, "select to_jsonb(r) data from os.runs r where id=$1", [run]);
    expect(data).toEqual({
      id: run, job_id: row.job, part_id: row.part, number: 1, agent_id: w.agent, opened_by: w.service,
      life: Number(w.life), renewed_look: Number(looks), claimed_at: expect.any(String), renewed_at: data.claimed_at,
      ended_at: null, outcome: null,
    });
    expect(await scalar(w.engine, "run_end", run, "broken")).toBe("ready");
    const next = await assigned(w, row.job, row.part, w.agent);
    expect(next).not.toBe(run);
    expect(await one(w.reader, "select number from os.runs where id=$1", [next])).toEqual({ number: 2 });
    const events = await w.reader.query(`select type,actor_id,run_id,part_id,payload from os.events
      where job_id=$1 order by id`, [row.job]);
    expect(events.rows).toEqual([
      { type: "job.routed", actor_id: w.actor, run_id: null, part_id: null, payload: { from: "received" } },
      { type: "part.ready", actor_id: w.actor, run_id: null, part_id: row.part, payload: { from: "waiting" } },
      { type: "job.working", actor_id: w.service, run_id: run, part_id: null, payload: { from: "routed" } },
      { type: "part.working", actor_id: w.service, run_id: run, part_id: row.part, payload: { from: "ready" } },
      { type: "part.ready", actor_id: w.service, run_id: run, part_id: row.part, payload: { from: "working" } },
      { type: "part.working", actor_id: w.service, run_id: next, part_id: row.part, payload: { from: "ready" } },
    ]);
  }));
}
