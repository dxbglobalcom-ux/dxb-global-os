import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { call, claim, deny, move, needs, one, part, ready, refused, scalar, snapshot, stage, sweep, take, tick, type Stage } from "../fixtures/stage.ts";
import { nothing } from "./claims.ts";
import { status } from "./law.ts";

export const none = { answer: "none", run: null, became: null };
const again = { answer: "again", run: null, became: null };
export const ended = (run: string, became: string) => ({ answer: "ended", run, became });
export const beat = (w: Stage, run: string) => one(w.reader,
  "select renewed_at::text, renewed_look, outcome, ended_at::text from os.runs where id=$1", [run]);
const clock = (w: Stage) => one(w.reader,
  "select life, looks, started_at::text, looked_at::text from os.engines where principal_id=$1", [w.service]);
export async function working(w: Stage, options: { lane?: string; attempts?: number } = {}) {
  const row = await ready(w, undefined, options);
  return { ...row, run: await take(w, row.part, options.lane) };
}
export async function restart(w: Stage) {
  const prior = await clock(w);
  const { at } = await one(w.reader, "select clock_timestamp()::text as at");
  w.life = await scalar(w.engine, "engine_start");
  expect(w.life).toBe(String(BigInt(prior.life) + 1n));
  expect(await one(w.reader, `select life,looks,started_at between $2 and clock_timestamp() started,
    looked_at between $2 and clock_timestamp() looked from os.engines where principal_id=$1`, [w.service, at]))
    .toEqual({ life: w.life, looks: prior.looks, started: true, looked: true });
}

export async function silent(w: Stage, run: string, became = "ready") {
  for (const expected of [none, none, none, ended(run, became)]) {
    await tick(w);
    expect(await sweep(w)).toEqual(expected);
  }
}

export async function suspend(w: Stage, state = "suspended") {
  expect((await w.owner.query("update os.agents set status=$2 where id=$1", [w.agent, state])).rowCount).toBe(1);
}

// Hold the job while the owner advances the clock in separate transactions.
export async function unswept(w: Stage, job: string) {
  await w.reader.query("begin");
  try {
    await w.reader.query("set local role os_owner");
    await one(w.reader, "select id from os.jobs where id=$1 for no key update", [job]);
    for (const answer of [none, none, none, again]) {
      await tick(w);
      expect(await sweep(w)).toEqual(answer);
    }
  } finally {
    await w.reader.query("rollback");
  }
}

export const outcomes = [
  ["done", "done", 0, "worker"],
  ["failed", "failed", 0, "worker"],
  ["broken", "ready", 1, "service"],
  ["lost", "ready", 1, "service"],
  ["outage", "ready", 0, "service"],
  ["withdrawn", "ready", 0, "service"],
  ["job_ended", "working", 0, null],
] as const;

export function endings(test: Step) {
  test("E A vetoed part move rolls back the claim or the whole end", LOOK_MS, () => stage(async (w) => {
    const row = await ready(w);
    // Fail at the part after the door has already had to write its run.
    // No application code is replaced. Remove the probe even on a failed assertion.
    await w.owner.query(`create function os.veto_part_move() returns trigger language plpgsql
      as $$ begin raise exception 'test veto at part'; end $$`);
    const veto = async (target: string, args: unknown[]) => {
      try {
        await w.owner.query(`create trigger veto_part_move after update on os.parts
          for each row when (old.status <> new.status) execute function os.veto_part_move()`);
        await refused(w, w.engine, call(target, ...args), { code: "P0001", prefix: "test veto at part" });
      } finally {
        await w.owner.query("drop trigger if exists veto_part_move on os.parts");
      }
    };
    try {
      await veto("run_claim", ["seat", w.life]);
      const run = await take(w, row.part);
      await veto("run_end", [run, "broken"]);
      await status(w, row.part, "working", 0);
      await restart(w);
      await veto("engine_sweep", [w.life]);
      expect(await sweep(w)).toEqual(ended(run, "ready"));
    } finally {
      await w.owner.query("drop function os.veto_part_move()");
    }
  }));

  for (const [outcome, to, count, by] of outcomes) {
    test("E End table " + outcome, LOOK_MS, () => stage(async (w) => {
      const row = await working(w);
      const old = await beat(w, row.run);
      if (outcome === "job_ended") await move(w, "job", row.job, "cancelled");
      if (outcome === "withdrawn") await suspend(w);
      if (outcome === "outage") await restart(w);
      const topic = "os:job:" + row.job;
      const looks = () => one(w.reader, "select count(*)::int n from realtime.messages where topic=$1 and event='look'", [topic]);
      const before = await looks();
      if (outcome === "lost") await silent(w, row.run);
      else if (outcome === "outage" || outcome === "withdrawn" || outcome === "job_ended") {
        expect(await sweep(w)).toEqual(ended(row.run, to));
      } else expect(await scalar(w.engine, "run_end", row.run, outcome)).toBe(to);
      expect(await looks()).toEqual({ n: before.n + 1 });
      await status(w, row.part, to, count);
      expect(await beat(w, row.run)).toEqual({ ...old, outcome, ended_at: expect.any(String) });
      const events = await w.reader.query(`select type,actor_id,run_id,part_id from os.events
        where job_id=$1 and payload->>'from'='working' and part_id is not null`, [row.job]);
      expect(events.rows).toEqual(by ? [{ type: "part." + to, actor_id: w[by], run_id: row.run, part_id: row.part }] : []);
      expect(await sweep(w)).toEqual(none);
      await deny(w, "run_end", [row.run, "done"], "run.not_current");
    }));
  }

  test("E Three silent losses stop the part and alert once", LOOK_MS, () => stage(async (w) => {
    const row = await ready(w);
    for (const [attempts, to] of [[1, "ready"], [2, "ready"], [3, "blocked"]] as const) {
      const run = await take(w, row.part);
      await silent(w, run, to);
      expect((await beat(w, run)).outcome).toBe("lost");
      await status(w, row.part, to, attempts);
      const alerts = await w.reader.query(`select e.run_id,e.id=p.status_event_id as current_move
        from os.alerts a join os.events e on e.id=a.event_id join os.parts p on p.id=e.part_id
        where p.id=$1`, [row.part]);
      expect(alerts.rows).toEqual(to === "blocked" ? [{ run_id: run, current_move: true }] : []);
    }
    expect(await claim(w)).toEqual(nothing);
  }));

  for (const outcome of ["outage", "withdrawn"]) {
    test("E Three times " + outcome + " costs no loss", LOOK_MS, () => stage(async (w) => {
      const row = await ready(w);
      for (let n = 1; n <= 3; n++) {
        const run = await take(w, row.part);
        if (outcome === "outage") await restart(w);
        else await suspend(w);
        expect(await sweep(w)).toEqual(ended(run, "ready"));
        expect((await beat(w, run)).outcome).toBe(outcome);
        await status(w, row.part, "ready", 0);
        if (outcome === "withdrawn") await suspend(w, "active");
      }
    }));
  }

  for (const outcome of ["broken", "lost", "outage", "withdrawn"]) {
    test("E Unfinished dependency sends " + outcome + " to waiting", LOOK_MS, () => stage(async (w) => {
      const row = await working(w, { attempts: 1 });
      await needs(w, row.job, row.part, await part(w, row.job)); // injected late
      if (outcome === "broken") expect(await scalar(w.engine, "run_end", row.run, "broken")).toBe("waiting");
      else if (outcome === "lost") await silent(w, row.run, "waiting");
      else {
        if (outcome === "withdrawn") await suspend(w);
        else await restart(w);
        expect(await sweep(w)).toEqual(ended(row.run, "waiting"));
      }
      await status(w, row.part, "waiting", outcome === "broken" || outcome === "lost" ? 2 : 1);
      expect((await beat(w, row.run)).outcome).toBe(outcome);
    }));
  }

  test("E Look threshold 29, 30, many calls and a clock ahead", LOOK_MS, () => stage(async (w) => {
    await tick(w, 29);
    const before = await clock(w);
    expect(await sweep(w)).toEqual(none);
    expect(await clock(w)).toEqual(before);
    for (const [seconds, increment] of [[30, 1], [-3600, 2]]) {
      await tick(w, seconds);
      const old = await clock(w);
      expect(await sweep(w)).toEqual(none);
      const counted = await clock(w);
      expect(counted.looks).toBe(String(BigInt(before.looks) + BigInt(increment)));
      expect(counted.looked_at).not.toBe(old.looked_at);
      for (let n = 0; n < 8; n++) expect(await sweep(w)).toEqual(none);
      expect(await clock(w)).toEqual(counted);
    }
    await restart(w);
  }));

  test("E A day costs one look, a beat resets four looks and sends nothing", LOOK_MS, () => stage(async (w) => {
    const { run } = await working(w);
    const prior = await beat(w, run);
    await tick(w, 86400);
    expect(await beat(w, run)).toEqual(prior);
    expect(await sweep(w)).toEqual(none);
    expect((await clock(w)).looks).toBe(String(BigInt(prior.renewed_look) + 1n));
    await tick(w);
    expect(await sweep(w)).toEqual(none);
    const before = await snapshot(w);
    const { at } = await one(w.reader, "select clock_timestamp()::text as at");
    await scalar(w.engine, "run_renew", run);
    expect(await one(w.reader, "select renewed_at between $2 and clock_timestamp() as fresh from os.runs where id=$1", [run, at]))
      .toEqual({ fresh: true });
    const after = await snapshot(w);
    expect(after).toEqual({ ...before, runs: after.runs });
    const beatNow = await beat(w, run);
    expect(beatNow.renewed_at).not.toBe(prior.renewed_at);
    expect(beatNow.renewed_look).toBe(String(BigInt(prior.renewed_look) + 2n));
    await silent(w, run);
    await deny(w, "run_renew", [run], "run.not_current");
  }));

  for (const reason of ["job_ended", "outage", "withdrawn"]) {
    test("E Oldest beat breaks a tie within " + reason, LOOK_MS, () => stage(async (w) => {
      const a = await working(w);
      const b = await working(w);
      await scalar(w.engine, "run_renew", a.run);
      expect(await one(w.reader, `select b.renewed_at < a.renewed_at as earlier
        from os.runs a, os.runs b where a.id=$1 and b.id=$2`, [a.run, b.run])).toEqual({ earlier: true });
      if (reason === "outage") await restart(w);
      if (reason === "withdrawn") await suspend(w);
      if (reason === "job_ended") {
        await move(w, "job", a.job, "cancelled");
        await move(w, "job", b.job, "failed");
      }
      for (const run of [b.run, a.run]) {
        expect(await sweep(w)).toEqual(ended(run, reason === "job_ended" ? "working" : "ready"));
        expect((await beat(w, run)).outcome).toBe(reason);
      }
      expect(await sweep(w)).toEqual(none);
    }));
  }

  test("E A day without looks does not end a silent run until its fourth look", LOOK_MS, () => stage(async (w) => {
    const { run } = await working(w);
    const start = await beat(w, run);
    await tick(w, 86400);
    expect(await beat(w, run)).toEqual(start);
    for (const seconds of [0, 30, 30]) {
      if (seconds) await tick(w, seconds);
      expect(await sweep(w)).toEqual(none);
      expect(await beat(w, run)).toEqual(start);
    }
    await tick(w);
    expect(await sweep(w)).toEqual(ended(run, "ready"));
    expect((await beat(w, run)).outcome).toBe("lost");
  }));

  for (const action of ["renew", "finish"]) {
    test("E Four looks old but unswept can " + action, LOOK_MS, () => stage(async (w) => {
      const { run, job } = await working(w);
      await unswept(w, job);
      if (action === "renew") {
        await scalar(w.engine, "run_renew", run);
        expect((await beat(w, run)).renewed_look).toBe((await clock(w)).looks);
        expect(await sweep(w)).toEqual(none);
      } else {
        expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
        expect((await beat(w, run)).outcome).toBe("done");
      }
    }));
  }

  test("E Sweep orders job end, outage, withdrawal, loss and oldest beat, one per call", LOOK_MS, () => stage(async (w) => {
    const outage = await working(w);
    const cancelled = await working(w);
    await restart(w);
    const renewed = await working(w, { lane: "machine" });
    const older = await working(w, { lane: "machine" });
    const inactive = await working(w);
    await scalar(w.engine, "run_renew", renewed.run);
    await w.reader.query("begin");
    try {
      await w.reader.query("set local role os_owner");
      await w.reader.query("select id from os.jobs where id=any($1::uuid[]) for no key update", [w.jobs]);
      for (let n = 0; n < 4; n++) {
        await tick(w);
        expect(await sweep(w)).toEqual(again);
      }
    } finally {
      await w.reader.query("rollback");
    }
    await suspend(w);
    await move(w, "job", cancelled.job, "cancelled");
    for (const [run, reason, left] of [
      [cancelled.run, "job_ended", 4], [outage.run, "outage", 3], [inactive.run, "withdrawn", 2],
      [older.run, "lost", 1], [renewed.run, "lost", 0],
    ] as const) {
      const result = await sweep(w);
      expect(result).toEqual(ended(run, reason === "job_ended" ? "working" : "ready"));
      expect((await beat(w, run)).outcome).toBe(reason);
      expect(await one(w.reader, "select count(*)::int n from os.runs where job_id=any($1::uuid[]) and ended_at is null", [w.jobs]))
        .toEqual({ n: left });
    }
    expect(await sweep(w)).toEqual(none);
  }));
}
