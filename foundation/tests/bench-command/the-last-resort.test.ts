import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { STEP_LINE, expectRedAt, expectTheRemoval, judgedOf, runTheCommand } from "./fixtures/the-run.ts";
import { bench, judgedCalls, stepsOf } from "./fixtures/the-steps.ts";
import { aThrowaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, at, type MadeWorld } from "./fixtures/the-world.ts";

// Piece 13's SPEC §9.1 item 5, in a made World: the last resort. From the moment a run's directory stands, one boundary
// holds the run: a throw nobody expected does not skip the removal (when the run may own an instance), the lines of
// §8.2 are said as far as they are known, and the verdict is `BENCH_RED step=<the step that ran, or command> said=threw
// <the error's first line, one line, at most 200 characters>`, exit 1. The CLI's own rejection is the-words.test.ts's.

afterAll(() => removeTheRepositories());

/** The made world's `say`, throwing `failure` when it is given the line that begins with `begins` — the run red there, its removal next — and saying every other. */
function sayThrowingAt(made: MadeWorld, begins: string, failure: Error): void {
  const said = made.world.say;
  made.world.say = (line) => {
    if (line.startsWith(begins)) {
      made.turnsToItsRemoval();
      throw failure;
    }
    said(line);
  };
}

describe("piece 13d — the last resort (SPEC §9.1 item 5)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  it("the witness's stop throws after an all-green whole: the removal ran before it; BENCH_WITNESS is not known and not said; BENCH_INSTANCE said; BENCH_RED step=command said=threw Error: the witness could not stop, exit 1", async () => {
    const repository = aThrowaway();
    const made = aMadeWorld({ repository: repository.repo, mode: "whole" });
    made.world.witness = () => ({
      stop: async () => {
        throw new Error("the witness could not stop\nand a second line");
      },
    });
    const outcome = await runTheCommand(made);
    expect(outcome.ended).toEqual({ line: "BENCH_RED step=command said=threw Error: the witness could not stop", exit: 1 });
    expect(judgedOf(outcome)).toEqual(judgedCalls(outcome.at, "whole"));
    expect(outcome.said.filter((line) => line.startsWith("BENCH_WITNESS")), "no witness line: its summary is not known").toEqual([]);
    expect(outcome.said.at(-2)).toBe(expectTheRemoval(outcome));
    expect(outcome.said.slice(3, -2).map((line) => STEP_LINE.exec(line)?.slice(1, 4))).toEqual(stepsOf("whole").map((step) => [step.nn, step.name, "ok"]));
  });

  it("the witness cannot be started: no step starts, nothing is removed — no down — no BENCH_WITNESS and no BENCH_INSTANCE; BENCH_RED step=command said=threw Error: no witness today, exit 1", async () => {
    const repository = aThrowaway();
    const made = aMadeWorld({ repository: repository.repo, mode: "proof" });
    made.world.witness = () => {
      throw new Error("no witness today");
    };
    const outcome = await runTheCommand(made);
    expect(outcome.ended).toEqual({ line: "BENCH_RED step=command said=threw Error: no witness today", exit: 1 });
    expect(judgedOf(outcome), "status asked first, and nothing after it").toEqual([bench(outcome.at, "status")]);
    expect(outcome.said.map((line) => line.split(" ")[0])).toEqual(["BENCH_ON", "BENCH_REV", "BENCH_RUN", "BENCH_RED"]);
  });

  it("a step's own act throws — the text step 03 keeps cannot be written, a directory stands in its place — BENCH_RED step=clean-inventory said=threw Error: EEXIST: file already exists, open '<run>/clean.fresh.inventory.txt'; the removal after it", async () => {
    const repository = aThrowaway();
    const made: MadeWorld = aMadeWorld({
      repository: repository.repo,
      mode: "whole",
      script: at("03", 1, () => {
        mkdirSync(join(made.at().run, "clean.fresh.inventory.txt"));
        return { stdout: "inventory-format 1\nread pg_class 0\n", code: 0 };
      }),
    });
    const outcome = await runTheCommand(made);
    expectRedAt(outcome, "03", 1, `threw Error: EEXIST: file already exists, open '${join(outcome.at.run, "clean.fresh.inventory.txt")}'`);
  });

  it("the line of a step cannot be said — the world's say throws on it — BENCH_RED step=clean-snapshot said=threw Error: <the first line, at most 200 characters>; the removal after it; the verdict said", async () => {
    const repository = aThrowaway();
    const made = aMadeWorld({ repository: repository.repo, mode: "whole" });
    sayThrowingAt(made, "BENCH_STEP 05 ", new Error(`${"x".repeat(300)}\nits second line`));
    const outcome = await runTheCommand(made);
    expect(outcome.ended).toEqual({ line: `BENCH_RED step=clean-snapshot said=threw Error: ${"x".repeat(193)}`, exit: 1 });
    expect(judgedOf(outcome)).toEqual(judgedCalls(outcome.at, "whole", { nn: "05", k: 1 }));
    expect(outcome.said.at(-2)).toBe(expectTheRemoval(outcome));
    expect(outcome.made.calls.filter((call) => call.phase === "revision"), "no revision asked again after a throw").toEqual([]);
  });

  it("a throw's line holds no control character: the first line ends at a carriage return as at a newline, and a tab in it is said as a space", async () => {
    const repository = aThrowaway();
    const made = aMadeWorld({ repository: repository.repo, mode: "proof" });
    sayThrowingAt(made, "BENCH_STEP 07 ", new Error("a tab\there\rand after a return"));
    const outcome = await runTheCommand(made);
    expect(outcome.ended).toEqual({ line: "BENCH_RED step=clean-separation said=threw Error: a tab here", exit: 1 });
  });
});
