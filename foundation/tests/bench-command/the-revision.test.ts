import { afterAll, describe, expect, it } from "vitest";
import { git, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { STEP_LINE, expectGreen, expectTheRemoval, judgedOf, runTheCommand, type Outcome } from "./fixtures/the-run.ts";
import { judgedCalls, stepsOf, type Mode } from "./fixtures/the-steps.ts";
import { aThrowaway, put } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, answering, notEnding, type Script } from "./fixtures/the-world.ts";

// Piece 13's SPEC §9.1 item 1, in a made World: one revision. Step 27 judges the opening's full id, never the word HEAD
// (the-whole.test.ts writes its arguments out). After the removal, when every step was ok, the opening's questions are
// asked again through `start` at git's bound — `rev-parse` of HEAD, and in the whole the tree's state: HEAD moved is
// `BENCH_RED step=revision said=head-moved` in both modes; in the whole, a tree that now differs is `BENCH_RED
// step=revision said=tree-differs`. A HEAD that git no longer answers is red by what git said. Left, as the contract
// says it: a change made and undone inside the run is not seen.

afterAll(() => removeTheRepositories());

/** A run whose steps were all ok and whose removal was proved, then red at the revision asked again. */
function expectRedAtTheRevision(outcome: Outcome, said: string): void {
  const { mode } = outcome.made;
  expect(outcome.ended).toEqual({ line: `BENCH_RED step=revision said=${said}`, exit: 1 });
  expect(outcome.said.slice(3, -3).map((line) => STEP_LINE.exec(line)?.slice(1, 4))).toEqual(stepsOf(mode).map((step) => [step.nn, step.name, "ok"]));
  expect(judgedOf(outcome)).toEqual(judgedCalls(outcome.at, mode));
  expect(outcome.said.at(-2)).toBe(expectTheRemoval(outcome));
}

/** At the judged program of step `nn`, before the model answers it: `act` done in the judged repository. */
const meanwhile =
  (nn: string, act: () => void): Script =>
  (call) => {
    if (call.judged && call.nn === nn && call.k === 1) act();
    return undefined;
  };

describe("piece 13d — one revision (SPEC §9.1 item 1)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  for (const mode of ["whole", "proof"] as Mode[]) {
    it(`${mode === "whole" ? "the whole" : "--only proof"}: green — HEAD asked again after the removal, as the opening asked it${mode === "whole" ? ", and the tree's state" : " (the proof judges no tree at its end)"}`, async () => {
      const repository = aThrowaway();
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode }));
      expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
    });

    it(`${mode === "whole" ? "the whole" : "--only proof"}: another commit made on the judged branch while step 21 runs — HEAD moved → BENCH_RED step=revision said=head-moved, exit 1`, async () => {
      const repository = aThrowaway();
      const moved = meanwhile("21", () => git(repository.repo, "commit", "-q", "--allow-empty", "-m", "a commit made beside the run"));
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode, script: moved }));
      expect(outcome.said[1]).toBe(`BENCH_REV rev=${repository.head} tree=clean`);
      expectRedAtTheRevision(outcome, "head-moved");
    });
  }

  it("the whole: an untracked file appearing under foundation/ while the battery runs — the tree now differs → BENCH_RED step=revision said=tree-differs, exit 1", async () => {
    const repository = aThrowaway();
    const appeared = meanwhile("26", () => put(repository.repo, "foundation/tests/written-during-the-run.ts", "export {};\n"));
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: appeared }));
    expectRedAtTheRevision(outcome, "tree-differs");
  });

  it("the whole: a tracked file of db/ changed while the locks run → BENCH_RED step=revision said=tree-differs", async () => {
    const repository = aThrowaway();
    const changed = meanwhile("27", () => put(repository.repo, "db/schema/0002-second.sql", "create table os.second (id bigint);\n"));
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: changed }));
    expectRedAtTheRevision(outcome, "tree-differs");
  });

  it("--only proof: the tree changed during the run is not judged at its end — green, tree= as the opening read it", async () => {
    const repository = aThrowaway();
    const appeared = meanwhile("21", () => put(repository.repo, "foundation/tests/written-during-the-run.ts", "export {};\n"));
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof", script: appeared }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
  });

  it("the whole: both HEAD moved and the tree changed — head-moved is said, the first question asked", async () => {
    const repository = aThrowaway();
    const both = meanwhile("26", () => {
      git(repository.repo, "commit", "-q", "--allow-empty", "-m", "a commit made beside the run");
      put(repository.repo, "foundation/tests/written-during-the-run.ts", "export {};\n");
    });
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: both }));
    expectRedAtTheRevision(outcome, "head-moved");
    expect(outcome.made.calls.filter((call) => call.phase === "revision").length, "the tree's state not asked after HEAD moved").toBe(1);
  });

  it("HEAD that git no longer answers at the end (rev-parse exit 128, nothing on stdout) → BENCH_RED step=revision said=exit=128", async () => {
    const repository = aThrowaway();
    const unread: Script = (call) => (call.phase === "revision" && call.called.args.includes("rev-parse") ? answering([], 128, "fatal: not a git repository\n") : undefined);
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: unread }));
    expectRedAtTheRevision(outcome, "exit=128");
  });

  it("the revision's rev-parse not ending → BENCH_RED step=revision said=did-not-end", async () => {
    const repository = aThrowaway();
    const stuck: Script = (call) => (call.phase === "revision" && call.called.args.includes("rev-parse") ? notEnding() : undefined);
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof", script: stuck }));
    expectRedAtTheRevision(outcome, "did-not-end");
  });

  it("the revision's status not answering (exit 128) in the whole: a status that did not answer is a tree that differs → BENCH_RED step=revision said=tree-differs", async () => {
    const repository = aThrowaway();
    const unread: Script = (call) => (call.phase === "revision" && call.called.args.includes("status") ? answering([], 128) : undefined);
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: unread }));
    expectRedAtTheRevision(outcome, "tree-differs");
  });
});
