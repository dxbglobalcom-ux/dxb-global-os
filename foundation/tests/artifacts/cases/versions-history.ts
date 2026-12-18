import { expect } from "vitest";
import { deal, order, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { beforeLooks, looks } from "../../halal/fixtures/answers.ts";
import { call, move, one, scalar, sweep, take, tick } from "../../runs/fixtures/stage.ts";
import { check, deny, end, make, risky, start, still } from "../fixtures/world.ts";
import { blank, breakRun, ink, inspect, judge, made, read, retake, send, work, type Seat } from "../fixtures/versions.ts";

async function states(w: Scene, s: Seat, expected: [number, number, boolean, number | null][]) {
  const versions = await read(w, s);
  expect(versions.filter(row => row.name === "page").map(r => [r.number, r.version, r.in_force, r.latest])).toEqual(expected);
}

export function history(test: Step) {
  check(test, "V4 Open, broken, ready, retried and overtaken versions retain their numbers", async w => {
    const s = await start(w);
    const before = await beforeLooks(w);
    expect(await make(w, s.run, "card", 0, "Card", blank.files)).toBe(1);
    expect(await make(w, s.run, "page", 0, "Page", ink.files)).toBe(2);
    await looks(w, s.job, before, 2);
    const fields = { part: s.part, made_by: w.worker, in_force: false, latest: null,
      checked: null, chosen: false, approved: false, version: 1 };
    expect(await read(w, s)).toEqual([
      { ...fields, number: 1, name: "card", about: "Card", hash: blank.hash },
      { ...fields, number: 2, name: "page", about: "Page", hash: ink.hash },
    ]);
    expect((await w.reader.query(`select e.type,e.actor_id,e.job_id,e.payload
      from os.events e where e.run_id=$1 and e.type='artifact.added'
      order by e.id`, [s.run])).rows).toEqual([1, 2].map(artifact => ({
      type: "artifact.added", actor_id: w.worker, job_id: s.job, payload: { artifact },
    })));
    const second = await work(w, s.job);
    await deny(w, send(second.run), "artifact.name_taken");
    await inspect(w, second.run, 2, ink);
    await end(w, s.run);
    await states(w, second, [[2, 1, true, 2]]);
    for (const base of [0, 2]) await deny(w, send(second.run, base), "artifact.moved_on");
    expect(await make(w, second.run, "page", 1, "Edit", blank.files)).toBe(3);
    const third = await work(w, s.job);
    const previous: [number, number, boolean, number][] = [[2, 1, true, 2], [3, 2, false, 2]];
    await states(w, third, previous);
    await deny(w, send(third.run, 1), "artifact.name_taken");
    await deny(w, send(third.run, 0), "artifact.moved_on");
    await breakRun(w, second.run);
    await states(w, third, previous);
    await deny(w, send(third.run, 2), "artifact.moved_on");
    expect(await make(w, third.run, "page", 1, "Studio", ink.files)).toBe(4);
    await end(w, third.run);
    const retry = { ...second, run: await take(w, second.part) };
    await states(w, retry, [[2, 1, false, 4], [3, 2, false, 4], [4, 3, true, 4]]);
    await deny(w, send(retry.run, 1), "artifact.moved_on");
    expect(await make(w, retry.run, "page", 3, "Fine", blank.files)).toBe(5);
    await end(w, retry.run);
    const observer = await work(w, s.job);
    await states(w, observer, [[2, 1, false, 5], [3, 2, false, 5], [4, 3, false, 5], [5, 4, true, 5]]);
    expect((await w.reader.query(`select number,base,before,version from os.artifacts
      where job_id=$1 and name='page' order by number`, [s.job])).rows).toEqual([
      { number: 2, base: 0, before: null, version: 1 }, { number: 3, base: 1, before: 1, version: 2 },
      { number: 4, base: 1, before: 1, version: 3 }, { number: 5, base: 3, before: 3, version: 4 },
    ]);
    await inspect(w, observer.run, 2, ink);
    await inspect(w, observer.run, 3, blank);
    await inspect(w, observer.run, 5, blank);
  });

  for (const outcome of ["broken", "done", "lost"]) {
    check(test, "V5 A later success without that name releases it / " + outcome, async w => {
      const first = await start(w);
      expect(await make(w, first.run, "page")).toBe(1);
      if (outcome === "lost") {
        for (let i = 0; i < 3; i++) {
          await tick(w);
          expect((await sweep(w)).answer).toBe("none");
        }
        await tick(w);
        expect(await sweep(w)).toEqual({ answer: "ended", run: first.run, became: "ready" });
        expect(await one(w.reader, "select outcome from os.runs where id=$1", [first.run])).toEqual({ outcome: "lost" });
      } else if (outcome === "broken") await breakRun(w, first.run);
      else await end(w, first.run);
      const next = outcome === "done" ? await retake(w, first) : { ...first, run: await take(w, first.part) };
      await states(w, next, [[1, 1, false, null]]);
      await end(w, next.run);
      const other = await work(w, first.job);
      await states(w, other, [[1, 1, false, null]]);
      await deny(w, send(other.run, 1), "artifact.moved_on");
      expect(await make(w, other.run, "page")).toBe(2);
      await end(w, other.run);
      const reader = await work(w, first.job);
      await states(w, reader, [[1, 1, false, 2], [2, 2, true, 2]]);
    });
  }

  check(test, "V6 Taking back the latest restores the previous one and its own part can mend it", async w => {
    const first = await made(w);
    const second = await work(w, first.job);
    expect(await make(w, second.run, "page", 1)).toBe(2);
    await end(w, second.run);
    const reader = await work(w, first.job);
    await states(w, reader, [[1, 1, false, 2], [2, 2, true, 2]]);
    await move(w, "part", second.part, "waiting");
    await states(w, reader, [[1, 1, true, 1], [2, 2, false, 1]]);
    await move(w, "part", second.part, "ready");
    const again = await take(w, second.part);
    await deny(w, send(again, 2), "artifact.moved_on");
    expect(await make(w, again, "page", 1)).toBe(3);
    await end(w, again);
    await states(w, reader, [[1, 1, false, 3], [2, 2, false, 3], [3, 3, true, 3]]);
  });

  check(test, "V8 Twin desks keep the same names and numbers local to each client", async w => {
    const left = await made(w);
    const right = await start(w, { ...order(w), deal: await deal(w, { client_id: w.neighbour }) });
    expect(await make(w, right.run, "page", 0, "Folio", blank.files)).toBe(1);
    expect(await make(w, right.run, "extra", 0, "Other", ink.files)).toBe(2);
    await end(w, right.run);
    const a = await work(w, left.job, "check", w.otherSeat);
    const b = await work(w, right.job, "check", w.otherSeat);
    await inspect(w, a.run, 1, ink);
    await inspect(w, b.run, 1, blank);
    await deny(w, call("artifact_open", a.run, 2), "artifact.no_such");
    await deny(w, judge(a.run, 2), "artifact.no_such");
    expect(await scalar(w.engine, "artifact_check", a.run, 1, false, "Fold")).toBe("failed");
    expect(await scalar(w.engine, "artifact_check", b.run, 1, true, null)).toBe("passed");
    await end(w, a.run);
    await end(w, b.run);
    const reader = await work(w, left.job);
    const other = await work(w, right.job);
    const base = { made_by: w.worker, version: 1, in_force: true, chosen: false, approved: false };
    const page = { ...base, number: 1, name: "page", latest: 1 };
    expect(await read(w, reader)).toEqual([
      { ...page, part: left.part, hash: ink.hash, about: "Page", checked: "failed" },
    ]);
    expect(await read(w, other)).toEqual([
      { ...page, part: right.part, hash: blank.hash, about: "Folio", checked: "passed" },
      { ...base, part: right.part, number: 2, name: "extra", hash: ink.hash, about: "Other", latest: 2, checked: null },
    ]);
    await deny(w, call("call_start", reader.run, w.tool, 2), "artifact.no_such");
    // A maker of extra on the right can check it on the left.
    const extra = await work(w, left.job, "work", w.otherSeat);
    expect(await make(w, extra.run, "extra", 0, "Slip", blank.files)).toBe(2);
    await end(w, extra.run);
    const review = await work(w, left.job, "check");
    expect(await scalar(w.engine, "artifact_check", review.run, 2, true, null)).toBe("passed");
    await end(w, review.run);
    expect((await read(w, reader)).map(r => r.checked)).toEqual(["failed", "passed"]);
    expect((await read(w, other)).map(r => r.checked)).toEqual(["passed", null]);
  });
}

export function afterPut(test: Step) {
  check(test, "V7 Put replay compares each argument even after the run and job end", async w => {
    const { run, job } = await start(w);
    const act = () => make(w, run, "page", 0, "Page", ink.files);
    expect(await act()).toBe(1);
    const replay = async () => {
      expect(await still(w, act)).toBe(1);
      for (const query of [send(run, 1), send(run, 0, blank.files),
        call("artifact_put", run, "page", 0, "Other", ink.files)]) {
        await deny(w, query, "artifact.already_in");
      }
      await deny(w, call("artifact_put", run, "page", 0, risky, ink.files), "artifact.looks_secret");
    };
    await replay();
    await end(w, run);
    await replay();
    if (w.outward) {
      await deny(w, call("job_transition", job, "delivered", w.actor, null, null), "job.no_completion", w.owner);
      await move(w, "job", job, "cancelled");
    } else await move(w, "job", job, "delivered");
    await replay();
  });
}
