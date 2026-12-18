import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { deny, move, one, ready, scalar, snapshot, stage, sweep, take, type Stage } from "../fixtures/stage.ts";
import { beat, ended, restart, silent, suspend, working } from "./ends.ts";
import { emptyStartIds, late, opened, unknownSpend } from "./spending.ts";
import { status } from "./law.ts";

async function barred(w: Stage, run: string, rule: string) {
  if (rule === "run.job_ended" || rule === "run.agent_not_active") {
    await emptyStartIds(w, run);
  }
  await deny(w, "run_renew", [run], rule);
  await deny(w, "attempt_start", [run, w.model, null], rule);
  await deny(w, "call_start", [run, w.tool], rule);
  if (rule === "run.not_current") {
    for (const word of ["done", "failed", "broken"]) await deny(w, "run_end", [run, word], rule);
  }
}

export function fences(test: Step) {
  test("E The private act check returns the run's job, part and acting principal", LOOK_MS, () => stage(async (w) => {
    // Let the real login reach the private function through a temporary
    // owner door on the disposable instance. Its own ACL stays untouched.
    const probe = "os.check_act_for_test";
    await w.owner.query(`create function ${probe}(pg_catalog.uuid)
      returns table(job pg_catalog.uuid, part pg_catalog.uuid, actor pg_catalog.uuid)
      language sql security definer set search_path = pg_catalog, pg_temp
      as $$ select * from os.fn_run_may_act($1) $$`);
    try {
      await w.owner.query(`grant execute on function ${probe}(uuid) to os_engine`);
      for (const [lane, actor] of [["seat", w.worker], ["machine", w.service]]) {
        const row = await working(w, { lane });
        expect(await one(w.engine, `select * from ${probe}($1)`, [row.run]))
          .toEqual({ job: row.job, part: row.part, actor });
      }
    } finally {
      await w.owner.query(`drop function ${probe}(uuid)`);
    }
  }));

  test("E Missing and empty ids, invalid worker ends, shape before current life", LOOK_MS, () => stage(async (w) => {
    const { run } = await working(w);
    for (const id of [null, w.missing]) {
      await deny(w, "run_renew", [id], "22023");
      await deny(w, "run_end", [id, "done"], "22023");
      await deny(w, "attempt_start", [id, w.model, null], "22023");
      await deny(w, "attempt_start", [run, id, null], "22023");
      await deny(w, "call_start", [id, w.tool], "22023");
      await deny(w, "call_start", [run, id], "22023");
      await deny(w, "attempt_end", [id, "answered", null, ...unknownSpend], "22023");
      await deny(w, "call_end", [id, "done", null], "22023");
    }
    await deny(w, "attempt_start", [run, w.model, w.missing], "22023");
    for (const word of [null, "", "DONE", "lost", "outage", "withdrawn", "job_ended", "paused"]) {
      await deny(w, "run_end", [run, word], "22023");
    }
    await restart(w);
    await deny(w, "run_end", [run, "lost"], "22023");
  }));

  for (const field of ["model", "tool", "replaces"]) {
    test("E run.not_current precedes a missing " + field + " row", LOOK_MS, () => stage(async (w) => {
      const { run } = await working(w);
      expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
      if (field === "tool") await deny(w, "call_start", [run, w.missing], "run.not_current");
      else {
        const args = field === "model" ? [run, w.missing, null] : [run, w.model, w.missing];
        await deny(w, "attempt_start", args, "run.not_current");
      }
    }));
  }

  test("E Empty model and tool ids precede run.not_current", LOOK_MS, () => stage(async (w) => {
    const { run } = await working(w);
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    await emptyStartIds(w, run);
  }));

  for (const when of ["swept", "successor", "one start", "two starts", "worker ended"]) {
    test("E Fenced at every act, late records alone survive " + when, LOOK_MS, () => stage(async (w) => {
      const row = await working(w);
      const pair = await opened(w, row.job, row.run);
      if (when === "swept" || when === "successor") {
        await silent(w, row.run);
        if (when === "successor") {
          const next = await take(w, row.part);
          expect(next).not.toBe(row.run);
          await status(w, row.part, "working", 1);
          expect((await beat(w, next)).outcome).toBeNull();
        }
      } else if (when === "worker ended") {
        await scalar(w.engine, "run_end", row.run, "done");
      } else {
        const original = w.life;
        await restart(w);
        if (when === "two starts") await restart(w);
        await deny(w, "run_claim", ["seat", original], "engine.life_over");
        await deny(w, "engine_sweep", [original], "engine.life_over");
        expect((await beat(w, row.run)).outcome).toBeNull();
      }
      await barred(w, row.run, "run.not_current");
      await late(w, row.job, pair);
    }));
  }

  test("E Rolled back start leaves all acts, claim and sweep available", LOOK_MS, () => stage(async (w) => {
    const row = await working(w);
    const before = await snapshot(w);
    await w.engine.query("begin");
    try {
      expect(await scalar(w.engine, "engine_start")).toBe(String(BigInt(w.life) + 1n));
    } finally {
      await w.engine.query("rollback");
    }
    expect(await snapshot(w)).toEqual(before);
    await scalar(w.engine, "run_renew", row.run);
    const pair = await opened(w, row.job, row.run);
    await late(w, row.job, pair);
    expect(await scalar(w.engine, "run_end", row.run, "done")).toBe("done");
    await take(w, (await ready(w)).part);
    expect(await sweep(w)).toEqual({ answer: "none", run: null, became: null });
  }));

  for (const reason of ["job_ended", "withdrawn"]) {
    for (const action of ["done", "failed", "broken", "sweep"]) {
      test("E " + reason + " before four looks, " + action, LOOK_MS, () => stage(async (w) => {
        const row = await working(w, { attempts: 1 });
        const pair = await opened(w, row.job, row.run);
        const cancelled = reason === "job_ended";
        if (cancelled) await move(w, "job", row.job, "cancelled");
        else await suspend(w);
        await barred(w, row.run, cancelled ? "run.job_ended" : "run.agent_not_active");
        if (action === "sweep") {
          expect(await sweep(w)).toEqual(ended(row.run, cancelled ? "working" : "ready"));
        } else expect(await scalar(w.engine, "run_end", row.run, action)).toBe(reason);
        await status(w, row.part, cancelled ? "working" : "ready", 1);
        expect((await beat(w, row.run)).outcome).toBe(reason);
        if (!cancelled) expect(await one(w.reader,
          "select actor_id from os.events where run_id=$1 and type='part.ready'", [row.run])).toEqual({ actor_id: w.service });
        await barred(w, row.run, "run.not_current");
        await late(w, row.job, pair);
      }));
    }
  }

  test("E run_end records job_ended even when the agent is suspended", LOOK_MS, () => stage(async (w) => {
    const row = await working(w, { attempts: 1 });
    await move(w, "job", row.job, "cancelled");
    await suspend(w);
    const before = await beat(w, row.run);
    expect(await scalar(w.engine, "run_end", row.run, "broken")).toBe("job_ended");
    expect(await beat(w, row.run)).toEqual({ ...before, outcome: "job_ended", ended_at: expect.any(String) });
    await status(w, row.part, "working", 1);
  }));

  test("E Job end precedes suspension, earlier life precedes both for the worker", LOOK_MS, () => stage(async (w) => {
    const row = await working(w);
    await suspend(w);
    await move(w, "job", row.job, "cancelled");
    await barred(w, row.run, "run.job_ended");
    await restart(w);
    await barred(w, row.run, "run.not_current");
    expect(await sweep(w)).toEqual(ended(row.run, "working"));
    expect((await beat(w, row.run)).outcome).toBe("job_ended");
  }));

  test("E A missing agent principal stops acts and causes withdrawal", LOOK_MS, () => stage(async (w) => {
    const row = await working(w);
    // Only the service acted so far. The principal has no event referencing it.
    expect((await w.owner.query("delete from os.principals where id=$1", [w.worker])).rowCount).toBe(1);
    await barred(w, row.run, "run.agent_not_active");
    expect(await sweep(w)).toEqual(ended(row.run, "ready"));
    expect((await beat(w, row.run)).outcome).toBe("withdrawn");
    await status(w, row.part, "ready", 0);
  }));
}
