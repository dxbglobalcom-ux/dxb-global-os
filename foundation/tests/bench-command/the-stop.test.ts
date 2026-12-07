import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { aTemporaryDirectory, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported, startClosed, toldToStop } from "./fixtures/the-package.ts";
import { STEP_LINE, WITNESS_LINE, expectGreen, expectTheRemoval, expectTheWitnessAround, judgedOf, runTheCommand, type Outcome } from "./fixtures/the-run.ts";
import { NODE, judgedCalls, stepsOf, theStep, type Mode } from "./fixtures/the-steps.ts";
import { aThrowaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, at, atTheRemoval, together, type Answer, type Call, type MadeWorld, type Script } from "./fixtures/the-world.ts";

// Piece 13's SPEC §8.4 "Told to stop" and §8.7 A.9, in a made World whose running program is a real one: told to stop
// (`toldToStop`, what the CLI's signal handlers call) while a step's program runs, the command stops that program — and
// what it started — starts no later step, runs the removal whole (a second signal during it cuts nothing), says the
// lines of §8.2 and ends `BENCH_STOPPED signal=<…> step=<…>`, exit 130 for SIGINT and 143 for SIGTERM. The running
// program is started through the package's own starter (`startClosed`), as the command's would be: it is what a stop
// must reach. A program left running by a failed case is killed after it, by the pids it wrote.

const RUNS_ON = fileURLToPath(new URL("./fixtures/a-program-that-runs-on.ts", import.meta.url));
const SLOW_REMOVAL = fileURLToPath(new URL("./fixtures/a-slow-removal.ts", import.meta.url));

const pidFiles: string[] = [];
afterEach(() => {
  for (const file of pidFiles.splice(0)) {
    if (!existsSync(file)) continue;
    for (const pid of readFileSync(file, "utf8").trim().split(" ").slice(0, 2).map(Number)) {
      try {
        process.kill(pid, "SIGKILL");
      } catch {
        // gone already
      }
    }
  }
});
afterAll(() => removeTheRepositories());

const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (failure) {
    return (failure as NodeJS.ErrnoException).code === "EPERM";
  }
};

async function until(holds: () => boolean, withinMs: number, what: string): Promise<void> {
  const deadline = Date.now() + withinMs;
  while (!holds()) {
    if (Date.now() > deadline) throw new Error(`not within ${withinMs} ms: ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

/** The program running for real when the command is told to stop: it, the child it started, and its process group. */
type Running = { pid: number; child: number; group: number };

/**
 * Step `nn`'s first program answered by a real one that runs on, started through the package's starter; once it has
 * written its pids, the command is told to stop by `signal`.
 */
function stoppedWhile(nn: string, signal: "SIGINT" | "SIGTERM", made: () => MadeWorld, running: Running[]): Script {
  return at(nn, 1, (call: Call): Answer => ({
    real: async () => {
      const pidFile = join(aTemporaryDirectory("dxb-foundation-bench-command-pids-"), "pids");
      pidFiles.push(pidFile);
      const ran = startClosed()(made().world.programs)({ file: NODE, args: [RUNS_ON, pidFile], timeoutMs: call.called.timeoutMs });
      await until(() => existsSync(pidFile), 10_000, "the running program wrote its pids");
      const [pid = 0, child = 0, group = 0] = readFileSync(pidFile, "utf8").trim().split(" ").map(Number);
      running.push({ pid, child, group });
      made().stopped(signal);
      toldToStop()(signal);
      return ran;
    },
  }));
}

/** A stopped run: its verdict and exit code; the steps before ok, at most a line for the stopped one; the removal whole; the witness around it; nothing after the stopped program but the removal's. */
function expectStopped(outcome: Outcome, nn: string, signal: "SIGINT" | "SIGTERM", mode: Mode): void {
  const step = theStep(nn);
  expect(outcome.ended).toEqual({ line: `BENCH_STOPPED signal=${signal} step=${step.name}`, exit: signal === "SIGINT" ? 130 : 143 });
  expect(judgedOf(outcome), "no later step: the stopped program, then the removal's alone").toEqual(judgedCalls(outcome.at, mode, { nn, k: 1 }));
  const before = stepsOf(mode).filter((one) => one.nn < nn);
  const lines = outcome.said.slice(3, -3).map((line) => STEP_LINE.exec(line)?.slice(1, 4));
  expect(lines.slice(0, before.length)).toEqual(before.map((one) => [one.nn, one.name, "ok"]));
  expect(lines.slice(before.length).filter((line) => line?.[0] !== nn || line[2] === "ok"), "after the steps before it, a line of the stopped step at most, not ok").toEqual([]);
  expect(lines.length - before.length).toBeLessThanOrEqual(1);
  expect(outcome.said.at(-3)).toBe(WITNESS_LINE);
  expect(outcome.said.at(-2)).toBe(expectTheRemoval(outcome));
  expectTheWitnessAround(outcome);
  // The stopped program has ended before the removal starts: a make stopped in the middle still holds the bench's host
  // lock while it removes what it made, and a `down` started beside it is refused (bench/instance-unfinished.test.ts).
  const stopped = outcome.made.calls.find((call) => call.judged && call.nn === nn && call.k === 1);
  const removal = outcome.made.calls.find((call) => call.phase === "removal");
  expect(stopped?.ended ?? Number.POSITIVE_INFINITY, "the stopped program ended before the removal started").toBeLessThan(removal?.started ?? 0);
}

async function expectGone(running: readonly Running[]): Promise<void> {
  expect(running.length, "the program ran for real").toBe(1);
  const [{ pid, child, group } = { pid: 0, child: 0, group: 0 }] = running;
  expect(group, "the program ran in a process group of its own").toBe(pid);
  await until(() => !alive(pid) && !alive(child), 3_000, `the stopped program (${pid}) and what it started (${child}) gone`);
}

describe("piece 13d — told to stop (SPEC §8.4, §8.7 A.9)", () => {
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
    const slowDown = atTheRemoval(1, (call, model): Answer => ({
      real: async () => {
        const ran = startClosed()(made.world.programs)({ file: NODE, args: [SLOW_REMOVAL, "1500"], timeoutMs: call.called.timeoutMs });
        setTimeout(() => toldToStop()("SIGTERM"), 300);
        const ended = await ran;
        if (ended.stdout === "INSTANCE_DOWN\n") model.instance = "absent";
        return ended;
      },
    }));
    const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: together(stoppedWhile("05", "SIGTERM", () => made, running), slowDown) });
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
