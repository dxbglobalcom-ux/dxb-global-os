import { afterAll, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { toldToStop } from "./fixtures/the-package.ts";
import { STEP_LINE, expectTheRemoval, judgedOf, runTheCommand } from "./fixtures/the-run.ts";
import { bench, stepsOf, type Mode } from "./fixtures/the-steps.ts";
import { aSlowRemovalToldToStop, expectStoppedBefore, toldAfter } from "./fixtures/the-stops.ts";
import { aThrowaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, answering, at, together, type Answer, type MadeWorld } from "./fixtures/the-world.ts";

// Piece 13's SPEC §8.4 "Told to stop" and §8.7 A.9, as §8.9 item 7 and §9.1 items 1, 2, 4, 5 and 7 read them, in a made
// World whose running program is a real one: told to stop (`toldToStop`, what the CLI's signal handlers call — SIGHUP
// among them) while a step's program runs, the command stops that program — and what it started — starts no later
// program, runs the removal whole (a second signal during it cuts nothing), says the lines of §8.2 and ends
// `BENCH_STOPPED signal=<…> step=<…>`, exit 130 for SIGINT, 143 for SIGTERM, 129 for SIGHUP. The stop is asked before
// every program — the opening's, step 15's and step 19's among them; told between two steps, the verdict names the step
// that would have started; told during the removal of a run whose steps were all ok, `step=removal`; a run already red
// stays red. The running program is started through the package's own starter (`startClosed`), as the command's would
// be: it is what a stop must reach. A program left running by a failed case is killed after it, by the pids it wrote.

afterAll(() => removeTheRepositories());

describe("piece 13d — told to stop between programs and at a run's ends (SPEC §8.9 item 7, §9.1 items 1, 2, 4, 5)", () => {
  describe("§8.9 item 7: told to stop between two steps, the verdict names the step that would have started", () => {
    it("told once step 05's line is said: step 06 never starts → BENCH_STOPPED signal=SIGTERM step=clean-outside, the removal whole", async () => {
      const repository = aThrowaway();
      const made = aMadeWorld({ repository: repository.repo, mode: "whole" });
      const said = made.world.say;
      made.world.say = (line) => {
        said(line);
        if (!line.startsWith("BENCH_STEP 05 ")) return;
        made.stopped("SIGTERM");
        toldToStop()("SIGTERM");
      };
      const outcome = await runTheCommand(made);
      expectStoppedBefore(outcome, "clean-outside", "SIGTERM", { nn: "06", k: 0 });
      expect(outcome.said.slice(3, -3).map((line) => STEP_LINE.exec(line)?.[1])).toEqual(["01", "02", "03", "04", "05"]);
    });

    it("told once the last step's line is said (27): the removal would start next → BENCH_STOPPED signal=SIGINT step=removal; the removal whole, no revision asked", async () => {
      const repository = aThrowaway();
      const made = aMadeWorld({ repository: repository.repo, mode: "whole" });
      const said = made.world.say;
      made.world.say = (line) => {
        said(line);
        if (line.startsWith("BENCH_STEP 27 ")) toldToStop()("SIGINT");
      };
      const outcome = await runTheCommand(made);
      expectStoppedBefore(outcome, "removal", "SIGINT", { nn: "27", k: 1 });
      expect(outcome.made.calls.filter((call) => call.judged && call.phase === "removal").map((call) => call.words[0])).toEqual(["down", "status"]);
    });
  });

  describe("§8.9 item 7: told to stop during the removal of a run whose steps were all ok — the removal finishes, BENCH_STOPPED … step=removal: a run told to stop is never green", () => {
    for (const mode of ["whole", "proof"] as Mode[]) {
      it(`${mode === "whole" ? "the whole" : "--only proof"}: SIGTERM 300 ms into the removal's down`, { timeout: 20_000 }, async () => {
        const repository = aThrowaway();
        const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode, script: aSlowRemovalToldToStop("SIGTERM", () => made) });
        const outcome = await runTheCommand(made);
        expect(outcome.ended).toEqual({ line: "BENCH_STOPPED signal=SIGTERM step=removal", exit: 143 });
        expect(outcome.said.slice(3, -3).map((line) => STEP_LINE.exec(line)?.slice(1, 4))).toEqual(stepsOf(mode).map((step) => [step.nn, step.name, "ok"]));
        expect(outcome.made.calls.find((call) => call.phase === "removal" && call.words[0] === "down")?.ran).toEqual({ code: 0, stdout: "INSTANCE_DOWN\n", stderr: "" });
        expect(outcome.said.at(-2)).toBe(expectTheRemoval(outcome));
        expect(outcome.made.calls.filter((call) => call.phase === "revision"), "no revision asked again after a stop").toEqual([]);
      });
    }
  });

  it("§9.1 item 5: a run already red stays red when told to stop afterwards — red at 05, told during the removal → BENCH_RED step=clean-snapshot, exit 1; the removal whole", { timeout: 20_000 }, async () => {
    const repository = aThrowaway();
    const red = at("05", 1, () => answering(["SNAPSHOT_RED expected_only=1 database_only=1"], 1));
    const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: together(red, aSlowRemovalToldToStop("SIGTERM", () => made)) });
    const outcome = await runTheCommand(made);
    expect(outcome.ended).toEqual({ line: "BENCH_RED step=clean-snapshot said=SNAPSHOT_RED expected_only=1 database_only=1", exit: 1 });
    expect(outcome.said.at(-2)).toBe(expectTheRemoval(outcome));
  });

  describe("§9.1 item 4: the stop is asked before every program a step starts — the opening's, step 15's and step 19's among them", () => {
    it("told while the opening's rev-parse runs: BENCH_REV said — it answered — and nothing more started, no git status, no bench status → BENCH_STOPPED signal=SIGTERM step=typecheck; no run's directory", async () => {
      const repository = aThrowaway();
      const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: toldAfter((call) => call.kind === "git" && call.called.args.includes("rev-parse"), "SIGTERM", () => made) });
      const outcome = await runTheCommand(made);
      expect(outcome.ended).toEqual({ line: "BENCH_STOPPED signal=SIGTERM step=typecheck", exit: 143 });
      expect(outcome.said.slice(1)).toEqual([`BENCH_REV rev=${repository.head} tree=differs`, "BENCH_STOPPED signal=SIGTERM step=typecheck"]);
      expect(outcome.made.calls.map((call) => [call.kind, call.called.args.includes("--version") ? "--version" : (call.words.find((word) => word === "rev-parse" || word === "status") ?? "")])).toEqual([
        ["git", "--version"],
        ["pnpm", "--version"],
        ["git", "rev-parse"],
      ]);
    });

    it("told while the opening's git --version runs (pnpm asked beside it): BENCH_ON said, rev-parse never started → BENCH_STOPPED signal=SIGHUP step=clean-up, no BENCH_REV", async () => {
      const repository = aThrowaway();
      const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "proof", script: toldAfter((call) => call.kind === "git" && call.called.args.includes("--version"), "SIGHUP", () => made) });
      const outcome = await runTheCommand(made);
      expect(outcome.ended).toEqual({ line: "BENCH_STOPPED signal=SIGHUP step=clean-up", exit: 129 });
      expect(outcome.said.length).toBe(2);
      expect(outcome.made.calls.filter((call) => call.kind === "git").map((call) => call.called.args.at(-1))).toEqual(["--version"]);
    });

    it("told while step 15's rev-parse of from runs: neither merge-base nor chain-at started → BENCH_STOPPED signal=SIGTERM step=upgrade-from; the removal whole", async () => {
      const repository = aThrowaway();
      const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: toldAfter((call) => call.kind === "git" && call.nn === "15" && call.called.args.includes("rev-parse"), "SIGTERM", () => made) });
      const outcome = await runTheCommand(made);
      expectStoppedBefore(outcome, "upgrade-from", "SIGTERM", { nn: "15", k: 0 });
      expect(outcome.made.calls.filter((call) => call.nn === "15").map((call) => call.kind)).toEqual(["git"]);
    });

    it("told while step 19's docker ps runs: no inspect, no exec started → BENCH_STOPPED signal=SIGTERM step=upgrade-rows-given; nothing given", async () => {
      const repository = aThrowaway();
      const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "proof", script: toldAfter((call) => call.kind === "docker" && call.words[0] === "ps", "SIGTERM", () => made) });
      const outcome = await runTheCommand(made);
      expectStoppedBefore(outcome, "upgrade-rows-given", "SIGTERM", { nn: "19", k: 1 });
      expect(outcome.made.calls.filter((call) => call.kind === "docker").map((call) => call.words[0])).toEqual(["ps"]);
      expect(outcome.made.model.givings).toEqual([]);
    });
  });

  it("§9.1 item 1: told while the revision's rev-parse is asked again: the tree's state not asked → BENCH_STOPPED signal=SIGTERM step=revision, exit 143", async () => {
    const repository = aThrowaway();
    const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: toldAfter((call) => call.phase === "revision" && call.called.args.includes("rev-parse"), "SIGTERM", () => made) });
    const outcome = await runTheCommand(made);
    expect(outcome.ended).toEqual({ line: "BENCH_STOPPED signal=SIGTERM step=revision", exit: 143 });
    expect(outcome.made.calls.filter((call) => call.phase === "revision").map((call) => call.called.args.includes("rev-parse"))).toEqual([true]);
    expect(outcome.said.at(-2)).toBe(expectTheRemoval(outcome));
  });

  it("§9.1 item 2: told to stop while step 02's up answers INSTANCE_STANDS: the run owns no instance — no down started; BENCH_INSTANCE not-this-runs said=INSTANCE_STANDS; BENCH_STOPPED signal=SIGTERM step=clean-up", async () => {
    const repository = aThrowaway();
    const made: MadeWorld = aMadeWorld({
      repository: repository.repo,
      mode: "proof",
      script: at("02", 1, (): Answer => ({
        real: async () => {
          made.stopped("SIGTERM");
          toldToStop()("SIGTERM");
          return { code: 3, stdout: "INSTANCE_STANDS\n", stderr: "" };
        },
      })),
    });
    const outcome = await runTheCommand(made);
    expect(outcome.ended).toEqual({ line: "BENCH_STOPPED signal=SIGTERM step=clean-up", exit: 143 });
    expect(judgedOf(outcome)).toEqual([bench(outcome.at, "status"), bench(outcome.at, "up")]);
    expect(outcome.said.at(-2)).toBe("BENCH_INSTANCE not-this-runs said=INSTANCE_STANDS");
  });
});
