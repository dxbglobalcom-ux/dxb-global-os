import { DatabaseError } from "pg";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { call, engine, move, one, refused, scalar, snapshot, stage, type Stage } from "../fixtures/stage.ts";
import { barrier, loser } from "./barrier.ts";
import { beat, outcomes, restart, suspend, unswept, working } from "./ends.ts";
import { status } from "./law.ts";

const probe = "end_run_for_test";
const request = (run: string, outcome: string) => call(probe, run, outcome);

// No lock or outcome translation in this caller. Keep the private function's ACL intact.
function direct(test: Step, title: string, body: (w: Stage) => Promise<void>) {
  test("E fn_run_over " + title, LOOK_MS, () => stage(async (w) => {
    await w.owner.query(`create function os.${probe}(pg_catalog.uuid,pg_catalog.text)
      returns table(ended_as pg_catalog.text,became pg_catalog.text)
      language sql security definer set search_path = pg_catalog, pg_temp
      as $$ select * from os.fn_run_over($1,$2) $$`);
    try {
      await w.owner.query(`grant execute on function os.${probe}(uuid,text) to os_engine`);
      await body(w);
    } finally {
      await w.owner.query("rollback");
      await w.engine.query("rollback");
      await w.owner.query(`drop function os.${probe}(uuid,text)`);
    }
  }));
}

function locking(test: Step) {
  direct(test, "waits for the job with the run still free", async (w) => {
    const { job, run, part } = await working(w);
    await w.owner.query("begin");
    await one(w.owner, "select id from os.jobs where id=$1 for no key update", [job]);
    const reply = await barrier(w, w.owner, w.engine, "rollback", "wait",
      () => one(w.engine, ...request(run, "done")), async () => {
        await one(w.owner, "select id from os.runs where id=$1 for update nowait", [run]);
      });
    expect(reply).toEqual({ ended_as: "done", became: "done" });
    await status(w, part, "done", 0);
  });

  direct(test, "holds the job while waiting for the run", async (w) => {
    const { job, run } = await working(w);
    await w.owner.query("begin");
    await one(w.owner, "select id from os.runs where id=$1 for no key update", [run]);
    const reply = await barrier(w, w.owner, w.engine, "rollback", "wait",
      () => one(w.engine, ...request(run, "broken")), async () => {
        await w.reader.query("begin");
        try {
          await w.reader.query("set local role os_owner");
          await expect(w.reader.query("select id from os.jobs where id=$1 for share nowait", [job]))
            .rejects.toMatchObject({ code: "55P03" });
        } finally {
          await w.reader.query("rollback");
        }
      });
    expect(reply).toEqual({ ended_as: "broken", became: "ready" });
  });

  direct(test, "refuses run.not_current after the holder commits an end", async (w) => {
    const { run, part } = await working(w);
    await w.engine.query("begin");
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    await engine((other) => barrier({ ...w, reader: w.owner }, w.engine, other, "commit", "wait", () =>
      loser(w, other, "fn_run_over: run.not_current", () => one(other, ...request(run, "broken")), "run_end", ["broken"])));
    await status(w, part, "done", 0);
    expect((await beat(w, run)).outcome).toBe("done");
  });

  direct(test, "lost waits or refuses while the part alone is held", async (w) => {
    const { job, run, part } = await working(w);
    await unswept(w, job);
    const before = await snapshot(w);
    await w.owner.query("begin");
    await one(w.owner, "select id from os.parts where id=$1 for no key update", [part]);
    let released = false;
    const result = await barrier(w, w.owner, w.engine, "rollback", "either", async () => {
      try {
        const reply = await one(w.engine, ...request(run, "lost"));
        expect(released, "success while the part was still held").toBe(true);
        return reply;
      } catch (error) {
        if (!(error instanceof DatabaseError) || error.code !== "55P03") throw error;
        return null;
      }
    }, async () => {
      expect(await snapshot(w)).toEqual(before);
      released = true;
    });
    if (result === null) {
      expect(await snapshot(w)).toEqual(before);
      expect(await one(w.engine, ...request(run, "lost"))).toEqual({ ended_as: "lost", became: "ready" });
    } else expect(result).toEqual({ ended_as: "lost", became: "ready" });
    await status(w, part, "ready", 1);
    expect((await beat(w, run)).outcome).toBe("lost");
  });
}

export function privateEnds(test: Step) {
  for (const [outcome, became, count] of outcomes) {
    direct(test, "returns one row and records " + outcome, async (w) => {
      const row = await working(w);
      if (outcome === "job_ended") await move(w, "job", row.job, "cancelled");
      if (outcome === "withdrawn") await suspend(w);
      if (outcome === "outage") await restart(w);
      if (outcome === "lost") await unswept(w, row.job);
      const before = await beat(w, row.run);
      expect(await one(w.engine, ...request(row.run, outcome))).toEqual({ ended_as: outcome, became });
      expect(await beat(w, row.run)).toEqual({ ...before, outcome, ended_at: expect.any(String) });
      await status(w, row.part, became, count);
      const prefix = "os.fn_run_over: run.not_current:";
      await refused(w, w.engine, request(row.run, outcome), { code: "OS001", prefix });
    });
  }

  direct(test, "a pause needs this run's request", async (w) => {
    const { run } = await working(w);
    await refused(w, w.engine, request(run, "paused"), { code: "OS001", prefix: "os.fn_run_over: run.request_mismatch:" });
    expect(await one(w.engine, ...request(run, "done"))).toEqual({ ended_as: "done", became: "done" });
  });

  direct(test, "rejects job_ended on a live job without writing", async (w) => {
    const { run } = await working(w);
    const prefix = "os.fn_run_over:";
    await refused(w, w.engine, request(run, "job_ended"), { code: "22023", prefix });
  });

  direct(test, "overrides broken on a cancelled job", async (w) => {
    const row = await working(w);
    await move(w, "job", row.job, "cancelled");
    expect(await one(w.engine, ...request(row.run, "broken"))).toEqual({ ended_as: "job_ended", became: "working" });
    expect((await beat(w, row.run)).outcome).toBe("job_ended");
    await status(w, row.part, "working", 0);
  });

  locking(test);
}
