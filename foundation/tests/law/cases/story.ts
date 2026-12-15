import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { jobMove, partMove, reachJob, reachPart } from "../fixtures/moves.ts";
import { job, needs, part, withWork } from "../fixtures/work.ts";

export function story(test: Step) {
  test("L12 Screening to close, a failed check and rework, then the cap road", 2 * LOOK_MS, () => withWork(async (w) => {
    const id = await job(w);
    await reachJob(w, id, "working");
    const screening = await part(w, id, { kind: "check", origin: "class", rule: "screen" });
    await reachPart(w, screening, "done");
    const plan = await part(w, id, { kind: "plan" });
    await needs(w, id, plan, screening);
    await reachPart(w, plan, "done");

    const designs: string[] = [];
    for (const reason of ["type", "colour", "space"]) {
      const design = await part(w, id, { origin: "called", reason, lane: "studio" });
      await needs(w, id, design, plan);
      await reachPart(w, design, "working");
      designs.push(design);
    }
    for (const design of designs) await partMove(w, design, "working", "done");
    await jobMove(w, id, "working", "waiting", "choice");
    await jobMove(w, id, "waiting", "working");
    const merge = await part(w, id);
    for (const design of designs) await needs(w, id, merge, design);
    await reachPart(w, merge, "done");
    const check = await part(w, id, { kind: "check", origin: "class", rule: "delivery.check" });
    await needs(w, id, check, merge);
    await reachPart(w, check, "failed");
    await partMove(w, merge, "done", "waiting");
    await reachPart(w, merge, "done");
    await partMove(w, check, "failed", "waiting");
    await reachPart(w, check, "done");
    await jobMove(w, id, "working", "waiting", "release");
    await jobMove(w, id, "waiting", "working");
    await jobMove(w, id, "working", "delivered");
    await jobMove(w, id, "delivered", "closed");

    const other = await job(w, { client_id: null });
    await reachJob(w, other, "working");
    const capped = await part(w, other);
    await reachPart(w, capped, "working");
    for (let attempt = 0; attempt < 2; attempt++) {
      await partMove(w, capped, "working", "ready");
      await partMove(w, capped, "ready", "working");
    }
    await partMove(w, capped, "working", "blocked");
  }));
}
