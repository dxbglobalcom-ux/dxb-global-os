// The command's starter (piece 13's SPEC §8.3, as §8.9 items 1–2 and §9.1 item 3 read it): every program with an
// argument array and no shell, from `programs` — the starter's directory, never the caller's — in a process group of
// its own, with PATH and HOME, this user's from the password database, and nothing else of the caller's but what `env`
// names. A program that is stopped — at its bound, when the command is told to stop, or because it ended and left
// something of its group running — has its group sent SIGTERM, and the starter waits for that group to end: the
// bench's own commands then stop in order and remove what they made. A kill outright would leave the make running in
// its own group, holding the host lock. SIGKILL follows only when the group has not ended after a grace of 200 s,
// longer than the make's own bound; a group that still stands 10 s after it is answered `did-not-die`. What is not
// followed: a grandchild in a group of its own — that needs a control group (§9.1 item 3, "not taken").
import { spawn, type ChildProcess } from "node:child_process";
import { constants, userInfo } from "node:os";
import { aProgramRuns } from "./stop.ts";

export type Called = { file: string; args: readonly string[]; timeoutMs: number; input?: string | Buffer; env?: Readonly<Record<string, string>> };

/** What a program ran to. A program that did not run, did not end by itself within its bound, or left something of its group running, is thrown (§8.7, §9.1 item 3). */
export type Ran = { code: number; stdout: string; stderr: string };

/** Why a program that ran was not answered (§8.9 item 2, §9.1 item 3): stopped at its bound; ended, its group not; its group alive after SIGKILL. */
export type Unanswered = "did-not-end" | "left-running" | "did-not-die";

/** The throw of a program that ran and was not answered: its word, and what it printed until then, for the run's directory. */
export class NotAnswered extends Error {
  readonly stdout: string;
  readonly stderr: string;

  constructor(why: Unanswered, printed: { stdout: string; stderr: string }) {
    super(why);
    this.name = "NotAnswered";
    this.stdout = printed.stdout;
    this.stderr = printed.stderr;
  }
}

/** How long a stopped group is given to end by itself before SIGKILL (§8.9 item 1). */
const GRACE_MS = 200_000;

/** How often a stopped group is asked whether it has ended. */
const ASKED_EVERY_MS = 50;

/** After SIGKILL, how long the group is waited for before the call is settled all the same: nothing is waited for forever. */
const AFTER_THE_KILL_MS = 10_000;

/** Why a program is being stopped: at its bound, told by the command, or because it ended and left its group standing. */
type Stopping = "at-its-bound" | "told" | "left-running";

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

/** What a program that was stopped is answered: its word — `did-not-die` above all — or, told to stop, what it ran to. */
function unansweredBy(stopping: Stopping, groupOutlivedTheKill: boolean): Unanswered | undefined {
  if (groupOutlivedTheKill) return "did-not-die";
  if (stopping === "at-its-bound") return "did-not-end";
  return stopping === "left-running" ? "left-running" : undefined;
}

/** One program, started closed and run to its end — its whole group's. */
function ranClosed(programs: string, home: string, called: Called): Promise<Ran> {
  return new Promise((resolve, reject) => {
    let child: ChildProcess;
    try {
      const env = { PATH: process.env.PATH ?? "", HOME: home, ...called.env };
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
    let stopping: Stopping | undefined;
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

    /** The call's answer: what the program ran to, or why it was not answered. */
    function answered(): void {
      const printed = { stdout: Buffer.concat(stdout).toString("utf8"), stderr: Buffer.concat(stderr).toString("utf8") };
      const why = stopping === undefined || group === undefined ? undefined : unansweredBy(stopping, killedAt !== undefined && groupStands(group));
      settle(() => (why === undefined ? resolve({ code: codeOf(ending), ...printed }) : reject(new NotAnswered(why, printed))));
    }

    function stop(why: Stopping): void {
      if (settled || stopping !== undefined || group === undefined) return;
      stopping = why;
      signalled(group, "SIGTERM");
      const kill = (): void => {
        killedAt = Date.now();
        signalled(group, "SIGKILL");
      };
      // Its ending is taken once it has let go of its output and nothing of its group stands — or, 10 s after the kill, as it is.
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
    // closes as well, after its error, which has answered for it. Ended by itself, its group is asked: anything of it
    // still standing was left running, and is stopped as at a bound (§9.1 item 3).
    child.on("close", (code, signal) => {
      if (group === undefined) return;
      ending = { code, signal };
      if (stopping !== undefined) return;
      if (groupStands(group)) stop("left-running");
      else answered();
    });
  });
}

/** §8.3's starter: what `start` is in the command's own world. HOME is this user's, read from the password database once, when the starter is made. */
export function startClosed(programs: string): (called: Called) => Promise<Ran> {
  const home = userInfo().homedir;
  return (called) => ranClosed(programs, home, called);
}
