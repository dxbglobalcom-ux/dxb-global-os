import { afterAll, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { STEP_LINE, WITNESS_LINE, expectGreen, expectRedAt, expectTheLines, expectTheWitnessAround, judgedOf, runTheCommand, type Outcome, type StepSaid } from "./fixtures/the-run.ts";
import { STEPS, bench, judgedCalls, removalDown, stepsOf, theStep, type Mode } from "./fixtures/the-steps.ts";
import { aThrowaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, answering, at, atTheRemoval, notEnding, notStarting, together, type Call, type Script } from "./fixtures/the-world.ts";

// Piece 13's SPEC §8.4 "The removal" and §8.7 A.7, as §9.1 items 2, 6 and 12 change them, in a made World. After the
// last step, after the first red step, after a program that could not be started, and when told to stop
// (the-stop.test.ts), the removal runs: bench `down` — bounded at 320 s and given the bench's lock wait, it alone — must
// answer exactly INSTANCE_DOWN or INSTANCE_ABSENT with exit 0, and `status` after it exactly INSTANCE_ABSENT. A removal
// not proved is `BENCH_INSTANCE removal-failed said=<…>`, and a red run: `step=removal` when every step was ok. After
// the battery and the locks it is asked again: whatever they left standing is this run's. A bench `up` that answers
// INSTANCE_STANDS leaves the run owning no instance: nothing is removed, and the instance's line says so.

afterAll(() => removeTheRepositories());

const removalOf = (outcome: Outcome): Call[] => outcome.made.calls.filter((call) => call.judged && call.phase === "removal");

/** Every step ok, then a removal not proved: the instance's line says so, and the run is red at `step` (`removal` when it was green). */
function expectTheRemovalFailed(outcome: Outcome, step: string, said?: string): void {
  const { said: lines } = outcome;
  expect(lines.at(-3)).toBe(WITNESS_LINE);
  expect(lines.at(-2)).toMatch(/^BENCH_INSTANCE removal-failed said=.+$/);
  if (said !== undefined) expect(lines.at(-2)).toBe(`BENCH_INSTANCE removal-failed said=${said}`);
  expect(outcome.ended.line).toMatch(new RegExp(`^BENCH_RED step=${step} said=.+$`));
  expect(outcome.ended.exit).toBe(1);
  expect(removalOf(outcome)[0]?.words, "the removal's down was started").toEqual(["down"]);
  expectTheWitnessAround(outcome);
}

/** A removal that cannot be proved, each way, and what the instance's line then says. */
const NOT_PROVED: [string, Script, string][] = [
  ["down refused (LOCK_REFUSED, exit 2)", atTheRemoval(1, () => answering(["LOCK_REFUSED"], 2)), "LOCK_REFUSED"],
  ["down saying INSTANCE_DOWN with exit 1", atTheRemoval(1, () => answering(["INSTANCE_DOWN"], 1)), "INSTANCE_DOWN"],
  ["down saying INSTANCE_DOWN and more after it, exit 0 (§9.1 item 12: the word whole)", atTheRemoval(1, () => answering(["INSTANCE_DOWN but the network stays"], 0)), "INSTANCE_DOWN but the network stays"],
  ["down saying INSTANCE_ABSENT and more after it, exit 0", atTheRemoval(1, () => answering(["INSTANCE_ABSENT for now"], 0)), "INSTANCE_ABSENT for now"],
  ["down not ending", atTheRemoval(1, notEnding), "did-not-end"],
  ["down that could not be started", atTheRemoval(1, notStarting), "did-not-run ENOENT"],
  ["status after it saying the instance still stands", atTheRemoval(2, () => answering(["INSTANCE_STANDING sysid=7700000000000000002"], 0)), "INSTANCE_STANDING sysid=7700000000000000002"],
  ["status after it saying a foreign instance (exit 5)", atTheRemoval(2, () => answering(["INSTANCE_FOREIGN a container of the project that no record explains"], 5)), "INSTANCE_FOREIGN a container of the project that no record explains"],
  ["status after it saying INSTANCE_ABSENT and more after it, exit 0 (§9.1 item 12)", atTheRemoval(2, () => answering(["INSTANCE_ABSENT but a volume stays"], 0)), "INSTANCE_ABSENT but a volume stays"],
  ["status after it not ending", atTheRemoval(2, notEnding), "did-not-end"],
];

/** The run red at `nn`'s `up` answering INSTANCE_STANDS (§9.1 item 2): no removal started, the instance's line says the run owns none. */
function expectNotThisRuns(outcome: Outcome, nn: string): void {
  const { mode } = outcome.made;
  const step = theStep(nn);
  expect(outcome.ended).toEqual({ line: `BENCH_RED step=${step.name} said=INSTANCE_STANDS`, exit: 1 });
  expect(judgedOf(outcome), "no down, no status after the up that found an instance standing").toEqual(judgedCalls(outcome.at, mode, { nn, k: 1 }, { removal: false }));
  expect(outcome.made.calls.filter((call) => call.phase === "removal" || call.phase === "revision"), "nothing started for a removal").toEqual([]);
  const before = stepsOf(mode).filter((one) => one.nn < nn);
  expectTheLines(outcome, [...before.map((one): StepSaid => [one.nn, "ok"]), [nn, "red", "INSTANCE_STANDS"]], "BENCH_INSTANCE not-this-runs said=INSTANCE_STANDS", outcome.ended.line);
  const events = outcome.made.events;
  expect(events.filter((event) => event.kind === "witness-stop").length, "the witness stopped").toBe(1);
}

describe("piece 13d — the removal (SPEC §8.4, §8.7 A.7, §9.1 items 2, 6, 12)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  describe("not proved after an all-green run → BENCH_INSTANCE removal-failed said=<what said so>, BENCH_RED step=removal, exit 1", () => {
    for (const mode of ["proof", "whole"] as Mode[]) {
      it.each(NOT_PROVED)(`${mode === "proof" ? "--only proof" : "the whole"}: %s`, async (_how, script, said) => {
        const repository = aThrowaway();
        const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode, script }));
        expectTheRemovalFailed(outcome, "removal", said);
        expect(outcome.ended.line).toBe(`BENCH_RED step=removal said=${said}`);
        expect(outcome.said.slice(3, -3).map((line) => STEP_LINE.exec(line)?.slice(1, 4))).toEqual(stepsOf(mode).map((step) => [step.nn, step.name, "ok"]));
        expect(judgedOf(outcome).slice(0, -removalOf(outcome).length)).toEqual(judgedCalls(outcome.at, mode).slice(0, -2));
        expect(outcome.made.calls.filter((call) => call.phase === "revision"), "no revision asked again after a removal not proved").toEqual([]);
      });
    }
  });

  it("not proved after a red step: the instance's line says removal-failed, and the run is red at the first step that failed — BENCH_RED step=clean-snapshot", async () => {
    const repository = aThrowaway();
    const script = together(at("05", 1, () => answering(["SNAPSHOT_RED expected_only=1 database_only=1"], 1)), atTheRemoval(1, () => answering(["LOCK_REFUSED"], 2)));
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script }));
    expectTheRemovalFailed(outcome, "clean-snapshot", "LOCK_REFUSED");
    expect(outcome.ended.line).toBe("BENCH_RED step=clean-snapshot said=SNAPSHOT_RED expected_only=1 database_only=1");
  });

  it("§9.1 item 6: the removal's down, and no other program, is started with DXB_FOUNDATION_LOCK_WAIT=200 and bounded at 320 s; the legs' own downs are not", async () => {
    const repository = aThrowaway();
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole" }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
    const downs = outcome.made.calls.filter((call) => call.kind === "bench" && call.words[0] === "down");
    expect(downs.map((call) => ({ nn: call.nn ?? call.phase, timeoutMs: call.called.timeoutMs, env: call.called.env }))).toEqual([
      { nn: "14", timeoutMs: 120_000, env: undefined },
      { nn: "25", timeoutMs: 120_000, env: undefined },
      { nn: "removal", timeoutMs: 320_000, env: { DXB_FOUNDATION_LOCK_WAIT: "200" } },
    ]);
    expect(judgedOf(outcome).slice(-2)).toEqual([removalDown(outcome.at), bench(outcome.at, "status")]);
  });

  describe("started after a program that could not be started — every step's in turn", () => {
    for (const step of STEPS) {
      const script: Script = step.nn === "15" ? (call) => (call.kind === "chain-at" ? notStarting() : undefined) : at(step.nn, 1, notStarting);
      it(`step ${step.nn} ${step.name}: its ${step.nn === "15" ? "chain-at" : "first program"} could not be started → BENCH_RED step=${step.name} said=did-not-run ENOENT, the removal after it, the witness stopped`, async () => {
        const repository = aThrowaway();
        const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script }));
        expectRedAt(outcome, step.nn, step.nn === "15" ? 0 : 1, "did-not-run ENOENT");
      });
    }
  });

  it("asked again after the battery and the locks: on a green whole the removal's down and status come after the locks — and an instance the battery left standing is removed, said removed=INSTANCE_DOWN, and the run is green", async () => {
    const repository = aThrowaway();
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", model: { batteryLeaves: true } }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
    const judged = judgedOf(outcome);
    expect(judged.slice(-3)).toEqual([...judgedCalls(outcome.at, "whole").slice(-3)]);
    expect(judged.slice(-2)).toEqual([removalDown(outcome.at), bench(outcome.at, "status")]);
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
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: at("09", 2, () => answering(["AUDITOR_REFUSED no-chain"], 6)) }));
    expectRedAt(outcome, "09", 2, "AUDITOR_REFUSED no-chain");
    expect(outcome.said.at(-2)).toBe("BENCH_INSTANCE removed=INSTANCE_DOWN status=INSTANCE_ABSENT");
  });

  describe("§9.1 item 2: a bench up that answers INSTANCE_STANDS is red at its step, and the run then owns no instance — no down is started, BENCH_INSTANCE not-this-runs said=INSTANCE_STANDS", () => {
    for (const mode of ["whole", "proof"] as Mode[]) {
      for (const nn of ["02", "16"]) {
        it(`${mode === "whole" ? "the whole" : "--only proof"}: step ${nn} ${theStep(nn).name}'s up answering INSTANCE_STANDS, exit 3`, async () => {
          const repository = aThrowaway();
          const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode, script: at(nn, 1, () => answering(["INSTANCE_STANDS"], 3)) }));
          expectNotThisRuns(outcome, nn);
        });
      }
    }

    it("an instance that stands under the second leg's up (made beside the run, after step 14 removed its own): step 16 red, nothing removed — the model's instance still stands", async () => {
      const repository = aThrowaway();
      const standsBeside: Script = (call, model) => {
        if (!(call.judged && call.nn === "16" && call.k === 1)) return undefined;
        model.instance = "standing";
        model.made += 1;
        return answering(["INSTANCE_STANDS"], 3);
      };
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: standsBeside }));
      expectNotThisRuns(outcome, "16");
      expect(outcome.made.model.instance, "the instance the run did not make still stands").toBe("standing");
    });

    it("a last line that only begins with the word — 'INSTANCE_STANDS later', exit 3 — is no INSTANCE_STANDS: red at 16, and the removal runs as after any red step", async () => {
      const repository = aThrowaway();
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: at("16", 1, () => answering(["INSTANCE_STANDS later"], 3)) }));
      expectRedAt(outcome, "16", 1, "INSTANCE_STANDS later");
    });
  });
});
