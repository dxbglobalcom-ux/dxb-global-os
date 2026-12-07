import { afterAll, describe, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { expectGreen, expectRedAt, runTheCommand, type Outcome } from "./fixtures/the-run.ts";
import { STEPS } from "./fixtures/the-steps.ts";
import { aThrowaway, type Made } from "./fixtures/the-throwaway.ts";
import { nearMisses, secondPrograms, waysOf, type Way } from "./fixtures/the-ways.ts";
import { aMadeWorld, answering, at } from "./fixtures/the-world.ts";

// Piece 13's SPEC §8.7 A.3, generated over §8.4's table (fixtures/the-steps.ts, fixtures/the-ways.ts): every step in
// turn made red, three ways — the right exit with a wrong last line, the right last line with a wrong exit, a program
// that did not end — each case: BENCH_RED step=<that step>, exit 1, no step started after it (the judged programs are
// those up to the red one and then the removal's alone), the removal started after it and proved, the witness stopped
// after it (fixtures/the-run.ts, expectRedAt). Where §8.4 judges a step by its exit alone, the wrong line is no red of
// it, and what follows is pinned instead. Beyond the three ways: a last line that begins as the step's word without its
// closing space, and the second program of 14, 19 and 25 made red as the first is.

afterAll(() => removeTheRepositories());

/** The whole run on a throwaway repository with `way`'s script, and what must follow. */
async function expectTheWay(way: Way, made: Made = way.made ?? {}): Promise<Outcome> {
  const repository = aThrowaway(made);
  const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: way.script }));
  const { expected } = way;
  if ("green" in expected) expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
  else expectRedAt(outcome, expected.red, expected.k, typeof expected.said === "function" ? expected.said(outcome) : expected.said);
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

  describe("a last line that begins as the step's word without its closing space is no verdict of it", () => {
    for (const { step, line } of nearMisses()) {
      it(`step ${step.nn} ${step.name}: "${line}", exit 0 → BENCH_RED step=${step.name} said=${line}`, async () => {
        await expectTheWay({ how: line, script: at(step.nn, 1, () => answering([line], 0)), expected: { red: step.nn, k: 1, said: line } });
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
});
