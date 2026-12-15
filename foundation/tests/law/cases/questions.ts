import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ask, block, denied, jobDenied, jobMove, partDenied, partMove, reachJob, reachPart, type Family } from "../fixtures/moves.ts";
import { job, needs, part, withWork, type Work } from "../fixtures/work.ts";

async function source(w: Work, family: Family) {
  const parent = await job(w);
  await reachJob(w, parent, family === "job" ? "routed" : "working");
  return family === "job" ? parent : part(w, parent);
}

function malformed(w: Work, family: Family, id: string, to: string) {
  return [
    ask(family, null, to, w.actor), ask(family, id, null, w.actor), ask(family, id, to, null),
    ask(family, id, "", w.actor), ask(family, id, "unknown", w.actor),
    ...(family === "job" ? [
      ask("job", id, "waiting", w.actor), ask("job", id, "waiting", w.actor, "other"),
      ask("job", id, "working", w.actor, "choice"),
    ] : []),
  ];
}

export function questions(test: Step) {
  for (const family of ["job", "part"] as const) {
    const title = family === "job" ? "L6 Job" : "L7 Part";
    const to = family === "job" ? "working" : "ready";
    test(title + " malformed calls, missing row and unknown actor", LOOK_MS, () => withWork(async (w) => {
      const id = await source(w, family);
      for (const call of malformed(w, family, id, to)) await denied(w, family, call, "22023");
      await denied(w, family, ask(family, w.missing, to, w.actor), "22023");
      await denied(w, family, ask(family, id, to, w.missing), "events_actor_id_fkey");
    }));

    test(title + " shape before isolation", LOOK_MS, () => withWork(async (w) => {
      const id = await source(w, family);
      for (const call of malformed(w, family, id, to)) {
        await denied(w, family, call, "22023", "repeatable read");
      }
    }));

    test(title + " shape before a refused pair", LOOK_MS, () => withWork(async (w) => {
      // Neither a received job nor a waiting part can move straight to working.
      const id = family === "job" ? await job(w) : await source(w, "part");
      for (const call of malformed(w, family, id, "working")) await denied(w, family, call, "22023");
      await denied(w, family, ask(family, id, "working", w.actor), family + ".no_such_move");
      if (family === "job") await jobDenied(w, id, "waiting", "job.no_such_move", "choice");
    }));

    test(title + " isolation before missing row", LOOK_MS, () => withWork(async (w) => {
      await source(w, family);
      await denied(w, family, ask(family, w.missing, to, w.actor), "law.read_committed", "repeatable read");
    }));

    test(title + " same target refused for a missing row and a present row", LOOK_MS, () => withWork(async (w) => {
      // No source status exists for an absent row. Ask for the same target
      // from an existing row where it must be refused by the next rule.
      const id = await source(w, family);
      const target = family === "job" ? "received" : "ready";
      if (family === "part") await jobMove(w, w.jobs[0], "working", "cancelled");
      await denied(w, family, ask(family, w.missing, target, w.actor), "22023");
      await denied(w, family, ask(family, id, target, w.actor), family === "job" ? "job.no_such_move" : "part.job_ended");
    }));

    test("L8 " + family + " refuses REPEATABLE READ and other non-READ COMMITTED levels", LOOK_MS, () => withWork(async (w) => {
      const id = await source(w, family);
      for (const level of ["repeatable read", "serializable", "read uncommitted"]) {
        await denied(w, family, ask(family, id, to, w.actor), "law.read_committed", level);
      }
    }));
  }

  test("L6 Pair before type on a cancelled unclear job", LOOK_MS, () => withWork(async (w) => {
    const id = await job(w, { job_type_id: null, book_id: null });
    await jobMove(w, id, "received", "cancelled");
    await jobDenied(w, id, "routed", "job.no_such_move");
  }));

  test("L6 Pair before delivery conditions", LOOK_MS, () => withWork(async (w) => {
    const id = await job(w);
    await reachJob(w, id, "routed");
    await part(w, id);
    await jobDenied(w, id, "delivered", "job.no_such_move");
  }));

  test("L6 Mandatory failure before open optional work", LOOK_MS, () => withWork(async (w) => {
    const id = await job(w);
    await reachJob(w, id, "working");
    await part(w, id, { mandatory: false });
    await reachPart(w, await part(w, id), "failed");
    await jobDenied(w, id, "delivered", "job.mandatory_part_not_done");
  }));

  test("L7 Ended job before pair", LOOK_MS, () => withWork(async (w) => {
    const id = await source(w, "part");
    await jobMove(w, w.jobs[0], "working", "failed");
    await partDenied(w, id, "done", "part.job_ended");
  }));

  test("L7 Pair before readiness", LOOK_MS, () => withWork(async (w) => {
    const id = await source(w, "part");
    await needs(w, w.jobs[0], id, await part(w, w.jobs[0]));
    await partDenied(w, id, "working", "part.no_such_move");
  }));

  test("L7 A received job permits readiness but work needs routing", LOOK_MS, () => withWork(async (w) => {
    const parent = await job(w);
    const id = await part(w, parent);
    await partMove(w, id, "waiting", "ready");
    await partDenied(w, id, "working", "part.job_not_routed");
    await jobMove(w, parent, "received", "routed");
    await partMove(w, id, "ready", "working");
  }));

  test("L7 Ended job and illegal pair take precedence over routing", LOOK_MS, () => withWork(async (w) => {
    const parent = await job(w);
    const id = await part(w, parent);
    await partDenied(w, id, "working", "part.no_such_move");
    await partMove(w, id, "waiting", "ready");
    await jobMove(w, parent, "received", "cancelled");
    await partDenied(w, id, "working", "part.job_ended");
  }));

  test("L7 Routing before an unfinished dependency", LOOK_MS, () => withWork(async (w) => {
    const parent = await job(w);
    const id = await part(w, parent);
    await partMove(w, id, "waiting", "ready");
    // Only a late edge can leave a ready part with an unmet dependency.
    await needs(w, parent, id, await part(w, parent));
    await partDenied(w, id, "working", "part.job_not_routed");
  }));
}

export function delivery(test: Step) {
  test("L6 Unclear jobs cannot route but can fail or be cancelled", LOOK_MS, () => withWork(async (w) => {
    for (const end of ["failed", "cancelled"]) {
      const id = await job(w, { job_type_id: null, book_id: null });
      await jobDenied(w, id, "routed", "job.type_unknown");
      await jobMove(w, id, "received", end);
    }
  }));

  test("L6 Delivery with mandatory and optional work, including no parts", 2 * LOOK_MS, async () => {
    for (const mandatory of [true, false]) await withWork(async (w) => {
      for (const status of ["waiting", "ready", "working", "blocked", "failed", "absent"]) {
        const id = await job(w);
        await reachJob(w, id, "working");
        if (status !== "absent") {
          await reachPart(w, await part(w, id), "done");
          const p = await part(w, id, { mandatory });
          if (status === "blocked") await block(w, id, p);
          else await reachPart(w, p, status);
        }
        // Section 7 limits delivery to judging rows that exist.
        if (status === "absent" || (!mandatory && status === "failed")) await jobMove(w, id, "working", "delivered");
        else await jobDenied(w, id, "delivered", mandatory ? "job.mandatory_part_not_done" : "job.part_open");
      }
    });
  });

  test("L6 Choice holds delivery, all five waits resume without a record until their owning pieces", LOOK_MS, () => withWork(async (w) => {
    const id = await job(w);
    await reachJob(w, id, "working");
    for (const on of ["need", "ruling", "approval", "release", "choice"]) {
      await jobMove(w, id, "working", "waiting", on);
      if (on === "choice") await jobDenied(w, id, "delivered", "job.no_such_move");
      await jobMove(w, id, "waiting", "working");
    }
    await jobMove(w, id, "working", "delivered");
  }));
}
