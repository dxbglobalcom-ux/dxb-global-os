import { afterAll, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { STEP_LINE, WITNESS_LINE, expectGreen, expectRedAt, expectTheWitnessAround, judgedOf, runTheCommand, type Outcome } from "./fixtures/the-run.ts";
import { STEPS, bench, judgedCalls, stepsOf, type Mode } from "./fixtures/the-steps.ts";
import { aThrowaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, answering, at, atTheRemoval, notEnding, notStarting, together, type Call, type Script } from "./fixtures/the-world.ts";

// Piece 13's SPEC §8.4 "The removal" and §8.7 A.7, in a made World. After the last step, after the first red step, after
// a program that could not be started, and when told to stop (the-stop.test.ts), the removal runs: bench `down` must
// answer INSTANCE_DOWN or INSTANCE_ABSENT with exit 0, and `status` after it INSTANCE_ABSENT. A removal not proved is
// `BENCH_INSTANCE removal-failed said=<…>`, and a red run: `step=removal` when every step was ok. After the battery and
// the locks it is asked again: whatever they left standing is this run's.

afterAll(() => removeTheRepositories());

const removalOf = (outcome: Outcome): Call[] => outcome.made.calls.filter((call) => call.judged && call.phase === "removal");

/** Every step ok, then a removal not proved: the instance's line says so, and the run is red at `step` (`removal` when it was green). */
function expectTheRemovalFailed(outcome: Outcome, step: string): void {
  const { said } = outcome;
  expect(said.at(-3)).toBe(WITNESS_LINE);
  expect(said.at(-2)).toMatch(/^BENCH_INSTANCE removal-failed said=.+$/);
  expect(outcome.ended.line).toMatch(new RegExp(`^BENCH_RED step=${step} said=.+$`));
  expect(outcome.ended.exit).toBe(1);
  expect(removalOf(outcome)[0]?.words, "the removal's down was started").toEqual(["down"]);
  expectTheWitnessAround(outcome);
}

/** A removal that cannot be proved, each way. */
const NOT_PROVED: [string, Script][] = [
  ["down refused (LOCK_REFUSED, exit 2)", atTheRemoval(1, () => answering(["LOCK_REFUSED"], 2))],
  ["down saying INSTANCE_DOWN with exit 1", atTheRemoval(1, () => answering(["INSTANCE_DOWN"], 1))],
  ["down not ending", atTheRemoval(1, notEnding)],
  ["down that could not be started", atTheRemoval(1, notStarting)],
  ["status after it saying the instance still stands", atTheRemoval(2, () => answering(["INSTANCE_STANDING sysid=7700000000000000002"], 0))],
  ["status after it saying a foreign instance (exit 5)", atTheRemoval(2, () => answering(["INSTANCE_FOREIGN a container of the project that no record explains"], 5))],
  ["status after it not ending", atTheRemoval(2, notEnding)],
];

describe("piece 13d — the removal (SPEC §8.4, §8.7 A.7)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  describe("not proved after an all-green run → BENCH_INSTANCE removal-failed, BENCH_RED step=removal, exit 1", () => {
    for (const mode of ["proof", "whole"] as Mode[]) {
      it.each(NOT_PROVED)(`${mode === "proof" ? "--only proof" : "the whole"}: %s`, async (_how, script) => {
        const repository = aThrowaway();
        const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode, script }));
        expectTheRemovalFailed(outcome, "removal");
        expect(outcome.said.slice(3, -3).map((line) => STEP_LINE.exec(line)?.slice(1, 4))).toEqual(stepsOf(mode).map((step) => [step.nn, step.name, "ok"]));
        expect(judgedOf(outcome).slice(0, -removalOf(outcome).length)).toEqual(judgedCalls(outcome.at, mode).slice(0, -2));
      });
    }
  });

  it("not proved after a red step: the instance's line says removal-failed, and the run is red at the first step that failed — BENCH_RED step=clean-snapshot", async () => {
    const repository = aThrowaway();
    const script = together(at("05", 1, () => answering(["SNAPSHOT_RED expected_only=1 database_only=1"], 1)), atTheRemoval(1, () => answering(["LOCK_REFUSED"], 2)));
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script }));
    expectTheRemovalFailed(outcome, "clean-snapshot");
    expect(outcome.ended.line).toBe("BENCH_RED step=clean-snapshot said=SNAPSHOT_RED expected_only=1 database_only=1");
  });

  describe("started after a program that could not be started — every step's in turn", () => {
    for (const step of STEPS) {
      const script: Script =
        step.nn === "15" ? (call) => (call.kind === "git" && call.called.args.includes("merge-base") ? notStarting() : undefined) : at(step.nn, 1, notStarting);
      it(`step ${step.nn} ${step.name}: its ${step.nn === "15" ? "git merge-base" : "first program"} could not be started → BENCH_RED step=${step.name}, the removal after it, the witness stopped`, async () => {
        const repository = aThrowaway();
        const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script }));
        expectRedAt(outcome, step.nn, step.nn === "15" ? 0 : 1);
      });
    }
  });

  it("asked again after the battery and the locks: on a green whole the removal's down and status come after the locks — and an instance the battery left standing is removed, said removed=INSTANCE_DOWN, and the run is green", async () => {
    const repository = aThrowaway();
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", model: { batteryLeaves: true } }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
    const judged = judgedOf(outcome);
    expect(judged.slice(-3)).toEqual([...judgedCalls(outcome.at, "whole").slice(-3)]);
    expect(judged.slice(-2)).toEqual([bench(outcome.at, "down"), bench(outcome.at, "status")]);
    expect(outcome.said.at(-2)).toBe("BENCH_INSTANCE removed=INSTANCE_DOWN status=INSTANCE_ABSENT");
  });

  it("after the last step of --only proof (25 removed the instance already): the removal is asked all the same, and says removed=INSTANCE_ABSENT", async () => {
    const repository = aThrowaway();
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof" }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
    expect(outcome.said.at(-2)).toBe("BENCH_INSTANCE removed=INSTANCE_ABSENT status=INSTANCE_ABSENT");
  });

  it("after a red step while an instance stands (red at 09, auditor): the removal's down removes it — removed=INSTANCE_DOWN", async () => {
    const repository = aThrowaway();
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: at("09", 1, () => answering(["AUDITOR_REFUSED no-chain"], 6)) }));
    expectRedAt(outcome, "09", 1, "AUDITOR_REFUSED no-chain");
    expect(outcome.said.at(-2)).toBe("BENCH_INSTANCE removed=INSTANCE_DOWN status=INSTANCE_ABSENT");
  });
});
