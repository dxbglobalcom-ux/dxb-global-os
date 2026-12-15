import type { Client } from "pg";
import { expect } from "vitest";
import type { Step } from "../../roles/fixtures/the-run.ts";
import {
  claim, deny, engine, move, one, ready, scalar, snapshot, sweep, take, tick, type Stage,
} from "../fixtures/stage.ts";
import { barrier, endings, loser, pair } from "./barrier.ts";
import { claimRaces } from "./claim-races.ts";

const none = { answer: "none", run: null, became: null };
const again = { answer: "again", run: null, became: null };
const returned = (run: string) => ({ answer: "ended", run, became: "ready" });
const working = { outcome: null, ended: false, status: "working", attempts: 0 };
const lost = { outcome: "lost", ended: true, status: "ready", attempts: 1 };
const done = { outcome: "done", ended: true, status: "done", attempts: 0 };
const outage = { outcome: "outage", ended: true, status: "ready", attempts: 0 };
const state = (w: Stage, run: string) => one(w.reader, `
  select r.outcome, r.ended_at is not null as ended, p.status, p.attempts
    from os.runs r join os.parts p on p.id=r.part_id where r.id=$1`, [run]);

async function workingPart(w: Stage) {
  const target = await ready(w);
  return { ...target, run: await take(w, target.part) };
}

async function fourthDue(w: Stage) {
  for (let i = 0; i < 3; i++) {
    await tick(w);
    expect(await sweep(w)).toEqual(none);
  }
  await tick(w);
}

const acts = ["run_renew", "run_end", "attempt_start"] as const;
type Act = typeof acts[number];
const act = (w: Stage, c: Client, run: string, door: Act) => {
  if (door === "run_end") return scalar(c, door, run, "done");
  if (door === "attempt_start") return scalar(c, door, run, w.model, null);
  return scalar(c, door, run);
};

async function checkAct(w: Stage, door: Act, run: string, reply: string) {
  expect(await state(w, run)).toEqual(door === "run_end" ? done : working);
  if (door === "run_end") expect(reply).toBe("done");
  if (door === "attempt_start") {
    expect(await one(w.reader, "select id, model_id from os.run_attempts where run_id=$1", [run]))
      .toEqual({ id: reply, model_id: w.model });
  }
  if (door === "run_renew") {
    expect(await one(w.reader, `
      select r.renewed_look=e.looks as current_look from os.runs r
      join os.engines e on e.principal_id=r.opened_by where r.id=$1`, [run])).toEqual({ current_look: true });
  }
}

function againstSweep(test: Step) {
  for (const end of endings) {
    for (const door of acts) {
      pair(test, `${door} before fourth sweep, first ${end}`, async (w, other) => {
        const { run } = await workingPart(w);
        await fourthDue(w);
        const before = await snapshot(w);
        await w.engine.query("begin");
        const result = await act(w, w.engine, run, door);
        expect(await snapshot(w)).toEqual(before);
        expect(await barrier(w, w.engine, other, end, "skip", () => sweep(w, other))).toEqual(again);
        const stands = end === "commit";
        const kept = stands && door !== "attempt_start";
        expect(await state(w, run)).toEqual(stands && door === "run_end" ? done : working);
        if (door === "attempt_start") {
          if (stands) await checkAct(w, door, run, result);
          else expect((await w.reader.query("select id from os.run_attempts where run_id=$1", [run])).rows).toEqual([]);
        }
        expect(await sweep(w)).toEqual(kept ? none : returned(run));
        expect(await state(w, run)).toEqual(kept ? (door === "run_end" ? done : working) : lost);
      });

      pair(test, `Fourth sweep before ${door}, first ${end}`, async (w, other) => {
        const { run } = await workingPart(w);
        await fourthDue(w);
        const before = await snapshot(w);
        await w.engine.query("begin");
        expect(await sweep(w)).toEqual(returned(run));
        expect(await snapshot(w)).toEqual(before);
        const action = () => act(w, other, run, door);
        if (end === "commit") {
          await barrier(w, w.engine, other, end, "wait", () =>
            loser(w, other, door + ": run.not_current", action, "sweep", door === "run_end" ? ["done"] : []));
          expect(await state(w, run)).toEqual(lost);
        } else {
          const result = await barrier(w, w.engine, other, end, "wait", action);
          await checkAct(w, door, run, result);
        }
      });
    }

    pair(test, "Renewal waits for renewal and reads the new look, first " + end, async (w, other) => {
      const { run } = await workingPart(w);
      await w.engine.query("begin");
      await scalar(w.engine, "run_renew", run);
      const result = await barrier(w, w.engine, other, end, "wait", () => scalar(other, "run_renew", run), async () => {
        await tick(w);
        expect(await engine((observer) => sweep(w, observer))).toEqual(none);
      });
      await checkAct(w, "run_renew", run, result);
    });
  }

  for (const table of ["jobs", "runs"]) {
    pair(test, `Sweep skips the first held os.${table} row and leaves another job claimable`, async (w, other) => {
      const first = await workingPart(w);
      const second = await workingPart(w);
      const free = await ready(w, undefined, { lane: "studio" });
      await fourthDue(w);
      await w.owner.query("begin");
      await one(w.owner, `select id from os.${table} where id=$1 for no key update`,
        [table === "jobs" ? first.job : first.run]);
      await w.engine.query("begin");
      const reply = await barrier(w, w.owner, w.engine, "rollback", "skip", () => sweep(w), async () => {
        // The KEY SHARE of the claim's engine reference must still pass.
        expect(await claim(w, other, "studio")).toEqual({
          answer: "taken", ...free, run: expect.any(String), agent: null,
        });
        expect(await state(w, second.run)).toEqual(working);
      });
      expect(reply).toEqual(returned(second.run));
      await w.engine.query("commit");
      expect(await state(w, first.run)).toEqual(working);
      expect(await state(w, second.run)).toEqual(lost);
      expect(await sweep(w)).toEqual(returned(first.run));
      expect(await state(w, first.run)).toEqual(lost);
    });
  }

  pair(test, "Sweep reads again after a renewal during its lock acquisition", async (w, other) => {
    const first = await workingPart(w);
    const next = await workingPart(w);
    await fourthDue(w);
    // Let the sweep read the old beat. Hold ROW SHARE acquisition at
    // the job so the worker can renew before the sweep takes either row.
    await w.owner.query("begin");
    await w.owner.query("lock table os.jobs in exclusive mode");
    const result = await barrier(w, w.owner, other, "rollback", "wait", () => sweep(w, other),
      async () => { await scalar(w.engine, "run_renew", first.run); });
    expect(result).toEqual(returned(next.run));
    expect(await state(w, first.run)).toEqual(working);
    expect(await state(w, next.run)).toEqual(lost);
  });
}

function actsAtOnce(test: Step) {
  pair(test, "Two acts on one run each renew without a lock upgrade", async (w, other) => {
    const { run } = await workingPart(w);
    await tick(w);
    expect(await sweep(w)).toEqual(none);
    await w.engine.query("begin");
    const attempt = await scalar(w.engine, "attempt_start", run, w.model, null);
    await other.query("begin");
    const call = await barrier(w, w.engine, other, "commit", "wait",
      () => scalar(other, "call_start", run, w.tool),
      async () => { await scalar(w.engine, "run_renew", run); });
    await scalar(other, "run_renew", run);
    await other.query("commit");
    await checkAct(w, "attempt_start", run, attempt);
    await checkAct(w, "run_renew", run, "");
    expect(await one(w.reader, "select id, tool_id from os.tool_calls where run_id=$1", [run]))
      .toEqual({ id: call, tool_id: w.tool });
  });

  pair(test, "Renewal never waits for the job", async (w, other) => {
    const { job, run } = await workingPart(w);
    await tick(w);
    expect(await sweep(w)).toEqual(none);
    await w.owner.query("begin");
    await one(w.owner, "select id from os.jobs where id=$1 for update", [job]);
    const reply = await barrier(w, w.owner, other, "rollback", "skip", () => scalar(other, "run_renew", run));
    await checkAct(w, "run_renew", run, reply);
  });

  pair(test, "The act that read a live job can commit beside cancellation", async (w) => {
    const { job, run } = await workingPart(w);
    await w.engine.query("begin");
    const attempt = await scalar(w.engine, "attempt_start", run, w.model, null);
    await barrier(w, w.engine, w.owner, "commit", "either", () => move(w, "job", job, "cancelled"));
    await checkAct(w, "attempt_start", run, attempt);
    await deny(w, "attempt_start", [run, w.model, null], "run.job_ended");
  });

  pair(test, "A waiting renewal sees cancellation committed behind its run lock", async (w, other) => {
    const { job, run } = await workingPart(w);
    await w.engine.query("begin");
    await scalar(w.engine, "run_renew", run);
    await barrier(w, w.engine, other, "rollback", "wait", () =>
      loser(w, other, "run_renew: run.job_ended", () => act(w, other, run, "run_renew"), "cancellation"),
      async () => { await move(w, "job", job, "cancelled"); });
    expect(await state(w, run)).toEqual(working);
  });

  for (const end of endings) {
    for (const kind of ["attempt", "call"] as const) {
      pair(test, `Two ${kind} ends, first ${end}`, async (w, other) => {
        const { run } = await workingPart(w);
        const model = kind === "attempt";
        const id = model ? await scalar(w.engine, "attempt_start", run, w.model, null)
          : await scalar(w.engine, "call_start", run, w.tool);
        const door = kind + "_end";
        const before = await snapshot(w);
        await w.engine.query("begin");
        await scalar(w.engine, door, id, "failed", "busy", ...model ? [7, 5, 0, 0, "0.01", "EUR"] : []);
        expect(await snapshot(w)).toEqual(before);
        const last = () => scalar(other, door, id, model ? "answered" : "done", null,
          ...model ? [8, 6, 1, 0, "0.02", "USD"] : []);
        if (end === "commit") {
          await barrier(w, w.engine, other, end, "wait", () =>
            loser(w, other, door + ": run." + kind + "_over", last, kind, [model ? "answered" : "done"]));
        } else await barrier(w, w.engine, other, end, "wait", last);
        const row = await one(w.reader, `select outcome, failure, ended_at is not null as ended
          ${model ? ", trim_scale(cost) as cost, currency, input_tokens" : ""}
          from os.${model ? "run_attempts" : "tool_calls"} where id=$1`, [id]);
        expect(row).toEqual(end === "commit"
          ? { outcome: "failed", failure: "busy", ended: true,
            ...model ? { cost: "0.01", currency: "EUR", input_tokens: "7" } : {} }
          : { outcome: model ? "answered" : "done", failure: null, ended: true,
            ...model ? { cost: "0.02", currency: "USD", input_tokens: "8" } : {} });
      });
    }
  }
}

function restarts(test: Step) {
  for (const end of endings) {
    for (const door of ["engine_sweep", "engine_start"]) {
      pair(test, `A new engine against ${door}, first ${end}`, async (w, other) => {
        const { run } = await workingPart(w);
        const next = String(BigInt(w.life) + 1n);
        await w.engine.query("begin");
        expect(await scalar(w.engine, "engine_start")).toBe(next);
        if (door === "engine_start") {
          const life = await barrier(w, w.engine, other, end, "wait", () => scalar(other, door));
          expect(life).toBe(end === "commit" ? String(BigInt(w.life) + 2n) : next);
          w.life = life;
        } else if (end === "commit") {
          await barrier(w, w.engine, other, end, "wait", () =>
            loser(w, other, "engine_sweep: engine.life_over", () => sweep(w, other), "start"));
          w.life = next;
        } else {
          expect(await barrier(w, w.engine, other, end, "wait", () => sweep(w, other))).toEqual(none);
          expect(await state(w, run)).toEqual(working);
          return;
        }
        expect(await sweep(w)).toEqual(returned(run));
        expect(await state(w, run)).toEqual(outage);
      });
    }
  }

  for (const door of ["run_claim", "run_renew", "run_end"] as const) {
    pair(test, `A new engine beside an old-life ${door} that acted first`, async (w, other) => {
      const { part } = await ready(w);
      const current = door === "run_claim" ? null : await take(w, part);
      await w.engine.query("begin");
      const run = current ?? await take(w, part);
      if (door !== "run_claim") await act(w, w.engine, run, door);
      const next = await barrier(w, w.engine, other, "commit", "either", () => scalar(other, "engine_start"));
      expect(next).toBe(String(BigInt(w.life) + 1n));
      if (door === "run_claim") await deny(w, door, ["seat", w.life], "engine.life_over");
      w.life = next;
      await deny(w, "run_renew", [run], "run.not_current");
      expect(await sweep(w)).toEqual(door === "run_end" ? none : returned(run));
      expect(await state(w, run)).toEqual(door === "run_end" ? done : outage);
    });
  }

  for (const door of acts) {
    pair(test, `A waiting ${door} reads the new engine life after the run lock`, async (w, other) => {
      const { run } = await workingPart(w);
      await w.owner.query("begin");
      await one(w.owner, "select id from os.runs where id=$1 for no key update", [run]);
      await barrier(w, w.owner, other, "rollback", "wait", () =>
        loser(w, other, door + ": run.not_current", () => act(w, other, run, door), "start", door === "run_end" ? ["done"] : []),
        async () => { w.life = await scalar(w.engine, "engine_start"); });
      expect(await state(w, run)).toEqual(working);
      expect(await sweep(w)).toEqual(returned(run));
      expect(await state(w, run)).toEqual(outage);
    });
  }
}

export function atOnce(test: Step) {
  claimRaces(test);
  againstSweep(test);
  actsAtOnce(test);
  restarts(test);
}
