import { prepareChoice } from "../fixtures/offer.ts";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { claim, deny, job, move, needs, one, part, ready, scalar, snapshot, stage, take, type Stage } from "../fixtures/stage.ts";
import { nothing, ownerRun } from "./claims.ts";

async function wakes(w: Stage, expected: number, act: () => Promise<unknown>) {
  await w.reader.query("select 1");
  const count = w.wakes.length;
  await act();
  await w.reader.query("select 1");
  expect(w.wakes.slice(count).map((m) => m.payload)).toEqual(Array(expected).fill(""));
}

const alerts = async (w: Stage) => (await w.reader.query(`
  select a.event_id,e.part_id,e.run_id from os.alerts a join os.events e on e.id=a.event_id
  where e.job_id=any($1::uuid[]) order by a.event_id`, [w.jobs])).rows;

export async function status(w: Stage, id: string, word: string, attempts: number) {
  expect(await one(w.reader, "select status,attempts from os.parts where id=$1", [id])).toEqual({ status: word, attempts });
}

export function law(test: Step) {
  test("W Entry needs this part's open run, after pair and routing, before readiness", LOOK_MS, () => stage(async (w) => {
    const parent = await job(w);
    const child = await part(w, parent);
    const ask = (rule: string, run: string | null = null) =>
      deny(w, "part_transition", [child, "working", w.actor, run], rule, w.owner);
    await ask("part.no_such_move");
    await move(w, "part", child, "ready");
    await ask("part.job_not_routed");
    await move(w, "job", parent, "routed");
    await ask("part.no_open_run");
    const ended = await take(w, child);
    await scalar(w.engine, "run_end", ended, "broken");
    await ask("part.no_open_run", ended);
    const first = await job(w, { priority: 2 });
    await move(w, "job", first, "routed");
    const other = await take(w, (await ready(w, first)).part);
    await ask("part.no_open_run", other);
    await needs(w, parent, child, await part(w, parent));
    await ask("part.no_open_run");
  }));

  test("W Owner writes an open run, omission or substitution still refuses entry", LOOK_MS, () => stage(async (w) => {
    const other = await take(w, (await ready(w)).part);
    const row = await ready(w);
    const id = await ownerRun(w, row);
    for (const run of [null, other]) {
      await deny(w, "part_transition", [row.part, "working", w.actor, run], "part.no_open_run", w.owner);
    }
    await move(w, "part", row.part, "working", id);
    await status(w, row.part, "working", 0);
  }));

  test("W Owner writes the ready part's own open run, entry still needs its dependency done", LOOK_MS, () => stage(async (w) => {
    const row = await ready(w);
    const dependency = await ready(w, row.job, { lane: "machine" });
    const work = await take(w, dependency.part, "machine");
    // Plant the edge after readiness so the transition must check it again.
    await needs(w, row.job, row.part, dependency.part);
    const run = await ownerRun(w, row);
    await deny(w, "part_transition", [row.part, "working", w.actor, run], "part.dependency_not_done", w.owner);
    expect(await scalar(w.engine, "run_end", work, "done")).toBe("done");
    await move(w, "part", row.part, "working", run);
    await status(w, row.part, "working", 0);
  }));

  test("W Open run bars all five exits even without the run argument", LOOK_MS, () => stage(async (w) => {
    const row = await ready(w);
    const run = await take(w, row.part);
    for (const id of [run, null]) for (const to of ["waiting", "ready", "done", "failed", "blocked"]) {
      await deny(w, "part_transition", [row.part, to, w.actor, id], "part.run_open", w.owner);
    }
    await deny(w, "part_transition", [row.part, "working", w.actor, run], "part.no_such_move", w.owner);
    await needs(w, row.job, row.part, await part(w, row.job));
    await deny(w, "part_transition", [row.part, "ready", w.actor, run], "part.run_open", w.owner);
  }));

  jobAlerts(test);

  test("W Missing run at the writer and both moves, real run may act across jobs", LOOK_MS, () => stage(async (w) => {
    const j = await job(w);
    const p = await part(w, j);
    await deny(w, "fn_event", ["job.routed", w.actor, null, null, j, null, w.missing, { from: "received" }, false], "22023", w.owner);
    await deny(w, "job_transition", [j, "routed", w.actor, null, w.missing], "22023", w.owner);
    await deny(w, "part_transition", [p, "ready", w.actor, w.missing], "22023", w.owner);
    // Both pairs are forbidden. A missing run must still be diagnosed
    // by the transition itself, before the pair or any event write.
    await deny(w, "job_transition", [j, "working", w.actor, null, w.missing], "22023", w.owner);
    await deny(w, "part_transition", [p, "done", w.actor, w.missing], "22023", w.owner);
    const run = await take(w, (await ready(w)).part);
    await move(w, "job", j, "routed", run);
    await move(w, "part", p, "ready", run);
    expect((await w.reader.query("select type,run_id from os.events where job_id=$1 order by id", [j])).rows)
      .toEqual([{ type: "job.routed", run_id: run }, { type: "part.ready", run_id: run }]);
  }));

  for (const end of ["done", "failed", "blocked"]) {
    test("W Count survives until " + end + " returns to waiting", LOOK_MS, () => stage(async (w) => {
      const row = await ready(w, undefined, { cap: 2 });
      const p = row.part;
      await scalar(w.engine, "run_end", await take(w, p), "broken");
      await status(w, p, "ready", 1);
      const run = await take(w, p);
      await status(w, p, "working", 1);
      expect(await scalar(w.engine, "run_end", run, end === "blocked" ? "broken" : end)).toBe(end);
      await status(w, p, end, end === "blocked" ? 2 : 1);
      const before = await alerts(w);
      expect(before).toHaveLength(end === "blocked" ? 1 : 0);
      await move(w, "part", p, "waiting");
      await status(w, p, "waiting", 0);
      expect(await alerts(w)).toEqual(before);
    }));
  }

  test("W Only the asked block alerts, the entire cascade carries its run", LOOK_MS, () => stage(async (w) => {
    const row = await ready(w);
    const a = row.part;
    const b = await part(w, row.job, { attempts: 1 });
    const c = await part(w, row.job);
    await needs(w, row.job, b, a);
    await needs(w, row.job, c, b);
    for (const [count, word] of [[1, "ready"], [2, "ready"], [3, "blocked"]] as const) {
      const run = await take(w, a);
      expect(await scalar(w.engine, "run_end", run, "broken")).toBe(word);
      await status(w, a, word, count);
      const event = await one(w.reader, "select status_event_id as id from os.parts where id=$1", [a]);
      expect(await alerts(w)).toEqual(count === 3 ? [{ event_id: event.id, part_id: a, run_id: run }] : []);
      if (count < 3) continue;
      await status(w, b, "blocked", 1);
      await status(w, c, "blocked", 0);
      expect((await w.reader.query(`select part_id,run_id,actor_id,payload from os.events
        where job_id=$1 and type='part.blocked' order by id`, [row.job])).rows).toEqual([
        { part_id: a, run_id: run, actor_id: w.service, payload: { from: "working" } },
        { part_id: b, run_id: run, actor_id: w.service, payload: { from: "waiting", after: a } },
        { part_id: c, run_id: run, actor_id: w.service, payload: { from: "waiting", after: a } },
      ]);
    }
    expect(await claim(w)).toEqual(nothing);
  }));

  test("W Unasked ready and waiting retain the count and carry the acting run", LOOK_MS, () => stage(async (w) => {
    const row = await ready(w);
    const child = await part(w, row.job, { attempts: 1 });
    await needs(w, row.job, child, row.part);
    const run = await take(w, row.part);
    await wakes(w, 1, () => scalar(w.engine, "run_end", run, "done"));
    await status(w, child, "ready", 1);
    await wakes(w, 0, () => move(w, "part", row.part, "waiting", run));
    await status(w, child, "waiting", 1);
    expect((await w.reader.query("select type,run_id,actor_id from os.events where part_id=$1 order by id", [child])).rows)
      .toEqual([{ type: "part.ready", run_id: run, actor_id: w.worker }, { type: "part.waiting", run_id: run, actor_id: w.actor }]);
    expect(await alerts(w)).toEqual([]);
  }));

  test("W A worker can finish while the job waits, its failure blocks without an alert", LOOK_MS, () => stage(async (w) => {
    const parent = await job(w, { owner_id: w.worker });
    await move(w, "job", parent, "routed");
    const row = await ready(w, parent);
    const child = await part(w, row.job);
    const leaf = await part(w, row.job);
    await needs(w, row.job, child, row.part);
    await needs(w, row.job, leaf, child);
    const run = await take(w, row.part);
    const ask = await prepareChoice(w, row.job);
    await wakes(w, 0, ask);
    const before = await alerts(w);
    expect(before).toHaveLength(1);
    expect(await one(w.reader, "select type from os.events where id=$1", [before[0].event_id]))
      .toEqual({ type: "choice.asked" });
    await wakes(w, 0, async () => {
      expect(await scalar(w.engine, "run_end", run, "failed")).toBe("failed");
    });
    expect((await w.reader.query(`select type,part_id,run_id,actor_id from os.events where job_id=$1
      and type in ('part.failed','part.blocked') order by id`, [row.job])).rows).toEqual([
      { type: "part.failed", part_id: row.part, run_id: run, actor_id: w.worker },
      { type: "part.blocked", part_id: child, run_id: run, actor_id: w.worker },
      { type: "part.blocked", part_id: leaf, run_id: run, actor_id: w.worker },
    ]);
    expect(await alerts(w)).toEqual(before);
  }));

  test("W Three readies wake once at commit, never on rollback, route and resume wake, claim does not", LOOK_MS, () => stage(async (w) => {
    const j = await job(w);
    const children = [await part(w, j), await part(w, j), await part(w, j)];
    for (const end of ["rollback", "commit"]) {
      const before = await snapshot(w);
      await w.owner.query("begin");
      try {
        await wakes(w, 0, async () => {
          for (const id of children) await move(w, "part", id, "ready");
        });
        expect(await snapshot(w)).toEqual(before);
        await wakes(w, end === "commit" ? 1 : 0, () => w.owner.query(end));
      } finally {
        await w.owner.query("rollback");
      }
      if (end === "rollback") expect(await snapshot(w)).toEqual(before);
    }
    await wakes(w, 1, () => move(w, "job", j, "routed"));
    await wakes(w, 0, () => take(w, children[0]));
    await wakes(w, 0, () => move(w, "job", j, "waiting"));
    expect(await claim(w)).toEqual(nothing);
    await wakes(w, 1, () => move(w, "job", j, "working"));
    await wakes(w, 0, () => take(w, children[1]));
  }));

  test("W False wake changes nothing, missed wake costs no part", LOOK_MS, () => stage(async (w) => {
    const j = await job(w);
    await move(w, "job", j, "routed");
    const id = await part(w, j);
    const before = await snapshot(w);
    await wakes(w, 1, () => w.owner.query("notify os_wake"));
    await wakes(w, 0, async () => { expect(await claim(w)).toEqual(nothing); });
    expect(await snapshot(w)).toEqual({ ...before, wakes: w.wakes });
    await w.engine.query("listen os_wake");
    await w.engine.query("unlisten os_wake");
    await wakes(w, 1, () => move(w, "part", id, "ready"));
    await w.engine.query("listen os_wake");
    await take(w, id);
  }));

  test("W A later event commits first, both parts are claimed", LOOK_MS, () => stage(async (w) => {
    const a = await job(w);
    const b = await job(w);
    for (const j of [a, b]) await move(w, "job", j, "routed");
    const first = await part(w, a);
    const second = await part(w, b);
    await w.owner.query("begin");
    try {
      const earlier = await move(w, "part", first, "ready");
      await w.reader.query("set role os_owner");
      try {
        const later = await move(w, "part", second, "ready", null, w.reader);
        expect(BigInt(later) > BigInt(earlier)).toBe(true);
      } finally {
        await w.reader.query("reset role");
      }
      await take(w, second);
      await w.owner.query("commit");
      await take(w, first);
    } finally {
      await w.owner.query("rollback");
    }
  }));
}

export function jobAlerts(test: Step, beforeOutward = false) {
  test(beforeOutward ? "W No alert on any job move or non-cap part move"
    : "W Only the need waits alert on unconfigured jobs and non-cap part moves", LOOK_MS, () => stage(async (w) => {
    expect(w.outward).toBe(!beforeOutward);
    const expected = [];
    for (const path of [
      ["routed", "working", "waiting", "working", "delivered", "closed"],
      ["routed", "waiting", "working"],
      ...[[], ["routed"], ["routed", "working"], ["routed", "waiting"]]
        .flatMap((road) => [[...road, "cancelled"], [...road, "failed"]]),
    ]) {
      const j = await job(w);
      for (const to of path) {
        if (w.outward && (to === "delivered" || to === "closed")) {
          await deny(w, "job_transition", [j, to, w.actor, null, null], "job.no_completion", w.owner);
        } else {
          const event = await move(w, "job", j, to);
          if (w.outward && to === "waiting") expected.push({ event_id: event, part_id: null, run_id: null });
        }
      }
    }
    const row = await ready(w, undefined, { attempts: 1 });
    await status(w, row.part, "ready", 1);
    for (const answer of ["done", "failed"]) {
      const run = await take(w, row.part);
      await status(w, row.part, "working", answer === "done" ? 1 : 0);
      await scalar(w.engine, "run_end", run, answer);
      await move(w, "part", row.part, "waiting");
      await move(w, "part", row.part, "ready");
    }
    await scalar(w.engine, "run_end", await take(w, row.part), "broken");
    const last = await take(w, row.part);
    await needs(w, row.job, row.part, await part(w, row.job));
    expect(await scalar(w.engine, "run_end", last, "broken")).toBe("waiting");
    await status(w, row.part, "waiting", 2);
    expect(await alerts(w)).toEqual(expected);
  }));
}
