import { afterAll, afterEach, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported, toldToStop } from "./fixtures/the-package.ts";
import { WITNESS_LINE, expectNoRemoval, expectRedAt, expectTheLines, expectTheWitnessAround, judgedOf, runTheCommand, type Outcome, type StepSaid } from "./fixtures/the-run.ts";
import { NODE, bench, judgedCalls, stepsOf, theStep, tscScript, type At, type Mode, type Program } from "./fixtures/the-steps.ts";
import { type Running, expectGone, expectStopped, killTheLeftRunning, stoppedWhile } from "./fixtures/the-stops.ts";
import { aThrowaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, answering, at, type Call, type MadeWorld, type Script } from "./fixtures/the-world.ts";

// Piece 14's SPEC §6.4 item 1 (Sol A3), with piece 13's §9.1 item 2 that it widens, in a made World: the command removes
// only what it made. The removal runs only once the run has started an act that makes the instance — step 02's `up`, and
// 16's; a run red, told to stop or thrown before any make removes nothing and asks no `status` after the opening's, and
// says `BENCH_INSTANCE none-made`. A bench `up` whose last line is INSTANCE_STANDS (exit 3) or LOCK_REFUSED (exit 2,
// measured: piece-14/evidence/14fix-C-lock-refused.out) made nothing — each read as the whole last line, whatever its
// exit: the run owns no instance, nothing is removed, `BENCH_INSTANCE not-this-runs said=<the word>`. An `up` that was
// started and ended any other way — stopped, at its bound, an unknown answer, a throw — leaves the removal owed: the
// last of these is the-removal.test.ts's and every-step-red.test.ts's (each step's program that could not be started,
// did not end, or answered a wrong line). After the battery and the locks the removal is the asking again (the-removal
// .test.ts): this run made instances before them.

afterEach(() => killTheLeftRunning());
afterAll(() => removeTheRepositories());

const removalOf = (outcome: Outcome): Call[] => outcome.made.calls.filter((call) => call.judged && call.phase === "removal");

/** Step 01's program as §8.4 names it, written out: the running node and the typecheck's own script, bounded at 300 s. */
const theTypecheck = (at: At): Program => ({ file: NODE, args: [tscScript(at), "-p", "foundation/tsconfig.json"], timeoutMs: 300_000 });

/** A line of step 01, said `ok` or `red` and judged so. */
const stepOneSaid = (state: "ok" | "red", said: string): unknown => expect.stringMatching(new RegExp(`^BENCH_STEP 01 typecheck ${state} seconds=\\d+\\.\\d said=${said}$`));

/**
 * The run red at `nn`'s `up` whose last line is `word` (§9.1 item 2, piece 14's §6.4 item 1): INSTANCE_STANDS or
 * LOCK_REFUSED, the up made nothing — no removal started, the instance's line says the run owns none.
 */
function expectNotThisRuns(outcome: Outcome, nn: string, word: "INSTANCE_STANDS" | "LOCK_REFUSED"): void {
  const { mode } = outcome.made;
  const step = theStep(nn);
  expect(outcome.ended).toEqual({ line: `BENCH_RED step=${step.name} said=${word}`, exit: 1 });
  expect(judgedOf(outcome), `no down, no status after the up that answered ${word}`).toEqual(judgedCalls(outcome.at, mode, { nn, k: 1 }, { removal: false }));
  expect(outcome.made.calls.filter((call) => call.phase === "removal" || call.phase === "revision"), "nothing started for a removal").toEqual([]);
  const before = stepsOf(mode).filter((one) => one.nn < nn);
  expectTheLines(outcome, [...before.map((one): StepSaid => [one.nn, "ok"]), [nn, "red", word]], `BENCH_INSTANCE not-this-runs said=${word}`, outcome.ended.line);
  const events = outcome.made.events;
  expect(events.filter((event) => event.kind === "witness-stop").length, "the witness stopped").toBe(1);
}

describe("piece 14 — the command removes only what it made (SPEC §6.4 item 1; piece 13's §9.1 item 2)", () => {
  it("the package exports what this file uses: theBenchCommand, toldToStop", () => {
    expectExported(["theBenchCommand", "toldToStop"]);
  });

  describe("§9.1 item 2: a bench up that answers INSTANCE_STANDS is red at its step, and the run then owns no instance — no down is started, BENCH_INSTANCE not-this-runs said=INSTANCE_STANDS", () => {
    for (const mode of ["whole", "proof"] as Mode[]) {
      for (const nn of ["02", "16"]) {
        it(`${mode === "whole" ? "the whole" : "--only proof"}: step ${nn} ${theStep(nn).name}'s up answering INSTANCE_STANDS, exit 3`, async () => {
          const repository = aThrowaway();
          const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode, script: at(nn, 1, () => answering(["INSTANCE_STANDS"], 3)) }));
          expectNotThisRuns(outcome, nn, "INSTANCE_STANDS");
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
      expectNotThisRuns(outcome, "16", "INSTANCE_STANDS");
      expect(outcome.made.model.instance, "the instance the run did not make still stands").toBe("standing");
    });

    it("a last line that only begins with the word — 'INSTANCE_STANDS later', exit 3 — is no INSTANCE_STANDS: red at 16, and the removal runs as after any red step", async () => {
      const repository = aThrowaway();
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: at("16", 1, () => answering(["INSTANCE_STANDS later"], 3)) }));
      expectRedAt(outcome, "16", 1, "INSTANCE_STANDS later");
    });
  });

  describe("§6.4 item 1: the removal only once the run has started an act that makes the instance, and not when that act answers it made nothing", () => {
    it("a run red at its typecheck — the whole, the typecheck printing nothing, exit 2 — starts no down and no status: the judged programs are the opening's status and the typecheck alone; BENCH_STEP 01 red said=exit=2, BENCH_WITNESS, BENCH_INSTANCE none-made, BENCH_RED step=typecheck said=exit=2", async () => {
      const repository = aThrowaway();
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: at("01", 1, () => answering([], 2)) }));
      expect(outcome.ended).toEqual({ line: "BENCH_RED step=typecheck said=exit=2", exit: 1 });
      expect(judgedOf(outcome)).toEqual([bench(outcome.at, "status"), theTypecheck(outcome.at)]);
      expect(outcome.made.calls.filter((call) => call.kind === "bench").map((call) => [call.phase, call.words.join(" ")]), "the bench asked once — its status, at the opening — and nothing else").toEqual([["start", "status"]]);
      expectNoRemoval(outcome);
      expect(outcome.said.slice(3)).toEqual([stepOneSaid("red", "exit=2"), WITNESS_LINE, "BENCH_INSTANCE none-made", "BENCH_RED step=typecheck said=exit=2"]);
      expectTheWitnessAround(outcome);
    });

    it("told to stop while the typecheck runs (the whole): the typecheck stopped, step 02's up never started — no down, no status after the opening's; BENCH_INSTANCE none-made; BENCH_STOPPED signal=SIGTERM step=typecheck, exit 143", { timeout: 20_000 }, async () => {
      const running: Running[] = [];
      const repository = aThrowaway();
      const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: stoppedWhile("01", "SIGTERM", () => made, running) });
      const outcome = await runTheCommand(made);
      expect(outcome.ended).toEqual({ line: "BENCH_STOPPED signal=SIGTERM step=typecheck", exit: 143 });
      expect(judgedOf(outcome)).toEqual([bench(outcome.at, "status"), theTypecheck(outcome.at)]);
      expectNoRemoval(outcome);
      expect(outcome.said.slice(3)).toEqual([WITNESS_LINE, "BENCH_INSTANCE none-made", "BENCH_STOPPED signal=SIGTERM step=typecheck"]);
      await expectGone(running);
    });

    it("told to stop once step 01's line is said (the whole): step 02's up never starts — no down, no status after the opening's; BENCH_INSTANCE none-made; BENCH_STOPPED signal=SIGINT step=clean-up, exit 130", async () => {
      const repository = aThrowaway();
      const made = aMadeWorld({ repository: repository.repo, mode: "whole" });
      const said = made.world.say;
      made.world.say = (line) => {
        said(line);
        if (!line.startsWith("BENCH_STEP 01 ")) return;
        made.stopped("SIGINT");
        toldToStop()("SIGINT");
      };
      const outcome = await runTheCommand(made);
      expect(outcome.ended).toEqual({ line: "BENCH_STOPPED signal=SIGINT step=clean-up", exit: 130 });
      expect(judgedOf(outcome)).toEqual([bench(outcome.at, "status"), theTypecheck(outcome.at)]);
      expectNoRemoval(outcome);
      expect(outcome.said.slice(3)).toEqual([stepOneSaid("ok", "exit=0"), WITNESS_LINE, "BENCH_INSTANCE none-made", "BENCH_STOPPED signal=SIGINT step=clean-up"]);
    });

    it("a throw nobody expected at step 01 — its line cannot be said — BENCH_RED step=typecheck said=threw Error: stdout is gone; no make started: no down, BENCH_INSTANCE none-made", async () => {
      const repository = aThrowaway();
      const made = aMadeWorld({ repository: repository.repo, mode: "whole" });
      const said = made.world.say;
      made.world.say = (line) => {
        if (line.startsWith("BENCH_STEP 01 ")) {
          made.turnsToItsRemoval();
          throw new Error("stdout is gone");
        }
        said(line);
      };
      const outcome = await runTheCommand(made);
      expect(outcome.ended).toEqual({ line: "BENCH_RED step=typecheck said=threw Error: stdout is gone", exit: 1 });
      expect(judgedOf(outcome)).toEqual([bench(outcome.at, "status"), theTypecheck(outcome.at)]);
      expectNoRemoval(outcome);
      expect(outcome.said.slice(3)).toEqual([WITNESS_LINE, "BENCH_INSTANCE none-made", "BENCH_RED step=typecheck said=threw Error: stdout is gone"]);
    });

    describe("an up that answers LOCK_REFUSED — its whole last line, exit 2, as measured with a second up while the first held the host lock (piece-14/evidence/14fix-C-lock-refused.out) — is red at its step and starts no down: BENCH_INSTANCE not-this-runs said=LOCK_REFUSED", () => {
      for (const mode of ["whole", "proof"] as Mode[]) {
        for (const nn of ["02", "16"]) {
          it(`${mode === "whole" ? "the whole" : "--only proof"}: step ${nn} ${theStep(nn).name}'s up answering LOCK_REFUSED, exit 2`, async () => {
            const repository = aThrowaway();
            const refused = answering(["LOCK_REFUSED"], 2, "[bench] LockRefused: the host lock /home/dxb/.local/state/dxb/foundation-bench/host.lock is held by another\n");
            const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode, script: at(nn, 1, () => refused) }));
            expectNotThisRuns(outcome, nn, "LOCK_REFUSED");
          });
        }
      }
    });

    it.each(["INSTANCE_STANDS", "LOCK_REFUSED"] as const)("the answer is its whole last line, whatever its exit: step 02's up answering %s with exit 143 — as an up told to stop says it — made nothing: no down, BENCH_INSTANCE not-this-runs", async (word) => {
      const repository = aThrowaway();
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof", script: at("02", 1, () => answering([word], 143)) }));
      expectNotThisRuns(outcome, "02", word);
    });

    it("a last line that only begins with the word — 'LOCK_REFUSED later', exit 2 — is no LOCK_REFUSED: red at 02, and the removal runs as after any red step once a make was started", async () => {
      const repository = aThrowaway();
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: at("02", 1, () => answering(["LOCK_REFUSED later"], 2)) }));
      expectRedAt(outcome, "02", 1, "LOCK_REFUSED later");
      expect(removalOf(outcome).map((call) => call.words[0]), "the removal's down and status").toEqual(["down", "status"]);
    });

    it("an up told to stop while it runs (step 02, the whole) was started, and ended by the stop with no answer of its own: the removal is owed — down and status after it, BENCH_INSTANCE removed=INSTANCE_ABSENT status=INSTANCE_ABSENT; BENCH_STOPPED signal=SIGTERM step=clean-up", { timeout: 20_000 }, async () => {
      const running: Running[] = [];
      const repository = aThrowaway();
      const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: stoppedWhile("02", "SIGTERM", () => made, running) });
      const outcome = await runTheCommand(made);
      expectStopped(outcome, "02", "SIGTERM", "whole");
      expect(outcome.said.at(-2)).toBe("BENCH_INSTANCE removed=INSTANCE_ABSENT status=INSTANCE_ABSENT");
      await expectGone(running);
    });
  });
});
