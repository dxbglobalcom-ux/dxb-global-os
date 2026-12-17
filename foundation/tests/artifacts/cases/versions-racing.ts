import type { Client } from "pg";
import { expect } from "vitest";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { endings, meet } from "../../desk/fixtures/barrier.ts";
import { beforeLooks, looks } from "../../halal/fixtures/answers.ts";
import { blocked } from "../../halal/fixtures/gate.ts";
import { call, engine, one, scalar } from "../../runs/fixtures/stage.ts";
import { check, refusal, rejected, watch } from "../fixtures/world.ts";
import { blank, ink, judge, made, read, send, work, type Query } from "../fixtures/versions.ts";

type End = typeof endings[number];

export async function answer(c: Client, q: Query, result: number | string) {
  expect(Object.values(await one(c, ...q))).toEqual([result]);
}

// A loss can coincide with a real, committed write. Prove the losing
// transaction aborted from the observer, then check the exact winner below.
export async function losing(w: Scene, c: Client, q: Query, rule: string) {
  await c.query("begin");
  try {
    const { xid } = await one(c, "select pg_current_xact_id()::text xid");
    refusal(/os\.(\w+)\(/.exec(q[0])![1], rule, await rejected(c, q));
    expect(await one(w.reader, "select pg_xact_status($1::xid8) state", [xid])).toEqual({ state: "aborted" });
  } finally { await c.query("rollback"); }
}

type Writer = { q: Query; result: number | string };
async function race(w: Scene, job: string, end: End, first: Writer, second: Writer, rule: string | null) {
  const prior = await watch(w);
  const ids = await beforeLooks(w);
  await engine(async other => {
    await w.engine.query("begin");
    const { pid } = await one(w.engine, "select pg_backend_pid() pid");
    await answer(w.engine, first.q, first.result);
    await meet(w, w.engine, other, end, async () => {
      if (end === "commit" && rule) await losing(w, other, second.q, rule);
      else await answer(other, second.q, second.result);
    }, async () => {
      await blocked(w, pid, "os.jobs");
      expect(await watch(w)).toEqual(prior);
    });
  });
  const written = first.q[0].includes("artifact_put") ? "artifacts" : "artifact_checks";
  const after = await watch(w);
  for (const [table, digest] of Object.entries(prior)) {
    if (![written, "events", "messages"].includes(table)) expect(after[table], table).toEqual(digest);
  }
  await looks(w, job, ids, 1);
}

export function racing(test: Step) {
  for (const end of endings) for (const reverse of [false, true]) {
    const suffix = " / " + (reverse ? "right " : "left ") + end;
    check(test, "V15 Two parts mend the same base" + suffix, async w => {
      const { job } = await made(w);
      const left = await work(w, job);
      const right = await work(w, job, "work", w.otherSeat);
      const a = { q: send(left.run, 1, blank.files), result: 2, run: left.run, hash: blank.hash };
      const b = { q: send(right.run, 1, ink.files), result: 2, run: right.run, hash: ink.hash };
      const [first, second] = reverse ? [b, a] : [a, b];
      await race(w, job, end, first, second, "artifact.name_taken");
      const winner = end === "commit" ? first : second;
      expect((await w.reader.query(`select run_id,hash,base,version,number from os.artifacts
        where job_id=$1 and number>1`, [job])).rows).toEqual([
        { run_id: winner.run, hash: winner.hash, base: 1, version: 2, number: 2 },
      ]);
      expect((await w.reader.query(`select run_id,payload from os.events where type='artifact.added'
        and job_id=$1 and run_id in ($2,$3)`, [job, left.run, right.run])).rows)
        .toEqual([{ run_id: winner.run, payload: { artifact: 2 } }]);
    });

    for (const same of [true, false]) {
      const action = same ? " repeated" : " changed";
      check(test, "V16 One hand-in" + action + suffix, async w => {
        const { job } = await made(w);
        const { run } = await work(w, job);
        const [left, right] = reverse ? [ink, blank] : [blank, ink];
        const first = { q: send(run, 1, left.files), result: 2 };
        const second = same ? first : { q: send(run, 1, right.files), result: 2 };
        await race(w, job, end, first, second, same ? null : "artifact.already_in");
        expect(await one(w.reader, "select hash,number from os.artifacts where run_id=$1", [run]))
          .toEqual({ hash: same || end === "commit" ? left.hash : right.hash, number: 2 });
        expect(await one(w.reader, "select payload from os.events where type='artifact.added' and run_id=$1", [run]))
          .toEqual({ payload: { artifact: 2 } });
      });

      check(test, "C6 One check" + action + suffix, async w => {
        const { job } = await made(w);
        const { run } = await work(w, job, "walk", w.otherSeat);
        const pass = { q: judge(run), result: "passed", passed: true, words: null };
        const fail = { q: judge(run, 1, false, "Line"), result: "failed", passed: false, words: "Line" };
        const [a, b] = reverse ? [pass, fail] : [fail, pass];
        await race(w, job, end, a, same ? a : b, same ? null : "check.already_said");
        const winner = same || end === "commit" ? a : b;
        expect(await one(w.reader, "select passed,words,artifact from os.artifact_checks where run_id=$1", [run]))
          .toEqual({ passed: winner.passed, words: winner.words, artifact: 1 });
        expect(await one(w.reader, "select payload from os.events where type='artifact.checked' and run_id=$1", [run]))
          .toEqual({ payload: { artifact: 1, passed: winner.passed } });
      });
    }
  }

  for (const end of endings) {
    check(test, "V17 A waiting maker distinguishes an open rival from a finished one / " + end, async w => {
      const { job } = await made(w);
      const first = await work(w, job);
      const second = await work(w, job);
      await answer(w.engine, send(first.run, 1, blank.files), 2);
      await engine(async other => {
        await w.engine.query("begin");
        await answer(w.engine, call("run_end", first.run, "done"), "done");
        const rule = end === "commit" ? "artifact.moved_on" : "artifact.name_taken";
        const ids = await beforeLooks(w);
        await meet(w, w.engine, other, end, () => losing(w, other, send(second.run, 1), rule));
        await looks(w, job, ids, end === "commit" ? 1 : 0);
      });
      expect((await read(w, second)).map(r => [r.in_force, r.latest])).toEqual(
        end === "commit" ? [[false, 2], [true, 2]] : [[true, 1], [false, 1]]);
    });

    check(test, "C7 A check sees a version taken back during the wait / " + end, async w => {
      const s = await made(w);
      const c = await work(w, s.job, "check", w.otherSeat);
      const ids = await beforeLooks(w);
      await w.owner.query("begin");
      await one(w.owner, ...call("part_transition", s.part, "waiting", w.actor, null));
      await meet(w, w.owner, w.engine, end, () => end === "commit"
        ? losing(w, w.engine, judge(c.run), "artifact.not_in_force")
        : answer(w.engine, judge(c.run), "passed"));
      await looks(w, s.job, ids, 1);
      expect((await w.reader.query("select artifact from os.artifact_checks where run_id=$1", [c.run])).rows)
        .toEqual(end === "commit" ? [] : [{ artifact: 1 }]);
    });

    check(test, "C9 A check precedes the competing take-back / " + end, async w => {
      const s = await made(w);
      const c = await work(w, s.job, "check", w.otherSeat);
      const ids = await beforeLooks(w);
      await w.engine.query("begin");
      await answer(w.engine, judge(c.run), "passed");
      await meet(w, w.engine, w.owner, end,
        () => one(w.owner, ...call("part_transition", s.part, "waiting", w.actor, null)));
      await looks(w, s.job, ids, end === "commit" ? 2 : 1);
      expect((await w.reader.query("select artifact from os.artifact_checks where run_id=$1", [c.run])).rows)
        .toEqual(end === "commit" ? [{ artifact: 1 }] : []);
      expect((await read(w, c)).map(r => r.in_force)).toEqual([false]);
    });

    for (const reverse of [false, true]) {
      const title = "C10 Two tool starts retain separate measurements / " + (reverse ? "right " : "left ") + end;
      check(test, title, async w => {
        const { job } = await made(w);
        const { run } = await work(w, job);
        const ids = await beforeLooks(w);
        const [left, right] = reverse ? [null, 1] : [1, null];
        await engine(async other => {
          await w.engine.query("begin");
          const a = await scalar(w.engine, "call_start", run, w.tool, left);
          const b = await meet(w, w.engine, other, end, () => scalar(other, "call_start", run, w.tool, right));
          if (end === "commit") expect(a).not.toBe(b);
          const first = { id: a, artifact: left, job_id: reverse ? null : job };
          const second = { id: b, artifact: right, job_id: reverse ? job : null };
          const rows = await w.reader.query("select id,artifact,job_id from os.tool_calls where run_id=$1", [run]);
          expect(rows.rows).toHaveLength(end === "commit" ? 2 : 1);
          expect(rows.rows).toContainEqual(second);
          if (end === "commit") expect(rows.rows).toContainEqual(first);
        });
        await looks(w, job, ids, end === "commit" ? 2 : 1);
      });
    }
  }
}
