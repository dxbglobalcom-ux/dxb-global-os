import { expect } from "vitest";
import { instruct, met } from "../../artifacts/fixtures/decision.ts";
import { check, end, make, open } from "../../artifacts/fixtures/world.ts";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { meet } from "../../desk/fixtures/barrier.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { call, claim, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { deny } from "../fixtures/authority.ts";
import { agreed, atomic, closed, corrected, dispose, hold, incoming, offer, receive, reviseFor,
  type Offered } from "../fixtures/completion-site.ts";
import { sweep } from "../fixtures/delivery.ts";

type Work = { q: Offered; child: string; spec: number; run: string; number: number };

// Read the kept version and its standing together. Merely hiding a completed
// part until the next sweep would leave the successful run on record.
async function version(w: Scene, s: Work, latest: number | null) {
  expect(await one(w.owner, `select a.run_id,v.part,v.made_by,v.latest,v.in_force
    from os.fn_artifacts($1) v join os.artifacts a on a.job_id=$1 and a.number=v.number
    where v.number=$2 and v.name='handoff'`, [s.q.job, s.number]))
    .toEqual({ run_id: s.run, part: s.child, made_by: w.worker, latest, in_force: latest === s.number });
}

async function staged(w: Scene) {
  const q = await offer(w);
  const owner = await agreed(w, q);
  const child = await open(w, q.job, { needs: [q.part] });
  const spec = await instruct(w, owner, child, [q.artifact]);
  await end(w, owner);
  await met(w, q.part, q.artifact);
  const run = await take(w, child);
  const number = await make(w, run, "handoff");
  expect(await one(w.reader, `select r.opened_by,r.ended_at,r.outcome,p.status,p.attempts
    from os.runs r join os.parts p on p.id=r.part_id where r.id=$1 and p.id=$2 and p.job_id=$3`,
  [run, child, q.job])).toEqual({ opened_by: w.service, ended_at: null, outcome: null, status: "working", attempts: 0 });
  const s = { q, child, spec, run, number };
  await version(w, s, null);
  return s;
}

async function drained(w: Scene, s: Work, answer: string) {
  await version(w, s, null);
  expect(await one(w.reader, `select r.ended_at is not null ended,r.outcome,p.status,p.attempts
    from os.runs r join os.parts p on p.id=r.part_id where r.id=$1`, [s.run]))
    .toEqual({ ended: true, outcome: "withdrawn", status: "ready", attempts: 0 });
  expect(answer).toBe("withdrawn");
  expect((await w.reader.query(`select type,actor_id from os.events
    where part_id=$1 and run_id=$2 and payload->>'from'='working'`, [s.child, s.run])).rows)
    .toEqual([{ type: "part.ready", actor_id: w.service }]);
  await deny(w, call("run_end", s.run, "done"), "run.not_current");
  await status(w, s.q.job, "working");
}

async function retry(w: Scene, s: Work, accepted: Offered) {
  await met(w, accepted.part, accepted.artifact);
  await version(w, s, null);
  const run = await take(w, s.child);
  expect(run).not.toBe(s.run);
  const number = await make(w, run, "handoff");
  expect(number).toBeGreaterThan(s.number);
  await end(w, run);
  await version(w, s, number);
  await version(w, { ...s, run, number }, number);
  await sweep(w);
  await closed(w, accepted);
}

async function rebind(w: Scene, s: Work, id: string) {
  const next = await offer(w, await reviseFor(w, s.q, [id]));
  const handoff = await agreed(w, next);
  await instruct(w, handoff, s.child, [next.artifact], s.spec);
  await end(w, handoff);
  await retry(w, s, next);
}

export function holds(test: Step) {
  check(test, "L37 Intake wins the job lock after staging. An unrelated reply allows a fresh attempt", async w => {
    const s = await staged(w);
    const { q } = s;
    const h = await incoming(w, q, q.ask);
    await w.owner.query("begin");
    try {
      await hold(w, h);
      await met(w, q.part, null);
      const answer = await meet(w, w.owner, w.engine, "commit", () => scalar(w.engine, "run_end", s.run, "done"));
      await drained(w, s, answer);
    } finally { await w.owner.query("rollback"); }
    await sweep(w);
    expect((await claim(w)).answer).toBe("nothing");
    await dispose(w, h, "unrelated");
    await retry(w, s, q);
  });

  check(test, "L38 A covered correction still bars staged work after its reply hold is resolved", async w => {
    const s = await staged(w);
    const { q } = s;
    const id = await corrected(w, await receive(w, q, q.ask));
    expect(await scalar(w.owner, "fn_reply_pending", q.job)).toBe(false);
    await drained(w, s, await scalar(w.engine, "run_end", s.run, "done"));
    await rebind(w, s, id);
  });

  check(test, "L39 A winning end publishes once. An unrelated reply that waited on it cannot undo the work", async w => {
    const s = await staged(w);
    const { q } = s;
    const h = await incoming(w, q, q.ask);
    await w.engine.query("begin");
    try {
      await end(w, s.run);
      await meet(w, w.engine, w.owner, "commit", () => atomic(w, () => hold(w, h)));
    } finally { await w.engine.query("rollback"); }
    await met(w, q.part, null);
    await sweep(w);
    await status(w, q.job, "working");
    await dispose(w, h, "unrelated");
    await met(w, q.part, q.artifact);
    await version(w, s, s.number);
    await deny(w, call("run_end", s.run, "done"), "run.not_current");
    await sweep(w);
    await closed(w, q);
  });

  check(test, "L40 A hold resolved as unrelated before the end preserves the original run", async w => {
    const s = await staged(w);
    const { q } = s;
    const h = await receive(w, q, q.ask);
    await met(w, q.part, null);
    await dispose(w, h, "unrelated");
    await met(w, q.part, q.artifact);
    await end(w, s.run);
    await version(w, s, s.number);
    await sweep(w);
    await closed(w, q);
  });

  check(test, "L41 An actual worker failure during a hold still consumes one attempt", async w => {
    const s = await staged(w);
    const { q } = s;
    const h = await receive(w, q, q.ask);
    await met(w, q.part, null);
    expect(await scalar(w.engine, "run_end", s.run, "broken")).toBe("ready");
    expect(await one(w.reader, `select r.outcome,p.status,p.attempts from os.runs r
      join os.parts p on p.id=r.part_id where r.id=$1`, [s.run]))
      .toEqual({ outcome: "broken", status: "ready", attempts: 1 });
    await version(w, s, null);
    await dispose(w, h, "unrelated");
    await retry(w, s, q);
  });

  check(test, "L42 A correction after publication returns the dependent before its gate and keeps the prior end", async w => {
    const s = await staged(w);
    const { q } = s;
    await end(w, s.run);
    await version(w, s, s.number);
    const id = await corrected(w, await receive(w, q, q.ask));
    await sweep(w);
    await version(w, s, null);
    expect(await one(w.reader, "select outcome from os.runs where id=$1", [s.run])).toEqual({ outcome: "done" });
    const moves = await w.reader.query(`select part_id from os.events where job_id=$1 and type='part.waiting'
      and payload->>'from'='done' and part_id=any($2::uuid[]) order by id`, [q.job, [s.child, q.part]]);
    expect(moves.rows.map(r => r.part_id)).toEqual([s.child, q.part]);
    await rebind(w, s, id);
  });
}
