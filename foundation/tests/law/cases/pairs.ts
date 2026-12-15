import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { block, jobDenied, jobMove, partDenied, partMove, reachJob, reachPart, twoLosses } from "../fixtures/moves.ts";
import { job, needs, part, withWork } from "../fixtures/work.ts";

// Each cell is a verdict. Columns are destinations, rows are sources.
const jobs = ["received", "routed", "working", "waiting", "delivered", "closed", "cancelled", "failed"];
const jobPairs = [
  ["received",  "- + - - - - + +"],
  ["routed",    "- - + + - - + +"],
  ["working",   "- - - + + - + +"],
  ["waiting",   "- - + - - - + +"],
  ["delivered", "- - - - - + - -"],
  ["closed",    "- - - - - - - -"],
  ["cancelled", "- - - - - - - -"],
  ["failed",    "- - - - - - - -"],
];

const parts = ["waiting", "ready", "working", "done", "failed", "blocked"];
const partPairs = [
  ["waiting", "- + - - - -"],
  ["ready",   "- - + - - -"],
  ["working", "+ + - + + +"],
  ["done",    "+ - - - - -"],
  ["failed",  "+ - - - - -"],
  ["blocked", "+ - - - - -"],
];

export function pairs(test: Step) {
  test("L6 All 64 job pairs", 4 * LOOK_MS, async () => {
    expect(jobPairs.map(([from]) => from)).toEqual(jobs);
    expect(jobPairs.join("").match(/\+/g)).toHaveLength(15);
    for (const [from, verdicts] of jobPairs) await withWork(async (w) => {
      expect(verdicts).toMatch(/^[+-]( [+-]){7}$/);
      for (const [index, to] of jobs.entries()) {
        const id = await job(w);
        await reachJob(w, id, from);
        const on = to === "waiting" ? "need" : undefined;
        if (verdicts.split(" ")[index] === "+") await jobMove(w, id, from, to, on);
        else await jobDenied(w, id, to, "job.no_such_move", on);
      }
    });
  });

  test("L7 All 36 part pairs", 4 * LOOK_MS, async () => {
    expect(partPairs.map(([from]) => from)).toEqual(parts);
    expect(partPairs.join("").match(/\+/g)).toHaveLength(10);
    for (const [from, verdicts] of partPairs) await withWork(async (w) => {
      expect(verdicts).toMatch(/^[+-]( [+-]){5}$/);
      for (const [index, to] of parts.entries()) {
        const parent = await job(w);
        await reachJob(w, parent, "working");
        const id = await part(w, parent);
        if (from === "blocked") {
          const cause = await block(w, parent, id);
          await partMove(w, cause, "failed", "waiting");
          // Leave no broken dependency for the return. For an illegal move
          // to ready or working remove even the unmet dependency condition.
          if (to === "ready" || to === "working") await reachPart(w, cause, "done");
        } else await reachPart(w, id, from);
        if (from === "working" && to === "blocked") await twoLosses(w, id);
        if (from === "working" && to === "waiting") {
          // The owner writes the run before adding a late edge. An outage
          // with an unfinished dependency returns work to waiting.
          await needs(w, parent, id, await part(w, parent));
        }
        if (verdicts.split(" ")[index] === "+") await partMove(w, id, from, to);
        else await partDenied(w, id, to, "part.no_such_move");
      }
    });
  });
}
