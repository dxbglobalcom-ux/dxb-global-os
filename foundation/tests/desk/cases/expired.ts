import { expect } from "vitest";
import {
  call, move, one, ready, scalar, stage, sweep, take, tick, written, type Stage,
} from "../../runs/fixtures/stage.ts";
import { endings, meet, pair, refusedAfterWait, withoutWaiting } from "../fixtures/barrier.ts";
import { args, deny, start, write, type Step } from "../fixtures/desk.ts";

const original = { kind: "plan", headline: "private_original", body: "private_original" };
const attempt = { kind: "open_item", headline: "private_attempt" };

function questions(w: Stage, run: string) {
  return {
    desk_write: args(w, run, attempt),
    desk_read: [run, 24_000],
    desk_headlines: [run, "all", 0],
    desk_open: [run, 1],
  };
}

async function barred(w: Stage, run: string, rule: string) {
  for (const [door, values] of Object.entries(questions(w, run))) {
    const error = await deny(w, door, values, rule);
    expect(error.message).not.toMatch(/private_original|private_attempt/i);
  }
}

async function working(w: Stage) {
  const row = await start(w);
  expect(await write(w, row.run, original)).toBe(1);
  return row;
}

async function suspend(w: Stage) {
  expect((await w.owner.query("update os.agents set status='suspended' where id=$1", [w.agent])).rowCount).toBe(1);
}

async function restart(w: Stage) {
  const prior = w.life;
  w.life = await scalar(w.engine, "engine_start");
  expect(w.life).toBe(String(BigInt(prior) + 1n));
}

export async function fourthDue(w: Stage) {
  for (let look = 1; look <= 3; look++) {
    await tick(w);
    expect(await sweep(w)).toEqual({ answer: "none", run: null, became: null });
  }
  await tick(w);
}

function successor(test: Step) {
  test("E A lost run cannot replay its request or replace its successor's result", 30_000, () => stage(async (w) => {
    const { run, part, job } = await working(w);
    const old = { kind: "result", request: w.id(), headline: "first draft" };
    expect(await write(w, run, old)).toBe(2);
    await fourthDue(w);
    expect(await sweep(w)).toEqual({ answer: "ended", run, became: "ready" });
    expect(await one(w.reader, "select outcome from os.runs where id=$1", [run])).toEqual({ outcome: "lost" });
    await barred(w, run, "run.not_current");
    const next = await take(w, part);
    expect(next).not.toBe(run);
    expect(await write(w, next, { kind: "result", replaces: 2, headline: "final draft" })).toBe(3);
    const late = async () => {
      await barred(w, run, "run.not_current");
      await deny(w, "desk_write", args(w, run, old), "run.not_current");
      await deny(w, "desk_write", args(w, run, { kind: "result", replaces: 3 }), "run.not_current");
    };
    await late();
    expect(await one(w.engine, ...call("desk_open", next, 3))).toMatchObject({
      headline: "final draft", outcome: null, stands: false, replaced_by: null,
    });
    expect(await scalar(w.engine, "run_end", next, "done")).toBe("done");
    const witness = await take(w, (await ready(w, job)).part);
    await late();
    expect(await one(w.engine, ...call("desk_open", witness, 3))).toMatchObject({
      headline: "final draft", outcome: "done", stands: true, replaced_by: null,
    });
    expect((await w.reader.query(`select number, run_id, replaces from os.desk_entries
      where job_id=$1 order by number`, [job])).rows).toEqual([
      { number: 1, run_id: run, replaces: null },
      { number: 2, run_id: run, replaces: null },
      { number: 3, run_id: next, replaces: 2 },
    ]);
  }));
}

async function withForeignRun(w: Stage, act: (job: string, run: string) => Promise<void>) {
  const { job } = await working(w);
  const { part } = await ready(w, job);
  const service = w.id();
  const run = w.id();
  await written(w, "principals", {
    id: service, kind: "service", agent_id: null, is_ceo: false, sign_in: null,
    login: "desk_other_engine_" + w.slug.replaceAll("-", "_"),
  });
  // No other service may claim here. Give it the same life and a real
  // active agent so only the service's identity can refuse the act.
  await w.owner.query(`insert into os.engines(principal_id,life,looks,started_at,looked_at)
    values ($1,$2,0,now(),now())`, [service, w.life]);
  await w.owner.query(`insert into os.runs(id,job_id,part_id,number,agent_id,opened_by,life,claimed_at,renewed_at,
    renewed_look,ended_at,outcome) values ($1,$2,$3,1,$4,$5,$6,now(),now(),0,null,null)`,
  [run, job, part, w.agent, service, w.life]);
  try {
    await move(w, "part", part, "working", run);
    await act(job, run);
  } finally {
    await move(w, "job", job, "cancelled");
    await w.owner.query("update os.runs set outcome='job_ended',ended_at=now() where id=$1", [run]);
  }
  return run;
}

const doors = ["desk_write", "desk_read", "desk_headlines", "desk_open"] as const;

function service(test: Step) {
  test("E Owner writes another service's live run, all four doors refuse it even after it ends", 30_000, () =>
    stage(async (w) => {
      const ended = await withForeignRun(w, (_, run) => barred(w, run, "run.not_yours"));
      await barred(w, ended, "run.not_yours");
    }));

  for (const door of doors) {
    test(`C ${door} refuses another service's run while its job is locked`, 30_000, () =>
      stage(async (w) => {
        await withForeignRun(w, async (job, run) => {
          const values = questions(w, run)[door];
          const error = await withoutWaiting(w, job, () => deny(w, door, values, "run.not_yours"));
          expect(error.message).not.toMatch(/private_original|private_attempt/i);
        });
      }));
  }
}

function whileWaiting(test: Step) {
  for (const door of doors) {
    for (const table of ["jobs", "runs"] as const) for (const end of endings) {
      const group = table === "jobs" ? "C" : "E";
      pair(test, `${group} ${door} waits on ${table} across a restart, holder ${end}`, async (w, other) => {
        const { run, job } = await working(w);
        const { pid } = await one(other, "select pg_backend_pid() as pid");
        await w.owner.query("begin");
        await one(w.owner, `select id from os.${table} where id=$1 for no key update`, [table === "jobs" ? job : run]);
        const ask = () => other.query(...call(door, ...questions(w, run)[door]));
        await refusedAfterWait(w, w.owner, other, end, "start", door, "run.not_current", ask, async () => {
          if (table === "jobs") {
            // The run must still be free while the worker queues on the job.
            await one(w.owner, "select id from os.runs where id=$1 for update nowait", [run]);
          } else {
            // Exactly NO KEY UPDATE on the job: SHARE conflicts, KEY SHARE passes.
            const probe = await w.owner.query("select id from os.jobs where id=$1 for share skip locked", [job]);
            expect(probe.rows).toEqual([]);
            await one(w.owner, "select id from os.jobs where id=$1 for key share nowait", [job]);
          }
          // A prior SELECT would still hold ACCESS SHARE. Inspect only the
          // waiting backend so unrelated activity cannot fail this probe.
          const locks = await w.reader.query(`select relation::regclass,mode from pg_locks
            where pid=$1 and granted and relation in ('os.desk_entries'::regclass,
              'os.desk_inputs'::regclass, 'os.desk_reads'::regclass)`, [pid]);
          expect(locks.rows).toEqual([]);
          await restart(w);
        });
        expect(await one(w.reader, "select ended_at from os.runs where id=$1", [run])).toEqual({ ended_at: null });
      });
    }
    pair(test, `E ${door} can still act after a restart rolled back during its wait`, async (w, other) => {
      const { run } = await working(w);
      await w.owner.query("begin");
      await one(w.owner, "select id from os.runs where id=$1 for no key update", [run]);
      const reply = await meet(w, w.owner, other, "rollback", () => other.query(...call(door, ...questions(w, run)[door])),
        async () => {
          await w.engine.query("begin");
          try {
            expect(await scalar(w.engine, "engine_start")).toBe(String(BigInt(w.life) + 1n));
          } finally {
            await w.engine.query("rollback");
          }
        });
      expect(reply.rows).toHaveLength(door === "desk_read" ? 3 : 1);
      if (door === "desk_write") expect(Object.values(reply.rows[0])).toEqual([2]);
      else expect(reply.rows.at(-1)).toMatchObject({ headline: "private_original" });
    });
  }
}

export function expired(test: Step) {
  test("E All four doors refuse an ended run or one no row holds", 30_000, () => stage(async (w) => {
    const { run } = await working(w);
    await barred(w, w.missing, "22023");
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    await barred(w, run, "run.not_current");
    // Shape before the run, the run before visibility and ownership.
    await deny(w, "desk_write", args(w, run, { kind: "brief", body: "brief" }), "22023");
    await deny(w, "desk_read", [run, 19_999], "22023");
    await deny(w, "desk_headlines", [run, "all", -1], "22023");
    await deny(w, "desk_open", [run, 0], "22023");
    await deny(w, "desk_open", [run, 2], "run.not_current");
    const worker = await ready(w);
    const other = await take(w, worker.part);
    expect(await scalar(w.engine, "run_end", other, "failed")).toBe("failed");
    await deny(w, "desk_write", args(w, other, original), "run.not_current");
  }));

  for (const status of ["cancelled", "failed"]) {
    test("E Four doors refuse an open run whose job is " + status, 30_000, () => stage(async (w) => {
      const { run, job } = await working(w);
      await move(w, "job", job, status);
      await barred(w, run, "run.job_ended");
    }));
  }

  test("E Four doors refuse an open run from an earlier life before any sweep", 30_000, () => stage(async (w) => {
    const { run } = await working(w);
    await restart(w);
    await barred(w, run, "run.not_current");
    expect(await one(w.reader, "select ended_at from os.runs where id=$1", [run])).toEqual({ ended_at: null });
  }));

  test("E Four doors refuse suspension, job end precedes it and a restart precedes both", 30_000, () => stage(async (w) => {
    const { run, job } = await working(w);
    await suspend(w);
    await barred(w, run, "run.agent_not_active");
    await move(w, "job", job, "cancelled");
    await barred(w, run, "run.job_ended");
    await restart(w);
    await barred(w, run, "run.not_current");
  }));
  successor(test);
  service(test);
  whileWaiting(test);
}
