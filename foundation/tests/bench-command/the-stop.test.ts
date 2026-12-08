import { afterAll, afterEach, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { expectGreen, runTheCommand } from "./fixtures/the-run.ts";
import { type Running, aSlowRemovalToldToStop, expectGone, expectStopped, killTheLeftRunning, stoppedWhile } from "./fixtures/the-stops.ts";
import { aThrowaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, together, type MadeWorld } from "./fixtures/the-world.ts";

// Piece 13's SPEC §8.4 "Told to stop" and §8.7 A.9, as §8.9 item 7 and §9.1 items 1, 2, 4, 5 and 7 read them, in a made
// World whose running program is a real one: told to stop (`toldToStop`, what the CLI's signal handlers call — SIGHUP
// among them) while a step's program runs, the command stops that program — and what it started — starts no later
// program, runs the removal whole (a second signal during it cuts nothing), says the lines of §8.2 and ends
// `BENCH_STOPPED signal=<…> step=<…>`, exit 130 for SIGINT, 143 for SIGTERM, 129 for SIGHUP. The stop is asked before
// every program — the opening's, step 15's and step 19's among them; told between two steps, the verdict names the step
// that would have started; told during the removal of a run whose steps were all ok, `step=removal`; a run already red
// stays red. The running program is started through the package's own starter (`startClosed`), as the command's would
// be: it is what a stop must reach. A program left running by a failed case is killed after it, by the pids it wrote.

afterEach(() => killTheLeftRunning());
afterAll(() => removeTheRepositories());

describe("piece 13d — told to stop while a program runs (SPEC §8.4, §8.7 A.9, §9.1 item 7)", () => {
  it("the package exports what this file uses: theBenchCommand, toldToStop, startClosed", () => {
    expectExported(["theBenchCommand", "toldToStop", "startClosed"]);
  });

  it("SIGTERM while step 05's program runs: that program stopped with what it started, no later step, the removal whole → BENCH_STOPPED signal=SIGTERM step=clean-snapshot, exit 143", { timeout: 20_000 }, async () => {
    const running: Running[] = [];
    const repository = aThrowaway();
    const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: stoppedWhile("05", "SIGTERM", () => made, running) });
    const outcome = await runTheCommand(made);
    expectStopped(outcome, "05", "SIGTERM", "whole");
    expect(outcome.said.at(-2)).toBe("BENCH_INSTANCE removed=INSTANCE_DOWN status=INSTANCE_ABSENT");
    await expectGone(running);
  });

  it("§9.1 item 7: SIGHUP while step 05's program runs → BENCH_STOPPED signal=SIGHUP step=clean-snapshot, exit 129; the program stopped, the removal whole", { timeout: 20_000 }, async () => {
    const running: Running[] = [];
    const repository = aThrowaway();
    const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: stoppedWhile("05", "SIGHUP", () => made, running) });
    const outcome = await runTheCommand(made);
    expectStopped(outcome, "05", "SIGHUP", "whole");
    await expectGone(running);
  });

  it("SIGINT while the battery runs (step 26): stopped → BENCH_STOPPED signal=SIGINT step=battery, exit 130; the removal after it", { timeout: 20_000 }, async () => {
    const running: Running[] = [];
    const repository = aThrowaway();
    const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: stoppedWhile("26", "SIGINT", () => made, running) });
    const outcome = await runTheCommand(made);
    expectStopped(outcome, "26", "SIGINT", "whole");
    await expectGone(running);
  });

  it("--only proof, SIGTERM while the upgrade's chain at from is applied (step 18) → BENCH_STOPPED signal=SIGTERM step=upgrade-chain-at-from, exit 143", { timeout: 20_000 }, async () => {
    const running: Running[] = [];
    const repository = aThrowaway();
    const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "proof", script: stoppedWhile("18", "SIGTERM", () => made, running) });
    const outcome = await runTheCommand(made);
    expectStopped(outcome, "18", "SIGTERM", "proof");
    await expectGone(running);
  });

  it("a second signal while the removal runs cuts nothing: the removal's down — a real one, ending by itself after 1.5 s — finishes, its status is asked; removed=INSTANCE_DOWN; BENCH_STOPPED signal=SIGTERM step=clean-snapshot, exit 143", { timeout: 20_000 }, async () => {
    const running: Running[] = [];
    const repository = aThrowaway();
    const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: together(stoppedWhile("05", "SIGTERM", () => made, running), aSlowRemovalToldToStop("SIGTERM", () => made)) });
    const outcome = await runTheCommand(made);
    expectStopped(outcome, "05", "SIGTERM", "whole");
    expect(outcome.made.calls.find((call) => call.phase === "removal" && call.words[0] === "down")?.ran).toEqual({ code: 0, stdout: "INSTANCE_DOWN\n", stderr: "" });
    expect(outcome.said.at(-2)).toBe("BENCH_INSTANCE removed=INSTANCE_DOWN status=INSTANCE_ABSENT");
    await expectGone(running);
  });

  it("a stop told to one run is that run's: a run started after a stopped one is not stopped — green", { timeout: 20_000 }, async () => {
    const running: Running[] = [];
    const first = aThrowaway();
    const made: MadeWorld = aMadeWorld({ repository: first.repo, mode: "proof", script: stoppedWhile("05", "SIGTERM", () => made, running) });
    expectStopped(await runTheCommand(made), "05", "SIGTERM", "proof");
    const second = aThrowaway();
    const outcome = await runTheCommand(aMadeWorld({ repository: second.repo, mode: "proof" }));
    expectGreen(outcome, { rev: second.head, fromSaid: `from=${second.from} files=3` });
  });
});
