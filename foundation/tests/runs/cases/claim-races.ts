import { prepareChoice } from "../fixtures/offer.ts";
import type { Client } from "pg";
import { expect } from "vitest";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { claim, job, move, needs, one, part, ready, scalar, snapshot, take, type Stage } from "../fixtures/stage.ts";
import { barrier, endings, loser, pair } from "./barrier.ts";

const again = { answer: "again", run: null, job: null, part: null, agent: null };
const taken = (w: Stage, target: { job: string; part: string }) =>
  ({ answer: "taken", run: expect.any(String), job: target.job, part: target.part, agent: w.agent });
const timeout = async (c: Client) => (await one(c, "show lock_timeout")).lock_timeout;

async function state(w: Stage, id: string) {
  return (await w.reader.query(`
    select j.status as job, p.status as part, r.id as run
      from os.jobs j join os.parts p on p.job_id=j.id left join os.runs r on r.part_id=p.id
     where j.id=$1 order by p.id`, [id])).rows;
}

// Keep the claim uncommitted so the reader can see just the competing
// change, then compare the entire state after the claim commits.
async function lostChoice(w: Stage, other: Client, held: string | null, change: () => Promise<void>) {
  await w.owner.query("begin");
  if (held) {
    await one(w.owner, "select id from os.jobs where id=$1 for no key update", [held]);
    await w.owner.query("savepoint before_table_lock");
  }
  await w.owner.query("lock table os.jobs in exclusive mode");
  await other.query("begin");
  const result = await barrier(w, w.owner, other, held ? "rollback" : "commit",
    held ? "wait-then-skip" : "wait", () => claim(w, other), async () => {
      await change();
      // Only the table lock goes away. The older row lock survives until the answer.
      if (held) await w.owner.query("rollback to before_table_lock");
    });
  expect(result).toEqual(again);
  const before = await snapshot(w);
  await other.query("commit");
  expect(await snapshot(w)).toEqual(before);
}

export function claimRaces(test: Step) {
  for (const end of endings) {
    for (const count of [1, 2]) {
      pair(test, `Two claims on ${count === 1 ? "one part" : "two parts of one job"}, first ${end}`, async (w, other) => {
        const first = await ready(w);
        const next = count === 2 ? await ready(w, first.job) : null;
        const before = await snapshot(w);
        await w.engine.query("begin");
        const run = await take(w, first.part);
        expect(await snapshot(w)).toEqual(before);
        const reply = await barrier(w, w.engine, other, end, "wait", () => claim(w, other));
        if (end === "commit" && !next) expect(reply).toEqual(again);
        else expect(reply).toEqual(taken(w, end === "commit" && next ? next : first));
        if (end === "commit" && next) expect(reply.run).not.toBe(run);
        const rows = [{ job: "working", part: "working", run: end === "commit" ? run : reply.run }];
        if (next) rows.push({ job: "working", part: end === "commit" ? "working" : "ready",
          run: end === "commit" ? reply.run : null });
        expect(await state(w, first.job)).toEqual(rows);
      });
    }

    pair(test, "Cancellation wins the job before the claim, first " + end, async (w, other) => {
      const target = await ready(w);
      await w.owner.query("begin");
      await move(w, "job", target.job, "cancelled");
      const reply = await barrier(w, w.owner, other, end, "wait", () => claim(w, other));
      expect(reply).toEqual(end === "commit" ? again : taken(w, target));
      expect(await state(w, target.job)).toEqual([end === "commit"
        ? { job: "cancelled", part: "ready", run: null }
        : { job: "working", part: "working", run: reply.run }]);
    });

    pair(test, "Claim wins the job before cancellation, first " + end, async (w) => {
      const target = await ready(w);
      await w.engine.query("begin");
      const run = await take(w, target.part);
      await barrier(w, w.engine, w.owner, end, "wait", () => move(w, "job", target.job, "cancelled"));
      expect(await state(w, target.job)).toEqual([end === "commit"
        ? { job: "cancelled", part: "working", run }
        : { job: "cancelled", part: "ready", run: null }]);
    });
  }

  pair(test, "Claim waiting on its only job sees engine.life_over after restart", async (w, other) => {
    const target = await ready(w);
    await w.owner.query("begin");
    await one(w.owner, "select id from os.jobs where id=$1 for no key update", [target.job]);
    // Keep the barrier's polling off the reader used by the refusal checks.
    await barrier({ ...w, reader: w.engine }, w.owner, other, "rollback", "wait", () =>
      loser(w, other, "run_claim: engine.life_over", () => claim(w, other), "start"), async () => {
        const next = await scalar(w.engine, "engine_start");
        expect(next).toBe(String(BigInt(w.life) + 1n));
        expect(await one(w.reader, "select life from os.engines where principal_id=$1", [w.service]))
          .toEqual({ life: next });
      });
    expect(await state(w, target.job)).toEqual([{ job: "routed", part: "ready", run: null }]);
  });

  pair(test, "Two held jobs give again after one bounded wait on the first", async (w, other) => {
    const first = await ready(w);
    const second = await ready(w);
    const before = await snapshot(w);
    await w.owner.query("begin");
    await one(w.owner, "select id from os.jobs where id=$1 for no key update", [first.job]);
    await w.reader.query("begin");
    try {
      await w.reader.query("set local role os_owner");
      await one(w.reader, "select id from os.jobs where id=$1 for no key update", [second.job]);
      await other.query("begin");
      // The server cancels a second full wait even if the client is descheduled.
      await other.query("set local statement_timeout = '1800ms'");
      const started = performance.now();
      expect(await barrier(w, w.owner, other, "rollback", "timeout", () => claim(w, other))).toEqual(again);
      expect(performance.now() - started).toBeGreaterThanOrEqual(950);
      await other.query("commit");
    } finally {
      await w.reader.query("rollback");
    }
    expect(await snapshot(w)).toEqual(before);
  });

  pair(test, "Held first job does not delay a claim on the second", async (w, other) => {
    const first = await ready(w);
    const second = await ready(w);
    await w.owner.query("begin");
    await one(w.owner, "select id from os.jobs where id=$1 for no key update", [first.job]);
    expect(await barrier(w, w.owner, other, "rollback", "skip", () => claim(w, other))).toEqual(taken(w, second));
    expect(await state(w, first.job)).toEqual([{ job: "routed", part: "ready", run: null }]);
  });

  pair(test, "After a stale first choice the taken job is held and the untried job is free", async (w, other) => {
    const first = await ready(w);
    const second = await ready(w);
    const third = await ready(w);
    // EXCLUSIVE permits the candidate read but stops ROW SHARE at the
    // locking statement. The old first choice goes away during that wait.
    await w.owner.query("begin");
    await w.owner.query("lock table os.jobs in exclusive mode");
    await other.query("begin");
    const result = await barrier(w, w.owner, other, "commit", "wait", () => claim(w, other),
      async () => { await move(w, "job", first.job, "waiting"); });
    expect(result).toEqual(taken(w, second));
    const probe = await w.owner.query(`
      select id from os.jobs where id=any($1::uuid[]) order by id for update skip locked`,
      [[second.job, third.job]]);
    expect(probe.rows).toEqual([{ id: third.job }]);
    await other.query("commit");
    expect(await state(w, second.job)).toEqual([{ job: "working", part: "working", run: result.run }]);
  });

  pair(test, "The only job starts waiting after the read, claim answers again without a write", async (w, other) => {
    const target = await ready(w);
    await lostChoice(w, other, null, async () => { await move(w, "job", target.job, "waiting"); });
    expect(await state(w, target.job)).toEqual([{ job: "waiting", part: "ready", run: null }]);
  });

  for (const end of endings) {
    pair(test, "Choice holds the only eligible job before claim, first " + end, async (w, other) => {
      const first = await job(w, { owner_id: w.worker });
      await move(w, "job", first, "routed");
      const ask = await prepareChoice(w, first);
      const pending = await ready(w, first);
      await w.engine.query("begin");
      const id = await ask();
      await other.query("begin");
      const result = await barrier(w, w.engine, other, end, "wait", () => claim(w, other));
      expect(result).toEqual(end === "commit" ? again : taken(w, pending));
      const before = await snapshot(w);
      await other.query("commit");
      if (end === "commit") expect(await snapshot(w)).toEqual(before);
      const row = await one(w.reader, `select j.status,j.waits_on,p.status as part,r.id as run,q.id as ask
        from os.jobs j join os.parts p on p.job_id=j.id left join os.runs r on r.part_id=p.id
        left join os.asks q on q.job_id=j.id where p.id=$1`, [pending.part]);
      expect(row).toEqual(end === "commit"
        ? { status: "waiting", waits_on: "choice", part: "ready", run: null, ask: id }
        : { status: "working", waits_on: null, part: "working", run: result.run, ask: null });
    });
  }

  pair(test, "First job held, second loses its only eligible part, again without a row wait", async (w, other) => {
    const first = await ready(w);
    const second = await ready(w);
    const unfinished = await part(w, second.job);
    await lostChoice(w, other, first.job, async () => {
      // The owner adds a late dependency through a separate session. Its
      // two keys reference parts only, so it can commit under the table lock.
      await w.reader.query("begin");
      try {
        await w.reader.query("set local role os_owner");
        await needs({ ...w, owner: w.reader }, second.job, second.part, unfinished);
        await w.reader.query("commit");
      } finally {
        await w.reader.query("rollback");
      }
    });
    await take(w, first.part);
  });

  pair(test, "The one-second wait gives again and restores the caller's lock_timeout", async (w, other) => {
    const target = await ready(w);
    const before = await snapshot(w);
    await w.owner.query("begin");
    await one(w.owner, "select id from os.jobs where id=$1 for no key update", [target.job]);
    // Have the server normalize equivalent spellings (1000ms, 1s, 1000).
    expect(await one(w.reader, `
      select set_config('lock_timeout',split_part(setting,'=',2),true) as bound
      from pg_proc p, unnest(p.proconfig) setting
      where oid='os.run_claim(text,bigint)'::regprocedure and split_part(setting,'=',1)='lock_timeout'`))
      .toEqual({ bound: "1s" });
    await other.query("set lock_timeout = '5s'");
    try {
      await other.query("begin");
      // Allow scheduling slack but fail a second one-second wait or a
      // leaked five-second bound inside the door.
      await other.query("set local statement_timeout = '1800ms'");
      const started = performance.now();
      expect(await barrier(w, w.owner, other, "rollback", "timeout", () => claim(w, other))).toEqual(again);
      expect(performance.now() - started).toBeGreaterThanOrEqual(950);
      expect(await timeout(other)).toBe("5s");
      await other.query("commit");
      expect(await timeout(other)).toBe("5s");
      expect(await snapshot(w)).toEqual(before);
      await other.query("begin");
      expect(await claim(w, other)).toEqual(taken(w, target));
      expect(await timeout(other)).toBe("5s");
      await other.query("commit");
      await other.query("begin");
      expect(await claim(w, other)).toEqual({ answer: "nothing", run: null, job: null, part: null, agent: null });
      expect(await timeout(other)).toBe("5s");
      await other.query("commit");
    } finally {
      await other.query("rollback");
      await other.query("reset lock_timeout");
    }
  });

  pair(test, "A timeout on the part is an error, never again", async (w, other) => {
    const target = await ready(w);
    const before = await snapshot(w);
    await w.owner.query("begin");
    await one(w.owner, "select id from os.parts where id=$1 for update", [target.part]);
    await barrier(w, w.owner, other, "rollback", "timeout", () =>
      loser(w, other, "55P03", () => claim(w, other), "none"));
    expect(await snapshot(w)).toEqual(before);
  });
}
