import { afterAll, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { expectGreen, expectRedAt, judgedOf, runTheCommand } from "./fixtures/the-run.ts";
import { STEPS, judgedCalls } from "./fixtures/the-steps.ts";
import { aThrowaway } from "./fixtures/the-throwaway.ts";
import { nearMisses, secondPrograms, waysOf, type Way } from "./fixtures/the-ways.ts";
import { aMadeWorld, answering, at } from "./fixtures/the-world.ts";

// Piece 13's SPEC §8.7 A.2, in a made World: `--only proof` runs steps 02–25 alone — no typecheck, no battery, no locks
// — and says BENCH_PROOF_GREEN; BENCH_GREEN is said by the whole alone. Every proof run of every case is seen to say no
// BENCH_GREEN (fixtures/the-run.ts); here every script of A.3 for steps 02–25 is run as the proof too: each is red at
// the same step as in the whole, and none brings BENCH_GREEN out of it.

afterAll(() => removeTheRepositories());

async function expectTheProofOf(way: Way): Promise<void> {
  const repository = aThrowaway(way.made ?? {});
  const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof", script: way.script }));
  const { expected } = way;
  if ("green" in expected) throw new Error("no way of steps 02–25 leaves the run green");
  expectRedAt(outcome, expected.red, expected.k, typeof expected.said === "function" ? expected.said(outcome) : expected.said);
  expect(outcome.ended.line.startsWith("BENCH_GREEN"), "BENCH_GREEN out of --only proof").toBe(false);
}

describe("piece 13d — --only proof (SPEC §8.7 A.2)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  it("A.2 the proof: status first, then the programs of steps 02–25 alone, in order, then the removal; BENCH_PROOF_GREEN rev=<HEAD> tree=clean steps=24, exit 0 — no typecheck, battery or locks started", async () => {
    const repository = aThrowaway();
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof" }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
    expect(judgedOf(outcome)).toEqual(judgedCalls(outcome.at, "proof"));
    expect(outcome.made.calls.filter((call) => call.kind === "tsc" || call.kind === "vitest" || call.kind === "lock")).toEqual([]);
  });

  describe("every script of A.3 for steps 02–25, run as the proof: red at the same step, never BENCH_GREEN", () => {
    for (const step of STEPS.filter((one) => one.nn >= "02" && one.nn <= "25")) {
      for (const way of waysOf(step)) {
        it(`step ${step.nn} ${step.name}: ${way.how}`, async () => {
          await expectTheProofOf(way);
        });
      }
    }
    for (const { step, line } of nearMisses().filter(({ step }) => step.nn >= "02" && step.nn <= "25")) {
      it(`step ${step.nn} ${step.name}: "${line}", exit 0 → BENCH_RED step=${step.name}`, async () => {
        await expectTheProofOf({ how: line, script: at(step.nn, 1, () => answering([line], 0)), expected: { red: step.nn, k: 1, said: line } });
      });
    }
    for (const { step, way } of secondPrograms()) {
      it(`step ${step.nn} ${step.name}: ${way.how}`, async () => {
        await expectTheProofOf(way);
      });
    }
  });
});
