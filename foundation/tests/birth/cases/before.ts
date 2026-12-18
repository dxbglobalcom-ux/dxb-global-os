import { check, clear } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { write } from "../../desk/fixtures/desk.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { claim, move, one, part, scalar, take } from "../../runs/fixtures/stage.ts";
import { called, open, opened } from "../fixtures/part-opening.ts";
import { born, deny, finishUnconfigured, first, mail, own, put, type Scene, type Step } from "../fixtures/scene.ts";
import { onlyPart } from "../fixtures/work.ts";

const state = (w: Scene, id: string) => one(w.reader,
  "select status,status_event_id,attempts from os.parts where id=$1", [id]);

async function edges(w: Scene, job: string, id: string, needs: string[]) {
  const { rows } = await w.reader.query(
    "select needs_id from os.part_dependencies where job_id=$1 and part_id=$2", [job, id]);
  expect(rows).toHaveLength(needs.length);
  expect(rows.map(r => r.needs_id)).toEqual(expect.arrayContaining(needs));
}

async function done(w: Scene, run: string) {
  expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
}

async function classCheck(w: Scene) {
  await one(w.owner, "update os.job_type_parts set kind='plan' where job_type_id=$1 and place=2 returning place", [w.type]);
  await first(w, { place: 3, kind: "check", origin: "class", rule: "quality.review", seat_role_id: w.otherSeat,
    headline: "Review", body: "Inspect merged work" });
  await put(w, "job_type_part_needs", { job_type_id: w.type, place: 3, needs_place: 2 });
  const job = await born(w, mail(w));
  const { rows } = await w.reader.query(
    "select id,kind,origin,status from os.parts where job_id=$1 order by kind,rule", [job]);
  expect(rows).toEqual([
    { id: expect.any(String), kind: "check", origin: "class", status: "ready" },
    { id: expect.any(String), kind: "check", origin: "class", status: "waiting" },
    { id: expect.any(String), kind: "plan", origin: "own", status: "waiting" },
  ]);
  const [screen, review, plan] = rows.map(r => r.id as string);
  await edges(w, job, review, [screen, plan]);
  await edges(w, job, plan, [screen]);
  expect(await clear(w, job)).toBe(screen);
  return { job, screen, review, plan, run: await take(w, plan) };
}

async function deliver(w: Scene, withDesigns: boolean) {
  const { job, screen, review, plan, run } = await classCheck(w);
  const prior = await state(w, review);
  const designs: string[] = [];
  if (withDesigns) {
    for (const reason of ["Colour", "Type", "Space"]) {
      const id = await opened(w, job, { ...called(w), run, reason, lane: "studio", needs: [plan] });
      await write(w, run, { kind: "spec", part: id, body: reason });
      expect((await state(w, id)).status).toBe("waiting");
      designs.push(id);
    }
  }
  const merge = await opened(w, job, { run, needs: withDesigns ? designs : null, before: [review] });
  await write(w, run, { kind: "spec", part: merge, body: "Merge" });
  await edges(w, job, merge, [screen, ...designs]);
  await edges(w, job, review, [screen, plan, merge]);
  expect(await state(w, review)).toEqual(prior);
  expect((await state(w, merge)).status).toBe(withDesigns ? "waiting" : "ready");
  await done(w, run);
  expect(await state(w, review)).toEqual(prior);
  const pending = new Set(designs);
  while (pending.size) {
    expect((await state(w, merge)).status).toBe("waiting");
    const result = await claim(w, w.engine, "studio");
    expect(result).toMatchObject({ answer: "taken", job, agent: w.otherAgent });
    expect(pending.delete(result.part)).toBe(true);
    expect((await state(w, merge)).status).toBe("waiting");
    await done(w, result.run);
    expect(await state(w, review)).toEqual(prior);
  }
  expect((await state(w, merge)).status).toBe("ready");
  await done(w, await take(w, merge));
  expect((await state(w, review)).status).toBe("ready");
  await done(w, await take(w, review));
  await finishUnconfigured(w, job);
  expect(await one(w.reader, "select status from os.jobs where id=$1", [job])).toEqual({ status: w.outward ? "working" : "delivered" });
}

export function throughReview(test: Step) {
  check(test, "P7 The class check waits past the plan for the new merge", w => deliver(w, false));
  check(test, "P7 Three designs, merge, class check and delivery", w => deliver(w, true));

}

export function before(test: Step) {
  throughReview(test);
  check(test, "P8 Two waiting parts retain their events and attempts", async w => {
    const job = await born(w, own(w));
    const screen = await clear(w, job);
    const returned = await onlyPart(w, job);
    await done(w, await take(w, returned));
    const event = await move(w, "part", returned, "waiting");
    // A return resets the counter. Use a second, standing row for nonzero attempts.
    const standing = await part(w, job, { attempts: 1, agent_id: w.agent });
    const waiting = [returned, standing];
    const merge = await opened(w, job, { before: waiting });
    await edges(w, job, returned, [screen, merge]);
    await edges(w, job, standing, [merge]);
    expect(await state(w, returned)).toEqual({ status: "waiting", status_event_id: event, attempts: 0 });
    expect(await state(w, standing)).toEqual({ status: "waiting", status_event_id: null, attempts: 1 });
  });

  check(test, "P9 Before rejects an empty, repeated, null or nested target before isolation", async w => {
    const job = await born(w, own(w));
    const target = await opened(w, job, { needs: [await onlyPart(w, job)] });
    for (const list of [[], [target, target], [null], [target, null], [[target]]]) {
      await deny(w, open(w, job, { before: list }), "22023");
    }
    await transaction(w.owner, async () => {
      await deny(w, open(w, job, { before: [] }), "22023");
    }, "begin isolation level repeatable read");
  });

  for (const status of ["ready", "working", "done", "failed", "blocked"]) {
    check(test, "P9 Before refuses a part that is " + status, async w => {
      const job = await born(w, own(w));
      await clear(w, job);
      const firstPart = await onlyPart(w, job);
      const target = status === "blocked" ? await opened(w, job, { needs: [firstPart] }) : firstPart;
      if (status !== "ready") {
        const run = await take(w, firstPart);
        if (status !== "working") {
          const outcome = status === "done" ? "done" : "failed";
          expect(await scalar(w.engine, "run_end", run, outcome)).toBe(outcome);
        }
      }
      expect((await state(w, target)).status).toBe(status);
      await deny(w, open(w, job, { before: [target] }), "part.not_waiting");
    });
  }

  check(test, "P9 Before refuses a missing part and a waiting part of another job", async w => {
    const job = await born(w, own(w));
    const other = await born(w, mail(w));
    const foreign = await opened(w, other, { needs: [await onlyPart(w, other)] });
    expect((await state(w, foreign)).status).toBe("waiting");
    for (const id of [w.missing, foreign]) await deny(w, open(w, job, { before: [id] }), "part.no_such_need");
  });

  for (const distance of [0, 2]) {
    check(test, "P10 Before refuses a circle through " + distance + " other parts", async w => {
      const job = await born(w, own(w));
      const target = await opened(w, job, { needs: [await onlyPart(w, job)] });
      let need = target;
      for (let i = 0; i < distance; i++) need = await opened(w, job, { needs: [need] });
      await deny(w, open(w, job, { needs: [need], before: [target] }), "part.circle");
    });
  }

  check(test, "P10 Broken need, missing target, nonwaiting target, circle in that order", async w => {
    const job = await born(w, own(w));
    await clear(w, job);
    const ready = await onlyPart(w, job);
    const target = await opened(w, job, { needs: [ready] });
    for (const before of [[ready, w.missing], [w.missing, ready]]) {
      await deny(w, open(w, job, { before }), "part.no_such_need");
    }
    for (const before of [[ready, target], [target, ready]]) {
      await deny(w, open(w, job, { needs: [target], before }), "part.not_waiting");
    }
    expect(await scalar(w.engine, "run_end", await take(w, ready), "failed")).toBe("failed");
    await deny(w, open(w, job, { needs: [ready], before: [w.missing] }), "part.dependency_broken");
  });
}
