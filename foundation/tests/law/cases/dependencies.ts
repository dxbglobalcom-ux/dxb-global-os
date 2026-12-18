import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { block, jobDenied, jobMove, move, partDenied, partMove, reachJob, reachPart, taken, twoLosses } from "../fixtures/moves.ts";
import { job, needs, part, withWork, type Work } from "../fixtures/work.ts";

async function working(w: Work) {
  const parent = await job(w);
  await reachJob(w, parent, "working");
  return parent;
}

async function blockedChain(w: Work) {
  const parent = await working(w);
  const a = await part(w, parent);
  const b = await part(w, parent);
  const c = await part(w, parent);
  await needs(w, parent, b, a);
  await needs(w, parent, c, b);
  await reachPart(w, a, "working");
  await partMove(w, a, "working", "failed", move(b, "waiting", "blocked"), move(c, "waiting", "blocked"));
  return { a, b, c };
}

async function breakDependencyOfFailedPart(w: Work, end: "failed" | "blocked") {
  const parent = await working(w);
  const a = await part(w, parent);
  const b = await part(w, parent);
  await needs(w, parent, b, a);
  await reachPart(w, a, "working");
  await partMove(w, a, "working", "done", move(b, "waiting", "ready"));
  await partMove(w, b, "ready", "working");
  await partMove(w, b, "working", "failed");
  await partMove(w, a, "done", "waiting");
  await reachPart(w, a, "working");
  if (end === "blocked") await twoLosses(w, a);
  await partMove(w, a, "working", end);
  return { a, b };
}

export function dependencies(test: Step) {
  test("L7 Readiness on all three roads, including a late dependency", 3 * LOOK_MS, async () => {
    for (const [from, to] of [["waiting", "ready"], ["ready", "working"], ["working", "ready"]]) {
      for (const status of ["waiting", "working", "failed", "blocked"]) await withWork(async (w) => {
        const parent = await working(w);
        const id = await part(w, parent);
        const required = await part(w, parent);
        await reachPart(w, id, from);
        if (status === "blocked") await block(w, parent, required);
        else await reachPart(w, required, status);
        // Deliberately past the opening door, after reaching the source.
        // On the last two roads the injected edge itself breaks the invariant.
        // The owner supplies the run on entry or ends it on exit before asking.
        await needs(w, parent, id, required);
        await partDenied(w, id, to, "part.dependency_not_done");
      });
    }
  });

  test("L7 Return while a consumer works, is done, failed, waiting or blocked", 2 * LOOK_MS, () => withWork(async (w) => {
    for (const status of ["working", "done", "failed", "waiting", "blocked"]) {
      const parent = await working(w);
      const result = await part(w, parent);
      await reachPart(w, result, "done");
      const consumer = await part(w, parent);
      await needs(w, parent, consumer, result);
      if (status === "blocked") await block(w, parent, consumer);
      else await reachPart(w, consumer, status);
      if (status === "working" || status === "done") await partDenied(w, result, "waiting", "part.result_in_use");
      else await partMove(w, result, "done", "waiting");
    }
  }));

  test("L7 Broken dependency prevents return until repaired", LOOK_MS, () => withWork(async (w) => {
    const { a, b, c } = await blockedChain(w);
    await partDenied(w, b, "waiting", "part.dependency_broken");
    await partDenied(w, c, "waiting", "part.dependency_broken");
    await partMove(w, a, "failed", "waiting");
    await partMove(w, b, "blocked", "waiting");
    await partMove(w, c, "blocked", "waiting");
  }));

  test("L7 A second failure leaves the blocked chain and its events intact", LOOK_MS, () => withWork(async (w) => {
    const { a } = await blockedChain(w);
    await partMove(w, a, "failed", "waiting");
    await reachPart(w, a, "working");
    await partMove(w, a, "working", "failed");
  }));

  test("L7 Failure after return leaves a failed dependent and its event intact", LOOK_MS, () => withWork(async (w) => {
    await breakDependencyOfFailedPart(w, "failed");
  }));

  for (const end of ["failed", "blocked"] as const) {
    test("L7 Failed part waits for repair of its " + end + " dependency", LOOK_MS, () => withWork(async (w) => {
      const { a, b } = await breakDependencyOfFailedPart(w, end);
      await partDenied(w, b, "waiting", "part.dependency_broken");
      await partMove(w, a, end, "waiting");
      await partMove(w, b, "failed", "waiting");
    }));
  }

  test("L7 All targets freeze after delivery, close, cancellation and failure", 4 * LOOK_MS, async () => {
    const statuses = ["waiting", "ready", "working", "done", "failed", "blocked"];
    for (const end of ["delivered", "closed", "cancelled", "failed"]) await withWork(async (w) => {
      const parent = await working(w);
      const deliver = end === "delivered" || end === "closed";
      const frozen: string[] = [];
      // A delivered job can have only done and optional failed parts.
      for (const from of deliver ? ["done", "failed"] : statuses) {
        const id = await part(w, parent, { mandatory: from !== "failed" });
        frozen.push(id);
        if (from === "blocked") await block(w, parent, id);
        else await reachPart(w, id, from);
      }
      if (deliver && w.outward) {
        await jobDenied(w, parent, end, "job.no_completion");
        // Even a refused delivery can still be cancelled and frozen.
        await jobMove(w, parent, "working", "cancelled");
      } else await jobMove(w, parent, "working", deliver ? "delivered" : end);
      if (!w.outward && end === "closed") await jobMove(w, parent, "delivered", "closed");
      for (const id of frozen) for (const to of statuses) await partDenied(w, id, to, "part.job_ended");
    });
  });

  test("L7 Failure and cap block the chain and side branch in ID order", LOOK_MS, async () => {
    for (const end of ["failed", "blocked"]) await withWork(async (w) => {
      const parent = await working(w);
      const c = await part(w, parent);
      const d = await part(w, parent);
      const b = await part(w, parent);
      const a = await part(w, parent);
      await part(w, parent); // Unrelated, must not move.
      await needs(w, parent, b, a);
      await needs(w, parent, c, b);
      await reachPart(w, a, "working");
      if (end === "blocked") await twoLosses(w, a);
      await reachPart(w, d, "ready");
      // A ready dependent of a working part requires a late edge. No other
      // move intervenes before the failure restores the invariant.
      await needs(w, parent, d, a);
      await taken(w, "part", move(a, "working", end), [
        move(b, "waiting", "blocked"), move(c, "waiting", "blocked"), move(d, "ready", "blocked"),
      ], w.giver);
    });
  });

  test("L7 Last dependency readies, return withdraws readiness", LOOK_MS, () => withWork(async (w) => {
    const parent = await working(w);
    const a = await part(w, parent);
    const b = await part(w, parent);
    const c = await part(w, parent);
    const d = await part(w, parent);
    const e = await part(w, parent);
    await needs(w, parent, d, b);
    await needs(w, parent, c, a);
    await needs(w, parent, c, b);
    await needs(w, parent, e, c);
    await reachPart(w, a, "done");
    await reachPart(w, b, "working");
    await partMove(w, b, "working", "done", move(d, "waiting", "ready"), move(c, "waiting", "ready"));
    await partMove(w, b, "done", "waiting", move(d, "ready", "waiting"), move(c, "ready", "waiting"));
  }));
}
