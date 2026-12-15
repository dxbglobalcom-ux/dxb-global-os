import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { needs, one, part, ready, scalar, snapshot, stage, sweep, take, tick, type Stage } from "../fixtures/stage.ts";
import { barrier } from "./barrier.ts";
import { beat, ended, none, silent, working } from "./ends.ts";
import { status } from "./law.ts";

const again = { answer: "again", run: null, became: null };

async function afterLosses(w: Stage, first: string, losses: number) {
  for (let count = 1; count <= losses; count++) {
    const run = await take(w, first);
    await silent(w, run);
    expect((await beat(w, run)).outcome).toBe("lost");
    await status(w, first, "ready", count);
  }
  const run = await take(w, first);
  expect(await one(w.reader, "select status,attempts,cap from os.parts where id=$1", [first]))
    .toEqual({ status: "working", attempts: losses, cap: 3 });
  return run;
}

async function lowered(w: Stage, cap: number) {
  const { part } = await ready(w);
  const run = await afterLosses(w, part, cap);
  expect(await one(w.owner, "update os.parts set cap=$2 where id=$1 returning cap,attempts", [part, cap]))
    .toEqual({ cap, attempts: cap });
  return { part, run };
}

const openLooks = (w: Stage, run: string) => one(w.reader, `
  select (e.looks-r.renewed_look)::int as elapsed
  from os.engines e join os.runs r on r.opened_by=e.principal_id where r.id=$1 and r.ended_at is null`, [run]);

async function fourthLookDue(w: Stage, run: string) {
  for (let look = 1; look < 4; look++) {
    await tick(w);
    expect(await sweep(w)).toEqual(none);
    expect(await openLooks(w, run)).toEqual({ elapsed: look });
  }
  await tick(w);
}

async function blocked(w: Stage, first: string, run: string, cap: number, outcome: "broken" | "lost") {
  expect(await beat(w, run)).toMatchObject({ outcome, ended_at: expect.any(String) });
  expect(await one(w.reader, "select status,attempts,cap from os.parts where id=$1", [first]))
    .toEqual({ status: "blocked", attempts: cap, cap });
  expect((await w.reader.query(`select e.part_id,e.run_id,e.type,e.id=p.status_event_id as current_move
    from os.alerts a join os.events e on e.id=a.event_id left join os.parts p on p.id=e.part_id
    where e.job_id=any($1::uuid[])`, [w.jobs])).rows).toEqual([
    { part_id: first, run_id: run, type: "part.blocked", current_move: true },
  ]);
}

export function caps(test: Step) {
  for (const cap of [2, 1]) {
    test(`E Broken immediately after lowering the cap to ${cap} blocks without another look`, LOOK_MS, () => stage(async (w) => {
      const { part, run } = await lowered(w, cap);
      expect(await openLooks(w, run)).toEqual({ elapsed: 0 });
      expect(await scalar(w.engine, "run_end", run, "broken")).toBe("blocked");
      await blocked(w, part, run, cap, "broken");
    }));
  }

  for (const cap of [2, 1]) for (const outcome of ["broken", "lost"] as const) {
    test(`E Cap lowered to ${cap} under a run — ${outcome} blocks once, next sweep ends the later run`, LOOK_MS, () => stage(async (w) => {
      const { part: first, run } = await lowered(w, cap);
      const later = await working(w);
      expect(await one(w.reader, `select a.renewed_at < b.renewed_at as earlier, a.renewed_look=b.renewed_look as same_look
        from os.runs a, os.runs b where a.id=$1 and b.id=$2`, [run, later.run]))
        .toEqual({ earlier: true, same_look: true });
      await fourthLookDue(w, run);
      if (outcome === "broken") {
        // Make both losses due while leaving the first end to the worker.
        await w.owner.query("begin");
        try {
          expect((await w.owner.query("select id from os.jobs where id=any($1::uuid[]) order by id for no key update",
            [w.jobs])).rowCount).toBe(2);
          expect(await sweep(w)).toEqual(again);
        } finally {
          await w.owner.query("rollback");
        }
        expect(await scalar(w.engine, "run_end", run, "broken")).toBe("blocked");
      } else {
        expect(await sweep(w)).toEqual(ended(run, "blocked"));
      }
      await blocked(w, first, run, cap, outcome);
      expect(await openLooks(w, later.run)).toEqual({ elapsed: 4 });
      await status(w, later.part, "working", 0);
      expect(await sweep(w)).toEqual(ended(later.run, "ready"));
      expect((await beat(w, later.run)).outcome).toBe("lost");
      await status(w, later.part, "ready", 1);
      await blocked(w, first, run, cap, outcome);
    }));
  }

  for (const held of [false, true]) {
    const title = held ? "A held grandchild leaves the third loss untouched until release"
      : "One sweep blocks a silent part and two levels behind it on its third loss";
    test("E " + title, LOOK_MS, () => stage(async (w) => {
      const first = await ready(w);
      const child = await part(w, first.job);
      const grandchild = await part(w, first.job);
      await needs(w, first.job, child, first.part);
      await needs(w, first.job, grandchild, child);
      const run = await afterLosses(w, first.part, 2);
      await fourthLookDue(w, run);
      await status(w, child, "waiting", 0);
      await status(w, grandchild, "waiting", 0);
      if (held) {
        const before = await snapshot(w);
        await w.owner.query("begin");
        await one(w.owner, "select id from os.parts where id=$1 for no key update", [grandchild]);
        const answer = await barrier(w, w.owner, w.engine, "rollback", "skip", () => sweep(w));
        expect(answer).toEqual(again);
        const after = await snapshot(w);
        expect(after).toEqual({ ...before, engines: after.engines });
        expect(await openLooks(w, run)).toEqual({ elapsed: 4 });
      }
      expect(await sweep(w)).toEqual(ended(run, "blocked"));
      await blocked(w, first.part, run, 3, "lost");
      await status(w, child, "blocked", 0);
      await status(w, grandchild, "blocked", 0);
      expect((await w.reader.query(`select part_id,run_id,payload from os.events
        where job_id=$1 and type='part.blocked' order by id`, [first.job])).rows).toEqual([
        { part_id: first.part, run_id: run, payload: { from: "working" } },
        { part_id: child, run_id: run, payload: { from: "waiting", after: first.part } },
        { part_id: grandchild, run_id: run, payload: { from: "waiting", after: first.part } },
      ]);
    }));
  }
}
