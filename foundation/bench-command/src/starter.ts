// The command's starter (piece 13's SPEC §8.3, as §8.9 items 1 and 2 read it): every program with an argument array and
// no shell, from `programs` — the starter's directory, never the caller's — in a process group of its own, with PATH and
// HOME, this user's from the password database, and nothing else of the caller's but what `env` names. A program that
// is stopped — at its bound, or when the command is told to stop — has its group sent SIGTERM, and the starter waits
// for that group to end: the bench's own commands then stop in order and remove what they made. A kill outright would
// leave the make running in its own group, holding the host lock. SIGKILL follows only when the group has not ended
// after a grace of 200 s, longer than the make's own bound.
import { spawn, type ChildProcess } from "node:child_process";
import { constants, userInfo } from "node:os";
import { aProgramRuns } from "./stop.ts";

export type Called = { file: string; args: readonly string[]; timeoutMs: number; input?: string | Buffer; env?: Readonly<Record<string, string>> };

/** What a program ran to. A program that did not run, or did not end by itself within its bound, is thrown (§8.7). */
export type Ran = { code: number; stdout: string; stderr: string };

/** The throw of a program stopped at its bound (§8.9 item 2): `did-not-end`, and what it printed until then, for the run's directory. */
export class DidNotEnd extends Error {
  readonly stdout: string;
  readonly stderr: string;

  constructor(printed: { stdout: string; stderr: string }) {
    super("did-not-end");
    this.name = "DidNotEnd";
    this.stdout = printed.stdout;
    this.stderr = printed.stderr;
  }
}

/** This user's home as the password database gives it — never as a variable says it. */
const HOME = userInfo().homedir;

/** How long a stopped group is given to end by itself before SIGKILL (§8.9 item 1). */
const GRACE_MS = 200_000;

/** How often a stopped group is asked whether it has ended. */
const ASKED_EVERY_MS = 50;

/** After SIGKILL, how long the group is waited for before the call is settled all the same: nothing is waited for forever. */
const AFTER_THE_KILL_MS = 10_000;

type Ending = { code: number | null; signal: NodeJS.Signals | null };

/** The throw of a program that could not be started (§8.9 item 2): `did-not-run` and why. */
function didNotRun(failure: unknown): Error {
  const why = (failure as NodeJS.ErrnoException).code ?? (failure instanceof Error ? failure.message : String(failure));
  return new Error(`did-not-run ${why}`);
}

/** Whether any process of the group still stands: asked a signal of 0, the group answers ESRCH once none does. */
function groupStands(group: number): boolean {
  try {
    process.kill(-group, 0);
    return true;
  } catch (failure) {
    return (failure as NodeJS.ErrnoException).code === "EPERM";
  }
}

function signalled(group: number, signal: NodeJS.Signals): void {
  try {
    process.kill(-group, signal);
  } catch {
    // The group has ended already.
  }
}

/** A program's ending as a number: its exit code, or 128 and the number of the signal that ended it — SIGKILL's when it was killed and never seen to close. */
function codeOf(ending: Ending | undefined): number {
  if (ending === undefined) return 128 + constants.signals.SIGKILL;
  return ending.code ?? 128 + (ending.signal === null ? 0 : constants.signals[ending.signal]);
}

/** One program, started closed and run to its end. */
function ranClosed(programs: string, called: Called): Promise<Ran> {
  return new Promise((resolve, reject) => {
    let child: ChildProcess;
    try {
      const env = { PATH: process.env.PATH ?? "", HOME, ...called.env };
      // `detached`: the child leads a process group of its own, the group's id its own.
      child = spawn(called.file, [...called.args], { cwd: programs, env, detached: true, stdio: ["pipe", "pipe", "pipe"] });
    } catch (failure) {
      reject(didNotRun(failure));
      return;
    }
    const group = child.pid;
    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    const timers: NodeJS.Timeout[] = [];
    const forget = group === undefined ? () => undefined : aProgramRuns(() => stop("told"));
    let stopped: "at-its-bound" | "told" | undefined;
    let ending: Ending | undefined;
    let killedAt: number | undefined;
    let settled = false;

    function settle(outcome: () => void): void {
      if (settled) return;
      settled = true;
      for (const timer of timers) clearTimeout(timer);
      forget();
      outcome();
    }

    function answered(): void {
      const printed = { stdout: Buffer.concat(stdout).toString("utf8"), stderr: Buffer.concat(stderr).toString("utf8") };
      settle(() => (stopped === "at-its-bound" ? reject(new DidNotEnd(printed)) : resolve({ code: codeOf(ending), ...printed })));
    }

    function stop(why: "at-its-bound" | "told"): void {
      if (settled || stopped !== undefined || group === undefined) return;
      stopped = why;
      signalled(group, "SIGTERM");
      const kill = (): void => {
        killedAt = Date.now();
        signalled(group, "SIGKILL");
      };
      // Its ending is taken once it has let go of its output and nothing of its group stands.
      const askTheGroup = (): void => {
        const killedLongAgo = killedAt !== undefined && Date.now() - killedAt > AFTER_THE_KILL_MS;
        if ((ending !== undefined && !groupStands(group)) || killedLongAgo) answered();
      };
      timers.push(setTimeout(kill, GRACE_MS), setInterval(askTheGroup, ASKED_EVERY_MS));
    }

    child.stdout?.on("data", (chunk: Buffer) => stdout.push(chunk));
    child.stderr?.on("data", (chunk: Buffer) => stderr.push(chunk));
    // A child that ends without reading its input closes the pipe under the write: that is no failure of the call.
    child.stdin?.on("error", () => undefined);
    child.stdin?.end(called.input ?? "");
    timers.push(setTimeout(() => stop("at-its-bound"), called.timeoutMs));
    child.on("error", (failure) => {
      // Of a child that runs, an error is no ending: its close still comes.
      if (group === undefined) settle(() => reject(didNotRun(failure)));
    });
    // "close", not "exit": what the child started and still holds its output has ended too. A child that never ran
    // closes as well, after its error, which has answered for it.
    child.on("close", (code, signal) => {
      if (group === undefined) return;
      ending = { code, signal };
      if (stopped === undefined) answered();
    });
  });
}

/** §8.3's starter: what `start` is in the command's own world. */
export function startClosed(programs: string): (called: Called) => Promise<Ran> {
  return (called) => ranClosed(programs, called);
}
