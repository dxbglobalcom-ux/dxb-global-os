import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { aTemporaryDirectory } from "../../upgrade/fixtures/a-repository.ts";
import { dockerAnswer } from "./the-docker.ts";
import { startClosed, toldToStop, type Signal } from "./the-package.ts";
import { STEP_LINE, WITNESS_LINE, expectTheRemoval, expectTheWitnessAround, judgedOf, type Outcome } from "./the-run.ts";
import { NODE, judgedCalls, stepsOf, theStep, type Mode } from "./the-steps.ts";
import { at, atTheRemoval, runReally, type Answer, type Call, type MadeWorld, type Script } from "./the-world.ts";

// The stops of piece 13's SPEC §8.4 and §8.9 item 7 / §9.1, shared by the-stop.test.ts and the-stop-between.test.ts:
// a real program that runs on, started through the package's own starter (`startClosed`), as the command's would be —
// it is what a stop must reach — and the checks of a stopped run.

const RUNS_ON = fileURLToPath(new URL("./a-program-that-runs-on.ts", import.meta.url));
const SLOW_REMOVAL = fileURLToPath(new URL("./a-slow-removal.ts", import.meta.url));
export const EXIT: Readonly<Record<Signal, number>> = { SIGINT: 130, SIGTERM: 143, SIGHUP: 129 };

const pidFiles: string[] = [];
/** Kills what a failed case left running, by the pids it wrote: each test file that runs a program calls it after each case. */
export function killTheLeftRunning(): void {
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
}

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
export type Running = { pid: number; child: number; group: number };

/**
 * Step `nn`'s first program answered by a real one that runs on, started through the package's starter; once it has
 * written its pids, the command is told to stop by `signal`.
 */
export function stoppedWhile(nn: string, signal: Signal, made: () => MadeWorld, running: Running[]): Script {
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

/** An auxiliary program — git really run, docker as the model answers it — after which the command is told to stop. */
export function toldAfter(which: (call: Call) => boolean, signal: Signal, made: () => MadeWorld): Script {
  return (call, model) => {
    if (!which(call)) return undefined;
    return {
      real: async () => {
        const ran = call.kind === "git" ? await runReally("git", call.called.args, { cwd: made().world.programs, env: call.called.env, timeoutMs: call.called.timeoutMs }) : { ...dockerAnswer(call.words, call.called.input, model) };
        made().stopped(signal);
        toldToStop()(signal);
        return ran;
      },
    };
  };
}

/** The removal's down, a real one that ends by itself after 1.5 s, told to stop 300 ms into it. */
export const aSlowRemovalToldToStop = (signal: Signal, made: () => MadeWorld): Script =>
  atTheRemoval(1, (call, model): Answer => ({
    real: async () => {
      const ran = startClosed()(made().world.programs)({ file: NODE, args: [SLOW_REMOVAL, "1500"], timeoutMs: call.called.timeoutMs });
      setTimeout(() => toldToStop()(signal), 300);
      const ended = await ran;
      if (ended.stdout === "INSTANCE_DOWN\n") model.instance = "absent";
      return ended;
    },
  }));

/** A stopped run: its verdict and exit code; the steps before ok, at most a line for the stopped one; the removal whole; the witness around it; nothing after the stopped program but the removal's. */
export function expectStopped(outcome: Outcome, nn: string, signal: Signal, mode: Mode): void {
  const step = theStep(nn);
  expect(outcome.ended).toEqual({ line: `BENCH_STOPPED signal=${signal} step=${step.name}`, exit: EXIT[signal] });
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
  expect(outcome.made.calls.filter((call) => call.phase === "revision"), "no revision asked again after a stop").toEqual([]);
}

/** Told between two programs: the verdict names `step`, the judged programs are those through `through` and the removal's, the steps before `step` ok. */
export function expectStoppedBefore(outcome: Outcome, step: string, signal: Signal, through: { nn: string; k: number }): void {
  const { mode } = outcome.made;
  expect(outcome.ended).toEqual({ line: `BENCH_STOPPED signal=${signal} step=${step}`, exit: EXIT[signal] });
  expect(judgedOf(outcome)).toEqual(judgedCalls(outcome.at, mode, through));
  expect(outcome.said.at(-2)).toBe(expectTheRemoval(outcome));
  expectTheWitnessAround(outcome);
  expect(outcome.made.calls.filter((call) => call.phase === "revision"), "no revision asked again after a stop").toEqual([]);
}

export async function expectGone(running: readonly Running[]): Promise<void> {
  expect(running.length, "the program ran for real").toBe(1);
  const [{ pid, child, group } = { pid: 0, child: 0, group: 0 }] = running;
  expect(group, "the program ran in a process group of its own").toBe(pid);
  await until(() => !alive(pid) && !alive(child), 3_000, `the stopped program (${pid}) and what it started (${child}) gone`);
}
