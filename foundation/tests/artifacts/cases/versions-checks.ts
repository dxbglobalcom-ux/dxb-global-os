import { expect } from "vitest";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { beforeLooks, looks } from "../../halal/fixtures/answers.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { check, deny, end, make, rejected, risky, start, still } from "../fixtures/world.ts";
import { blank, breakRun, ink, judge, made, read, retake, work } from "../fixtures/versions.ts";

const reply = (w: Scene, run: string, passed: boolean, words: string | null, artifact = 1) =>
  scalar(w.engine, "artifact_check", run, artifact, passed, words);

export function checks(test: Step) {
  check(test, "C2 Shape before privacy, checker before lookup, force before maker", async w => {
    const s = await made(w);
    const c = await work(w, s.job, "check", w.otherSeat);
    for (const q of [call("artifact_check", c.run, null, true, null), call("artifact_check", c.run, 1, null, "Good"),
      judge(c.run, 1, false), ...["", " ", "\t\r", "\u200b", "A\u{E0041}B", "ç".repeat(1001)]
        .flatMap(words => [judge(c.run, 1, true, words), judge(c.run, 1, false, words)])]) await deny(w, q, "22023");
    await deny(w, call("artifact_check", c.run, 1, null, risky), "22023");
    await deny(w, judge(c.run, 1, false, risky), "check.looks_secret");
    await deny(w, judge(w.missing, 1, true, risky), "check.looks_secret");
    const editor = await work(w, s.job, "work", w.otherSeat);
    await deny(w, judge(editor.run, 99), "check.not_a_checker");
    await deny(w, judge(c.run, 99), "artifact.no_such");
    expect(await make(w, editor.run, "page", 1, "Edit", blank.files)).toBe(2);
    await deny(w, judge(c.run, 2), "artifact.not_in_force");
    await end(w, editor.run);
    const first = await work(w, s.job, "walk");
    await deny(w, judge(first.run, 1), "artifact.not_in_force");
    await deny(w, judge(first.run, 2), "check.own_work");
    await deny(w, judge(c.run, 2), "check.own_work");
    const third = await work(w, s.job);
    await make(w, third.run, "page", 2, "Third", ink.files);
    await end(w, third.run);
    await deny(w, judge(c.run, 3), "check.own_work");
    const inspect = await work(w, s.job, "check", w.otherSeat, "machine");
    expect(await one(w.reader, "select agent_id from os.runs where id=$1", [inspect.run])).toEqual({ agent_id: null });
    await deny(w, judge(inspect.run, 3), "check.not_a_checker");
  });

  for (const failFirst of [true, false]) {
    check(test, "C3 A standing failure wins, until retaken / " + (failFirst ? "fail first" : "pass first"), async w => {
      const s = await made(w);
      const observer = await work(w, s.job);
      const state = async (value: string | null) => expect((await read(w, observer)).map(r => r.checked)).toEqual([value]);
      const failed = await work(w, s.job, "check", w.otherSeat);
      const passed = await work(w, s.job, "walk", w.otherSeat);
      const pass = async () => {
        expect(await reply(w, passed.run, true, null)).toBe("passed");
        await state(failFirst ? "failed" : null);
        await end(w, passed.run);
      };
      const fail = async () => {
        expect(await reply(w, failed.run, false, "Edge")).toBe("failed");
        await state(failFirst ? null : "passed");
        await end(w, failed.run);
      };
      if (failFirst) { await fail(); await pass(); }
      else { await pass(); await fail(); }
      await state("failed");
      const next = await retake(w, failed);
      await state("passed");
      expect(await reply(w, next.run, true, "Fixed")).toBe("passed");
      await end(w, next.run);
      await state("passed");
      const withdrawn = await retake(w, passed);
      await state("passed");
      expect(await reply(w, withdrawn.run, false, "Fine line")).toBe("failed");
      await breakRun(w, withdrawn.run);
      await state("passed");
      await end(w, await take(w, withdrawn.part));
      await state("passed");
      const latest = await retake(w, next);
      await state(null);
      expect(await reply(w, latest.run, true, "Edge")).toBe("passed");
      await breakRun(w, latest.run);
      await state(null);
      await end(w, await take(w, latest.part));
      await state(null);
    });
  }

  check(test, "C4 A broken pass never counts and a later check names only its own version", async w => {
    const s = await made(w);
    const reader = await work(w, s.job);
    const c = await work(w, s.job, "check", w.otherSeat);
    expect(await reply(w, c.run, true, null)).toBe("passed");
    await breakRun(w, c.run);
    expect((await read(w, reader)).map(r => r.checked)).toEqual([null]);
    const retry = await take(w, c.part);
    expect(await reply(w, retry, false, "Edit")).toBe("failed");
    await end(w, retry);
    const next = await work(w, s.job);
    await make(w, next.run, "page", 1);
    await end(w, next.run);
    const review = await work(w, s.job, "walk", w.otherSeat);
    await deny(w, judge(review.run), "artifact.not_in_force");
    expect(await reply(w, review.run, true, "Good", 2)).toBe("passed");
    await end(w, review.run);
    expect((await read(w, reader)).map(r => r.checked)).toEqual(["failed", "passed"]);
  });

  check(test, "C5 A tool may measure the open version and an older one, its record is fixed", async w => {
    const s = await start(w);
    await make(w, s.run, "page");
    await make(w, s.run, "fold");
    const first = await scalar(w.engine, "call_start", s.run, w.tool, 1);
    const omitted = await scalar(w.engine, "call_start", s.run, w.tool);
    const empty = await scalar(w.engine, "call_start", s.run, w.tool, null);
    const second = await scalar(w.engine, "call_start", s.run, w.tool, 1);
    expect(new Set([first, omitted, empty, second]).size).toBe(4);
    for (const [id, artifact] of [[first, 1], [omitted, null], [empty, null], [second, 1]] as const) {
      expect(await one(w.reader, "select job_id,artifact,run_id,tool_id from os.tool_calls where id=$1", [id]))
        .toEqual({ job_id: artifact === null ? null : s.job, artifact, run_id: s.run, tool_id: w.tool });
    }
    const change = async (id: string, job: string | null, artifact: number | null) => {
      const result = await still(w, () => rejected(w.owner,
        ["update os.tool_calls set job_id=$2,artifact=$3 where id=$1", [id, job, artifact]]));
      expect(result.code).toBe("23001");
    };
    await change(first, s.job, 2);
    await change(first, null, null);
    await change(omitted, s.job, 1);
    for (const id of [first, omitted, empty, second]) await scalar(w.engine, "call_end", id, "done", null);
    await change(first, s.job, 2);
    await end(w, s.run);
    const newer = await work(w, s.job);
    await make(w, newer.run, "page", 1);
    await end(w, newer.run);
    const editor = await work(w, s.job);
    const old = await scalar(w.engine, "call_start", editor.run, w.tool, 1);
    expect(await one(w.reader, "select job_id,artifact from os.tool_calls where id=$1", [old]))
      .toEqual({ job_id: s.job, artifact: 1 });
    await deny(w, call("call_start", editor.run, w.tool, 4), "artifact.no_such");
  });

  check(test, "C8 A maker of a broken version cannot check a finished replacement", async w => {
    const s = await start(w);
    expect(await make(w, s.run, "page")).toBe(1);
    const editor = await work(w, s.job, "work", w.otherSeat);
    await breakRun(w, s.run);
    expect(await make(w, editor.run, "page", 0, "Edit", ink.files)).toBe(2);
    await end(w, editor.run);
    await end(w, await take(w, s.part));
    const review = await work(w, s.job, "check");
    await deny(w, judge(review.run, 1), "artifact.not_in_force");
    await deny(w, judge(review.run, 2), "check.own_work");
    const fresh = await work(w, s.job, "work", w.otherSeat);
    expect(await make(w, fresh.run, "cover")).toBe(3);
    await end(w, fresh.run);
    expect(await reply(w, review.run, true, null, 3)).toBe("passed");
  });
}

export function afterCheck(test: Step, beforeRelease = false) {
  const endState = beforeRelease ? "delivery" : "cancellation";
  check(test, "C1 A word is bound to the run and version, even after " + endState, async w => {
    const s = await start(w);
    await make(w, s.run, "page");
    await make(w, s.run, "back");
    await end(w, s.run);
    const c = await work(w, s.job, "check", w.otherSeat);
    const { id } = await one(w.reader, "select id from os.principals where agent_id=$1", [w.otherAgent]);
    const ids = await beforeLooks(w);
    const words = "ç".repeat(999) + "🌐";
    const pass = () => reply(w, c.run, true, null);
    const fail = () => reply(w, c.run, false, words, 2);
    expect(await pass()).toBe("passed");
    expect(await fail()).toBe("failed");
    await looks(w, s.job, ids, 2);
    const after = async () => {
      expect(await still(w, pass)).toBe("passed");
      expect(await still(w, fail)).toBe("failed");
      for (const q of [judge(c.run, 1, true, "Margin"), judge(c.run, 2, false, "Line"), judge(c.run, 2, true, words)]) {
        await deny(w, q, "check.already_said");
      }
      await deny(w, judge(c.run, 1, true, risky), "check.looks_secret");
    };
    await after();
    await end(w, c.run);
    await after();
    if (w.outward) {
      await deny(w, call("job_transition", c.job, "delivered", w.actor, null, null), "job.no_completion", w.owner);
      await move(w, "job", c.job, "cancelled");
    } else await move(w, "job", c.job, "delivered");
    await after();
    const scope = { job_id: c.job, run_id: c.run, part_id: c.part };
    expect((await w.reader.query(`select job_id,artifact,run_id,part_id,checked_by,passed,words
      from os.artifact_checks where run_id=$1 order by number`, [c.run])).rows).toEqual([
      { ...scope, checked_by: id, artifact: 1, passed: true, words: null },
      { ...scope, checked_by: id, artifact: 2, passed: false, words },
    ]);
    expect((await w.reader.query(`select e.job_id,e.run_id,e.actor_id,e.payload,a.id as alert
      from os.events e left join os.alerts a on a.event_id=e.id where e.run_id=$1 and e.type='artifact.checked'
      order by e.id`, [c.run])).rows).toEqual([
      { job_id: c.job, run_id: c.run, actor_id: id, payload: { artifact: 1, passed: true }, alert: null },
      { job_id: c.job, run_id: c.run, actor_id: id, payload: { artifact: 2, passed: false }, alert: null },
    ]);
  });
}
