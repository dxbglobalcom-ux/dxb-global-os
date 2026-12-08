import { afterAll, describe, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { expectGreen, expectRedAt, runTheCommand, type Outcome } from "./fixtures/the-run.ts";
import { STEPS } from "./fixtures/the-steps.ts";
import { aThrowaway, type Made } from "./fixtures/the-throwaway.ts";
import { nearMisses, secondPrograms, waysOf, type Way } from "./fixtures/the-ways.ts";
import { aMadeWorld, answering, at, notStarting } from "./fixtures/the-world.ts";

// Piece 13's SPEC §8.7 A.3, generated over §8.4's table (fixtures/the-steps.ts, fixtures/the-ways.ts): every step in
// turn made red, three ways — the right exit with a wrong last line, the right last line with a wrong exit, a program
// that did not end — each case: BENCH_RED step=<that step>, exit 1, no step started after it (the judged programs are
// those up to the red one and then the removal's alone), the removal started after it and proved — once step 02's up
// was started; red at the typecheck, no removal and BENCH_INSTANCE none-made (piece 14's SPEC §6.4 item 1) — the witness
// stopped after it (fixtures/the-run.ts, expectRedAt); what it says written out (§9.1 item 15). Where §8.4 judges a step by its
// exit alone, the wrong line is no red of it, and what follows is pinned instead. Beyond the three ways: a last line
// that begins as the step's word without its closing space, or holds a word judged whole and more after it (§9.1 item
// 12); the second program of 14, 19 and 25 made red as the first is; and the starter's other two words (§9.1 item 3).

afterAll(() => removeTheRepositories());

/** The whole run on a throwaway repository with `way`'s script, and what must follow. */
async function expectTheWay(way: Way, made: Made = way.made ?? {}): Promise<Outcome> {
  const repository = aThrowaway(made);
  const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: way.script }));
  const { expected } = way;
  if ("green" in expected) expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3`, pinned: expected.pinned });
  else expectRedAt(outcome, expected.red, expected.k, expected.said);
  return outcome;
}

describe("piece 13d — every step in turn made red, three ways (SPEC §8.7 A.3)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  for (const step of STEPS) {
    describe(`step ${step.nn} ${step.name}`, () => {
      for (const way of waysOf(step)) {
        it(way.how, async () => {
          await expectTheWay(way);
        });
      }
    });
  }

  describe("a last line that begins as the step's word without its closing space, or holds a whole word and more, is no verdict of it (§9.1 item 12)", () => {
    for (const { step, k, line } of nearMisses()) {
      it(`step ${step.nn} ${step.name}, its program ${k}: "${line}", exit 0 → BENCH_RED step=${step.name} said=${line}`, async () => {
        await expectTheWay({ how: line, script: at(step.nn, k, () => answering([line], 0)), expected: { red: step.nn, k, said: line } });
      });
    }
  });

  describe("the second judged program of a step made red as the first is", () => {
    for (const { step, way } of secondPrograms()) {
      it(`step ${step.nn} ${step.name}: ${way.how}`, async () => {
        await expectTheWay(way);
      });
    }
  });

  describe("the starter's other words (§9.1 item 3): a program that left something of its group running, and a group that did not die", () => {
    it("step 05's program rejected with left-running → BENCH_RED step=clean-snapshot said=left-running, the removal after it", async () => {
      await expectTheWay({ how: "left-running", script: at("05", 1, () => ({ throws: "left-running" })), expected: { red: "05", k: 1, said: "left-running" } });
    });

    it("step 26's program rejected with did-not-die → BENCH_RED step=battery said=did-not-die, the removal after it", async () => {
      await expectTheWay({ how: "did-not-die", script: at("26", 1, () => ({ throws: "did-not-die" })), expected: { red: "26", k: 1, said: "did-not-die" } });
    });

    it("step 13's program could not be started → BENCH_RED step=look-rows said=did-not-run ENOENT", async () => {
      await expectTheWay({ how: "did-not-run", script: at("13", 1, notStarting), expected: { red: "13", k: 1, said: "did-not-run ENOENT" } });
    });
  });
});
