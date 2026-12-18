import { offer } from "../fixtures/offer.ts";
import { decide } from "../../halal/fixtures/answers.ts";
import { check, clear, doubt } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { call, claim, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { born, deny, finishUnconfigured, first, own, put, type Scene, type Step } from "../fixtures/scene.ts";
import { onlyPart, revoke, version } from "../fixtures/work.ts";
import { idle, jobState, sweep, waiting } from "./needs.ts";

async function completed(w: Scene, optional: boolean) {
  const book = await version(w, [w.seat]);
  if (optional) {
    await first(w, { place: 3, mandatory: false });
    await put(w, "job_type_part_needs", { job_type_id: w.type, place: 3, needs_place: 2 });
  }
  const job = await born(w, own(w));
  await clear(w, job);
  for (const outcome of optional ? ["done", "failed"] : ["done"]) {
    const run = await claim(w);
    expect(run).toMatchObject({ answer: "taken", job });
    expect(await scalar(w.engine, "run_end", run.run, outcome)).toBe(outcome);
  }
  expect((await w.reader.query("select status,mandatory from os.parts where job_id=$1 order by mandatory desc", [job])).rows)
    .toEqual([{ status: "done", mandatory: true }, { status: "done", mandatory: true }, ...(optional ? [{ status: "failed", mandatory: false }] : [])]);
  expect((await w.reader.query("select id from os.runs where job_id=$1 and ended_at is null", [job])).rows).toEqual([]);
  await jobState(w, job, book, "working");
  return { job, book };
}

async function finishGate(w: Scene, kind: "choice" | "approval") {
  const book = await version(w, [w.seat]);
  const { job, run, answer } = await offer(w, kind);
  expect(await one(w.reader, "select book_id,waits_on from os.jobs where id=$1 and status='waiting'", [job]))
    .toEqual({ book_id: book, waits_on: kind });
  await revoke(w);
  await idle(w);
  await deny(w, call("job_transition", job, "working", w.service, null, null), "job." + kind + "_open");
  await answer();
  await idle(w);
  await deny(w, call("job_transition", job, "working", w.service, null, null), "job.need_unmet");
  expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
  expect((await w.reader.query("select status,mandatory from os.parts where job_id=$1", [job])).rows)
    .toEqual(Array(3).fill({ status: "done", mandatory: true }));
  expect((await w.reader.query("select id from os.runs where job_id=$1 and ended_at is null", [job])).rows).toEqual([]);
  return { book, job };
}

export function finished(test: Step, beforeRelease = false) {
  for (const optional of [false, true]) {
    const name = beforeRelease ? "Retired tool cannot hold delivery" : "A retired tool cannot substitute for completion terms";
    check(test, "N20 " + name + " / " + (optional ? "optional failed" : "all done"), async w => {
      const { book, job } = await completed(w, optional);
      await revoke(w);
      await idle(w);
      await finishUnconfigured(w, job);
      await jobState(w, job, book, w.outward ? "working" : "delivered");
    });
  }

  check(test, "N21 Finished screening can resume without the tool only after his ruling", async w => {
    // When the screen itself is all the work, reporting a doubt finishes
    // the last open part without first requiring his answer.
    const book = await version(w, [w.seat]);
    await one(w.owner, "delete from os.job_type_parts where job_type_id=$1 and place=2 returning place", [w.type]);
    const job = await born(w, own(w));
    const question = await doubt(w, job);
    expect((await w.reader.query("select status,mandatory from os.parts where job_id=$1", [job])).rows)
      .toEqual([{ status: "done", mandatory: true }]);
    expect((await w.reader.query("select id from os.runs where job_id=$1 and ended_at is null", [job])).rows).toEqual([]);
    await revoke(w);
    await idle(w);
    expect(await one(w.reader, "select status,waits_on from os.jobs where id=$1", [job]))
      .toEqual({ status: "waiting", waits_on: "ruling" });
    await deny(w, call("job_transition", job, "working", w.service, null, null), "job.ruling_open");
    expect(await decide(question)).toEqual({ status: 200, body: "allowed" });
    await move(w, "job", job, "working");
    await jobState(w, job, book, "working");
    await finishUnconfigured(w, job);
  });

  for (const wait of (beforeRelease ? ["release", "approval", "choice"] as const : ["choice"] as const)) {
    check(test, "N21 Finished work can resume without the tool / " + wait, async w => {
      const { book, job } = wait === "release" ? await completed(w, false) : await finishGate(w, wait);
      if (wait === "release") {
        await scalar(w.owner, "job_transition", job, "waiting", w.service, wait, null);
        await revoke(w);
        await idle(w);
      }
      expect(await one(w.reader, "select status,waits_on from os.jobs where id=$1", [job]))
        .toEqual({ status: "waiting", waits_on: wait });
      if (wait === "release") await move(w, "job", job, "working");
      else await sweep(w, "resumed", job);
      await jobState(w, job, book, "working");
      await finishUnconfigured(w, job);
    });
  }

  for (const status of ["waiting", "ready", "blocked"]) {
    check(test, "N22 A single open part still holds the job / " + status, async w => {
      const book = await version(w, [w.seat]);
      const job = await born(w, own(w));
      await clear(w, job);
      const part = await onlyPart(w, job);
      if (status === "waiting") {
        expect(await scalar(w.engine, "run_end", await take(w, part), "done")).toBe("done");
        await move(w, "part", part, "waiting");
      } else {
        for (const end of status === "blocked" ? ["ready", "ready", "blocked"] : ["ready"]) {
          expect(await scalar(w.engine, "run_end", await take(w, part), "broken")).toBe(end);
        }
      }
      await jobState(w, job, book, "working");
      expect(await one(w.reader, "select status from os.parts where id=$1", [part])).toEqual({ status });
      await revoke(w);
      await sweep(w, "waits", job);
      await waiting(w, job, w.seat, "working", 1, status === "blocked" ? 2 : 1);
      await deny(w, call("job_transition", job, "working", w.service, null, null), "job.need_unmet");
      await idle(w);
    });
  }

  check(test, "N23 The last run ends during a need wait and the next sweep resumes", async w => {
    const book = await version(w, [w.seat]);
    const job = await born(w, own(w));
    await clear(w, job);
    const run = await take(w, await onlyPart(w, job));
    await revoke(w);
    await scalar(w.owner, "job_transition", job, "waiting", w.service, "need", null);
    await waiting(w, job, w.seat, "working");
    await idle(w);
    await deny(w, call("job_transition", job, "working", w.service, null, null), "job.need_unmet");
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    await sweep(w, "resumed", job);
    await jobState(w, job, book, "working");
    await finishUnconfigured(w, job);
  });
}
