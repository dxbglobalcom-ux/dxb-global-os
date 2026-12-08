// The opening of the bench command (piece 13's SPEC §8.2, as §9.1 item 4 corrects it): what the command runs on, the
// revision it judges, and the refusals before any step — nothing is started or removed by it.
import { firstOf, headAsked, startingAt, stopped, treeAsked, verdict, type Ended, type Opened, type Run } from "./a-run.ts";
import { calledOf, gitCalled } from "./called.ts";
import { judgedAnswer, oneLine, ranToZero, type Answered } from "./judged.ts";
import type { Called } from "./starter.ts";
import { BOUND, STATUS } from "./steps.ts";
import type { Signal } from "./stop.ts";

/** pnpm by name, asked its version alone — nothing is started through it (duty 9); bounded as git is [choice]. */
const PNPM_VERSION: Called = { file: "pnpm", args: ["--version"], timeoutMs: BOUND.git };

/** HEAD's full id, in either of git's object formats. */
const A_COMMIT_ID = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;

/** A word of what a version question printed — `git version 2.53.0`'s third, pnpm's first — or `absent` when it ran to none. */
function versionOf(answered: Answered, word: number): string {
  const [first = ""] = ranToZero(answered)?.stdout.trim().split("\n") ?? [];
  return oneLine(first).split(" ")[word] || "absent";
}

/**
 * The opening (§8.2): BENCH_ON and BENCH_REV, then the refusals before any step — HEAD that cannot be read; for the
 * whole, a tree that differs from it; an instance that stands, `status` asked first — and nothing is started or removed.
 * The stop is asked before every program; the version questions start together. BENCH_REV is said whenever HEAD was
 * read, a stop right after it among the rest (§9.1 item 4).
 */
export async function theOpening(run: Run): Promise<Opened | Ended> {
  const { world, mode, told, directory } = run;
  const start = startingAt(run, "opening");
  const refused = (reason: string): Ended => verdict(run, `BENCH_REFUSED ${reason}`, 2);
  const stoppedFirst = (signal: Signal): Ended => stopped(run, signal, firstOf(mode));
  // No minimum is named (§3 decision 4): the versions it ran on are said, so that a red run elsewhere shows the difference.
  const [git, pnpm] = await Promise.all([start(gitCalled(["--version"])), start(PNPM_VERSION)]);
  directory.say(`BENCH_ON git=${versionOf(git, 2)} node=${process.version} pnpm=${versionOf(pnpm, 0)}`);
  const head = await start(headAsked(world.repository));
  const rev = ranToZero(head)?.stdout.trim() ?? "";
  if (!A_COMMIT_ID.test(rev)) return told.signal === undefined ? refused("no-repository") : stoppedFirst(told.signal);
  // Clean only as git said it: a status that did not answer — or was not asked, a stop come first — is a tree that differs.
  const state = await start(treeAsked(world.repository));
  const tree = ranToZero(state)?.stdout === "" ? "clean" : "differs";
  directory.say(`BENCH_REV rev=${rev} tree=${tree}`);
  if (told.signal !== undefined) return stoppedFirst(told.signal);
  if (mode === "whole" && tree === "differs") return refused("tree-differs");
  // No run's directory stands yet: `status` names no file of it.
  const instance = await start(calledOf(STATUS, { programs: world.programs, repository: world.repository, run: "", rev }));
  if (told.signal !== undefined) return stoppedFirst(told.signal);
  // Anything but INSTANCE_ABSENT, whole, is an instance this run did not make, which it never removes.
  if (!("ran" in instance) || !judgedAnswer(STATUS, instance.ran).ok) return refused("instance-stands");
  return { rev, tree };
}

