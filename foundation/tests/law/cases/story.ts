import { expect } from "vitest";
import { one, scalar } from "../../runs/fixtures/stage.ts";
import { finishDesigns, question } from "../fixtures/offer.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { jobDenied, jobMove, partMove, reachJob, reachPart, twoLosses } from "../fixtures/moves.ts";
import { screen } from "../fixtures/screen.ts";
import { job, needs, part, withWork } from "../fixtures/work.ts";

export function story(test: Step) {
  test("L12 Clear report through screening to close, a failed check and rework, then the cap road", 3 * LOOK_MS, () => withWork(async (w) => {
    const id = await job(w);
    await reachJob(w, id, "working");
    const screening = await screen(w, id, "clear");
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
    const versions = await finishDesigns(w, designs);
    const choose = await question(w, id, "choice", versions);
    const gate = await choose();
    await jobMove(w, id, "waiting", "working");
    const merge = await part(w, id);
    for (const source of [...designs, gate]) await needs(w, id, merge, source);
    const spec = await scalar(w.owner, "fn_desk_write", id, null, null, w.giver, w.id(), "spec", merge,
      "Merge", "Build on the chosen design", null, false, [null], [null], ["Chosen design"], [versions[0]]);
    expect(await one(w.reader, "select entry,artifact from os.desk_inputs where job_id=$1 and spec=$2", [id, spec]))
      .toEqual({ entry: null, artifact: versions[0] });
    await reachPart(w, merge, "done");
    const check = await part(w, id, { kind: "check", origin: "class", rule: "delivery.check" });
    await needs(w, id, check, merge);
    await reachPart(w, check, "failed");
    await partMove(w, merge, "done", "waiting");
    await reachPart(w, merge, "done");
    await partMove(w, check, "failed", "waiting");
    await reachPart(w, check, "done");
    if (w.outward) {
      await jobDenied(w, id, "waiting", "job.no_request", "release");
      await jobDenied(w, id, "delivered", "job.no_completion");
      await jobDenied(w, id, "closed", "job.no_completion");
    } else {
      await jobMove(w, id, "working", "waiting", "release");
      await jobMove(w, id, "waiting", "working");
      await jobMove(w, id, "working", "delivered");
      await jobMove(w, id, "delivered", "closed");
    }

    const other = await job(w, { client_id: null });
    await reachJob(w, other, "working");
    const capped = await part(w, other);
    await reachPart(w, capped, "working");
    await twoLosses(w, capped);
    await partMove(w, capped, "working", "blocked");
  }));
}
