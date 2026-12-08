// The bench command (piece 13's SPEC §8): the foundation rebuilt from nothing and proved — the verdict the stage is
// closed on. The opening says what the command runs on and which revision it judges, and refuses, before any step,
// what it must not run; §8.4's table then runs in order, the first step that fails ending the run; and on every path
// that started a step the instance is removed and its removal proved (§3 decision 6: the command owns the instance's
// life — it never removes one it did not make, and leaves none it made). Its lines are §8.2's, said through the world,
// the verdict last on every path. Told to stop, the running program is stopped and waited for (`starter.ts`), no step
// starts after it, and the removal runs whole.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { AUDITOR } from "@dxb-foundation/bench";
import { calledOf, committedText, gitCalled, type Places } from "./called.ts";
import { beginsWith, judgedAnswer, oneLine, ranToZero, saidOfAThrow, whatItSaid, type Answered, type Judged } from "./judged.ts";
import { theLook } from "./look.ts";
import { seenGiven, theRowsGiven } from "./rows-given.ts";
import { aRunDirectory, type RunDirectory, type Start } from "./run-directory.ts";
import type { Called } from "./starter.ts";
import { BOUND, DOWN, REMOVED, STATUS, stepsOf, type Act, type Mode, type Own, type Step } from "./steps.ts";
import { aRunBegins, type Signal, type Told } from "./stop.ts";
import { theChainAtFrom } from "./upgrade-from.ts";
import type { World } from "./world.ts";

export type Ended = { line: string; exit: number };

/** The paths whose state the whole judges (§8.2): the battery runs the working tree and the locks judge HEAD — a green of two different things would be a green of nothing. */
const JUDGED_PATHS = ["foundation", "db", "package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml"];

/** pnpm by name, asked its version alone — nothing is started through it (duty 9); bounded as git is [choice]. */
const PNPM_VERSION: Called = { file: "pnpm", args: ["--version"], timeoutMs: BOUND.git };

/** HEAD's full id, in either of git's object formats. */
const A_COMMIT_ID = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;

/** Told to stop, the command ends as a process the signal ended would: 128 and the signal's number. */
const EXIT_WHEN_STOPPED: Readonly<Record<Signal, number>> = { SIGINT: 130, SIGTERM: 143 };

/** A run as its parts see it: its world, its mode, what a stop has told it, its directory and lines, and when it began. */
type Run = { world: World; mode: Mode; told: Told; directory: RunDirectory; began: number };

/** What the opening found: the revision judged, and whether the tree differs from it. */
type Opened = { rev: string; tree: "clean" | "differs" };

/** How the steps ended: how many were ok, and the first red one, or the step the command was told to stop at. */
type Stepped = { steps: number; red?: { step: string; said: string }; stoppedAt?: string };

/** The removal (§8.4): proved, with what `down` answered; or not, with what said so. */
type Removal = { proved: true; removed: string } | { proved: false; said: string };

/** What the acts of a run share: where it stands, the revision judged, its directory, and whether step 19 gave rows. */
type Shared = { places: Places; rev: string; directory: RunDirectory; given: boolean };

const secondsSince = (began: number): number => (performance.now() - began) / 1_000;

/** The first step of a mode: the one that would have started when a stop comes before any (§8.9 item 7). */
const firstOf = (mode: Mode): string => stepsOf(mode)[0]?.name ?? "";

/** The verdict: said last, and answered with its exit code. */
const verdict = (run: Run, line: string, exit: number): Ended => ({ line: run.directory.say(line), exit });

/** Told to stop: the step it was told at, or the one that would have started — the removal's after the last (§8.9 item 7). */
const stopped = (run: Run, signal: Signal, step: string): Ended => verdict(run, `BENCH_STOPPED signal=${signal} step=${step}`, EXIT_WHEN_STOPPED[signal]);

/** A word of what a version question printed — `git version 2.53.0`'s third, pnpm's first — or `absent` when it ran to none. */
function versionOf(answered: Answered, word: number): string {
  const [first = ""] = ranToZero(answered)?.stdout.trim().split("\n") ?? [];
  return oneLine(first).split(" ")[word] || "absent";
}

/**
 * The opening (§8.2): BENCH_ON and BENCH_REV, then the refusals before any step — HEAD that cannot be read; for the
 * whole, a tree that differs from it; an instance that stands, `status` asked first — and nothing is started or removed.
 */
async function theOpening(run: Run): Promise<Opened | Ended> {
  const { world, mode, told, directory } = run;
  const start = directory.starting("opening");
  const refused = (reason: string): Ended => verdict(run, `BENCH_REFUSED ${reason}`, 2);
  // No minimum is named (§3 decision 4): the versions it ran on are said, so that a red run elsewhere shows the difference.
  const git = versionOf(await start(gitCalled(["--version"])), 2);
  const pnpm = versionOf(await start(PNPM_VERSION), 0);
  directory.say(`BENCH_ON git=${git} node=${process.version} pnpm=${pnpm}`);
  if (told.signal !== undefined) return stopped(run, told.signal, firstOf(mode));
  const head = await start(gitCalled(["rev-parse", "-q", "--verify", "HEAD^{commit}"], world.repository));
  if (told.signal !== undefined) return stopped(run, told.signal, firstOf(mode));
  const rev = ranToZero(head)?.stdout.trim() ?? "";
  if (!A_COMMIT_ID.test(rev)) return refused("no-repository");
  const state = await start(gitCalled(["status", "--porcelain", "--untracked-files=all", "--", ...JUDGED_PATHS], world.repository));
  // Clean only as git said it: a status that did not answer is a tree that differs.
  const tree = ranToZero(state)?.stdout === "" ? "clean" : "differs";
  directory.say(`BENCH_REV rev=${rev} tree=${tree}`);
  if (told.signal !== undefined) return stopped(run, told.signal, firstOf(mode));
  if (mode === "whole" && tree === "differs") return refused("tree-differs");
  // No run's directory stands yet: `status` names no file of it.
  const instance = await start(calledOf(STATUS, { programs: world.programs, repository: world.repository, run: "" }));
  if (told.signal !== undefined) return stopped(run, told.signal, firstOf(mode));
  // Anything but INSTANCE_ABSENT is an instance this run did not make, which it never removes.
  if (!("ran" in instance) || !judgedAnswer(STATUS, instance.ran).ok) return refused("instance-stands");
  return { rev, tree };
}

/** Step 12's last look: the three texts kept against the judged repository's committed texts (§8.5); every line that breaks it kept, and red. */
function theLastLook(looks: Extract<Own, { own: "look" }>["looks"], shared: Shared): Judged {
  const { directory, places } = shared;
  const committed = (which: "snapshot" | "outside" | "separation"): string => readFileSync(committedText(places.repository, which), "utf8");
  const unexplained = theLook(
    { snapshot: committed("snapshot"), outside: committed("outside"), separation: committed("separation") },
    { snapshot: directory.kept(looks.snapshot), outside: directory.kept(looks.outside), separation: directory.kept(looks.separation) },
    AUDITOR,
  );
  if (unexplained.length === 0) return { ok: true, said: "explained" };
  directory.keep("look.unexplained.txt", unexplained.map((line) => `${line}\n`).join(""));
  return { ok: false, said: `unexplained=${unexplained.length}` };
}

/** One act of the table: a judged program started, its text kept, its answer judged; or one of the command's own acts. */
async function theAct(act: Act, start: Start, shared: Shared): Promise<Judged> {
  if (!("own" in act)) {
    const answered = await start(calledOf(act, shared.places));
    if ("thrown" in answered) return { ok: false, said: answered.thrown };
    // Kept whatever it says: a text that turns a step red is evidence of the run.
    if (act.keep !== undefined) shared.directory.keep(act.keep, answered.ran.stdout);
    return judgedAnswer(act, answered.ran);
  }
  if (act.own === "from") return theChainAtFrom({ repository: shared.places.repository, rev: shared.rev, into: join(shared.places.run, act.into) }, start);
  if (act.own === "giving") {
    const giving = await theRowsGiven(shared.places.repository, start);
    shared.given = giving.given;
    return giving;
  }
  if (act.own === "seen-given") return seenGiven(shared.given, shared.directory.kept(act.before), shared.directory.kept(act.after));
  return theLastLook(act.looks, shared);
}

/**
 * One step: its acts in order, the first that fails ending it (§8.9 item 6), its said the last act's; undefined when
 * the command was told to stop meanwhile — a step told to stop is not judged, whatever its program answered.
 */
async function theStep(run: Run, step: Step, shared: Shared): Promise<Judged | undefined> {
  const start = run.directory.starting(`${step.nn}-${step.name}`);
  let judged: Judged = { ok: false, said: "no-act" };
  try {
    for (const act of step.acts) {
      if (run.told.signal !== undefined) return undefined;
      judged = await theAct(act, start, shared);
      if (run.told.signal !== undefined) return undefined;
      if (!judged.ok) return judged;
    }
    return judged;
  } catch (failure) {
    return run.told.signal === undefined ? { ok: false, said: saidOfAThrow(failure) } : undefined;
  }
}

/** §8.4's steps of the run's mode in order, each said when it ends, until the first red one or a stop. It never throws: every path goes on to the removal. */
async function theSteps(run: Run, shared: Shared): Promise<Stepped> {
  let steps = 0;
  for (const step of stepsOf(run.mode)) {
    if (run.told.signal !== undefined) return { steps, stoppedAt: step.name };
    try {
      const began = performance.now();
      const judged = await theStep(run, step, shared);
      if (judged === undefined) return { steps, stoppedAt: step.name };
      run.directory.say(`BENCH_STEP ${step.nn} ${step.name} ${judged.ok ? "ok" : "red"} seconds=${secondsSince(began).toFixed(1)} said=${judged.said}`);
      if (!judged.ok) return { steps, red: { step: step.name, said: judged.said } };
    } catch (failure) {
      return { steps, red: { step: step.name, said: saidOfAThrow(failure) } };
    }
    steps += 1;
  }
  return { steps };
}

/**
 * The removal (§8.4): `down`, answering INSTANCE_DOWN or INSTANCE_ABSENT with exit 0, then `status`, INSTANCE_ABSENT —
 * after the last step, the first red one, a program that could not be started, a stop. After the battery and the
 * locks this is the asking again: whatever they left standing is this run's. A removal is never cut short: told to
 * stop while it runs, the command finishes it.
 */
async function theRemoval(run: Run, places: Places): Promise<Removal> {
  run.told.removing = true;
  const start = run.directory.starting("removal");
  const down = await start(calledOf(DOWN, places));
  const status = await start(calledOf(STATUS, places));
  const ranDown = ranToZero(down);
  const removed = ranDown === undefined ? undefined : REMOVED.find((word) => beginsWith(ranDown, word));
  if (removed === undefined) return { proved: false, said: whatItSaid(down) };
  if (!("ran" in status) || !judgedAnswer(STATUS, status.ran).ok) return { proved: false, said: whatItSaid(status) };
  return { proved: true, removed };
}

/** The verdict of a run that started its steps (§8.2's table): the first red step; else a stop — a run told to stop is never green; else a removal not proved; else green. */
function theVerdict(run: Run, opened: Opened, stepped: Stepped, removal: Removal): Ended {
  const { told } = run;
  if (stepped.red !== undefined) return verdict(run, `BENCH_RED step=${stepped.red.step} said=${stepped.red.said}`, 1);
  if (told.signal !== undefined) return stopped(run, told.signal, stepped.stoppedAt ?? "removal");
  if (!removal.proved) return verdict(run, `BENCH_RED step=removal said=${removal.said}`, 1);
  const seconds = Math.round(secondsSince(run.began));
  if (run.mode === "proof") return verdict(run, `BENCH_PROOF_GREEN rev=${opened.rev} tree=${opened.tree} steps=${stepped.steps} seconds=${seconds}`, 0);
  return verdict(run, `BENCH_GREEN rev=${opened.rev} steps=${stepped.steps} seconds=${seconds}`, 0);
}

async function theRun(run: Run): Promise<Ended> {
  const opened = await theOpening(run);
  if ("line" in opened) return opened;
  let made: string;
  try {
    made = run.directory.make(run.world.runs, opened.rev);
  } catch {
    return verdict(run, "BENCH_REFUSED no-run-directory", 2);
  }
  run.directory.say(`BENCH_RUN dir=${made}`);
  if (run.told.signal !== undefined) return stopped(run, run.told.signal, firstOf(run.mode));
  // From here every path removes. The witness stands from before the first step's first program until after the removal.
  const witness = run.world.witness(join(made, "witness.log"));
  const places: Places = { programs: run.world.programs, repository: run.world.repository, run: made };
  const stepped = await theSteps(run, { places, rev: opened.rev, directory: run.directory, given: false });
  const removal = await theRemoval(run, places);
  const seen = await witness.stop();
  run.directory.say(`BENCH_WITNESS answered=${seen.answered} slowest_ms=${seen.slowestMs} timeouts=${seen.timeouts} lag_max_ms=${seen.lagMaxMs}`);
  run.directory.say(removal.proved ? `BENCH_INSTANCE removed=${removal.removed} status=INSTANCE_ABSENT` : `BENCH_INSTANCE removal-failed said=${removal.said}`);
  return theVerdict(run, opened, stepped, removal);
}

/** §8.7: the whole, or `--only proof`; every line said through `world.say`, the verdict last, and answered. */
export async function theBenchCommand(world: World, only?: "proof"): Promise<Ended> {
  const { told, ends } = aRunBegins();
  try {
    return await theRun({ world, mode: only === "proof" ? "proof" : "whole", told, directory: aRunDirectory(world), began: performance.now() });
  } finally {
    ends();
  }
}
