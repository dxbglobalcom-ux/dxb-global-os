// The bench command (piece 13's SPEC §8, as §9.1 corrects it): the foundation rebuilt from nothing and proved — the
// verdict the stage is closed on. The opening says what the command runs on and which revision it judges, and refuses,
// before any step, what it must not run; §8.4's table then runs in order, the first step that fails ending the run; on
// every path that started an act that makes the instance, the instance is removed and its removal proved (§3 decision
// 6) — it removes only what it made (piece 14's SPEC §6.4 item 1): nothing when no such act was started, and nothing
// when that act answered that it made nothing, an instance standing or the host lock another's (§9.1 item 2); and when
// every step was ok, the revision the opening read is asked again (§9.1 item 1). From the moment the run's directory
// stands one boundary holds the run: a throw nobody expected skips no removal owed, the lines are said as far as they
// are known, and the verdict names it (§9.1 item 5). Its lines are §8.2's, said through the world, the verdict last on
// every path. Told to stop, the running program is stopped and waited for (`starter.ts`), no program starts after it,
// and the removal runs whole.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { AUDITOR } from "@dxb-foundation/bench";
import { firstOf, headAsked, secondsSince, startingAt, stopped, treeAsked, verdict, type Ended, type Opened, type Run } from "./a-run.ts";
import { calledOf, committedText, type Places } from "./called.ts";
import { answersWith, judgedAnswer, ranToZero, threwSaid, whatItSaid, type Judged } from "./judged.ts";
import { theOpening } from "./opening.ts";
import { theLook } from "./look.ts";
import { seenGiven, sysidAnswered, theRowsGiven } from "./rows-given.ts";
import { aRunDirectory, type RunDirectory, type Start } from "./run-directory.ts";
import { MADE_NOTHING, REMOVAL_DOWN, REMOVED, STATUS, stepsOf, type Act, type Own, type Step } from "./steps.ts";
import { aRunBegins } from "./stop.ts";
import { theChainAtFrom } from "./upgrade-from.ts";
import type { Witness, WitnessSummary } from "./witness.ts";
import type { World } from "./world.ts";

export type { Ended } from "./a-run.ts";

/**
 * The instance, as a run's closing sees it (piece 14's SPEC §6.4 item 1): none made — no act that makes one was started,
 * and nothing is removed; its removal owed — such an act was started, and did not answer that it made nothing; or not
 * this run's — the last such act answered so (MADE_NOTHING), and nothing is removed (§9.1 item 2). After the battery
 * and the locks a removal owed is the asking again: whatever they left standing is this run's, which made instances
 * before them.
 */
type Instance = { state: "none-made" } | { state: "removal-owed" } | { state: "not-this-runs"; said: (typeof MADE_NOTHING)[number] };

/**
 * Where a run stands for its closing: how many steps were ok; the first red one; the step it was told to stop at, or
 * would have started; whether a step was started — from then on its closing lines are said; the instance; and the
 * first throw nobody expected outside the steps.
 */
type Closing = {
  steps: number;
  red?: { step: string; said: string };
  stoppedAt?: string;
  started: boolean;
  instance: Instance;
  threw?: { at: string; said: string };
};

/** The removal (§8.4): proved, with what `down` answered; or not, with what said so. */
type Removal = { proved: true; removed: string } | { proved: false; said: string };

/**
 * What the acts of a run share: where it stands, its directory, whether step 19 gave rows, its closing, and the sysid
 * the last act that makes the instance answered — at step 19 this run's upgrade-up's, which the rows' guard carries
 * (piece 14's SPEC §6.4 item 2): taken from this run's own step, never from the bench's list file.
 */
type Shared = { places: Places; directory: RunDirectory; given: boolean; closing: Closing; sysid: string | undefined };

/** `work`, a throw of it kept as the run's first throw nobody expected, at `place` — never thrown on (§9.1 item 5). */
async function guarded<T>(closing: Closing, place: string, work: () => Promise<T> | T): Promise<T | undefined> {
  try {
    return await work();
  } catch (failure) {
    closing.threw ??= { at: place, said: threwSaid(failure) };
    return undefined;
  }
}

/** Step 12's last look: the four texts kept against the judged repository's committed texts (§8.5, §9.1 item 8); every line that breaks it recorded, and red. */
function theLastLook(looks: Extract<Own, { own: "look" }>["looks"], shared: Shared): Judged {
  const { directory, places } = shared;
  const committed = (which: "snapshot" | "outside" | "separation"): string => readFileSync(committedText(places.repository, which), "utf8");
  const unexplained = theLook(
    { snapshot: committed("snapshot"), outside: committed("outside"), separation: committed("separation") },
    { snapshot: directory.kept(looks.snapshot), outside: directory.kept(looks.outside), separation: directory.kept(looks.separation), outsideSince: directory.kept(looks.outsideSince) },
    AUDITOR,
  );
  if (unexplained.length === 0) return { ok: true, said: "explained" };
  directory.record("look.unexplained.txt", unexplained.map((line) => `${line}\n`).join(""));
  return { ok: false, said: `unexplained=${unexplained.length}` };
}

/** One of the command's own acts: the anchor's chain (15), the rows given and seen given (19), the last look (12). */
async function theOwnAct(act: Own, start: Start, shared: Shared): Promise<Judged> {
  const { places, directory } = shared;
  if (act.own === "from") return theChainAtFrom(places, start);
  if (act.own === "giving") {
    const giving = await theRowsGiven(places.repository, start, shared.sysid);
    shared.given = giving.given;
    return giving;
  }
  if (act.own === "seen-given") return seenGiven(shared.given, directory.kept(act.before), directory.kept(act.after));
  return theLastLook(act.looks, shared);
}

/** One act of the table: a judged program started, its text kept, its answer judged; or one of the command's own. */
async function theAct(act: Act, start: Start, shared: Shared): Promise<Judged> {
  if ("own" in act) return theOwnAct(act, start, shared);
  const { closing } = shared;
  // Started — in this same turn, the stop asked just before (`theStep`) — an act that makes the instance owes its
  // removal, however it ends: stopped, at its bound, an unknown answer, a throw (piece 14's SPEC §6.4 item 1). The
  // sysid an earlier act answered names no instance from here (§6.4 item 2).
  if (act.makes === true) {
    closing.instance = { state: "removal-owed" };
    shared.sysid = undefined;
  }
  const answered = await start(calledOf(act, shared.places));
  if ("thrown" in answered) return { ok: false, said: answered.thrown };
  if (act.makes === true) {
    // Unless it answered that it made nothing: the instance that stood, or the host lock it was refused, is another's.
    const nothing = MADE_NOTHING.find((word) => answersWith(answered.ran, word));
    if (nothing !== undefined) closing.instance = { state: "not-this-runs", said: nothing };
    shared.sysid = sysidAnswered(answered.ran);
  }
  // Kept whatever it says: a text that turns a step red is evidence of the run.
  if (act.keep !== undefined) shared.directory.keep(act.keep, answered.ran.stdout);
  return judgedAnswer(act, answered.ran);
}

/**
 * One step: its acts in order, the first that fails ending it (§8.9 item 6), its said the last act's; undefined when
 * the command was told to stop meanwhile — a step told to stop is not judged, whatever its program answered.
 */
async function theStep(run: Run, step: Step, shared: Shared): Promise<Judged | undefined> {
  const start = startingAt(run, `${step.nn}-${step.name}`);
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
    return run.told.signal === undefined ? { ok: false, said: threwSaid(failure) } : undefined;
  }
}

/** §8.4's steps of the run's mode in order, each said when it ends, until the first red one or a stop; what happened is the closing's. */
async function theSteps(run: Run, shared: Shared): Promise<void> {
  const { closing, directory } = shared;
  for (const step of stepsOf(run.mode)) {
    if (run.told.signal !== undefined) {
      closing.stoppedAt = step.name;
      return;
    }
    closing.started = true;
    const began = performance.now();
    try {
      const judged = await theStep(run, step, shared);
      if (judged === undefined) {
        closing.stoppedAt = step.name;
        return;
      }
      directory.say(`BENCH_STEP ${step.nn} ${step.name} ${judged.ok ? "ok" : "red"} seconds=${secondsSince(began).toFixed(1)} said=${judged.said}`);
      if (!judged.ok) {
        closing.red = { step: step.name, said: judged.said };
        return;
      }
    } catch (failure) {
      closing.red = { step: step.name, said: threwSaid(failure) };
      return;
    }
    closing.steps += 1;
  }
}

/**
 * The removal (§8.4): `down` — waiting for the host lock, which a make stopped in its middle may still hold (§9.1 item
 * 6) — answering exactly INSTANCE_DOWN or INSTANCE_ABSENT with exit 0, then `status`, exactly INSTANCE_ABSENT. After the
 * battery and the locks this is the asking again: whatever they left standing is this run's. A removal is never cut
 * short: told to stop while it runs, the command finishes it.
 */
async function theRemoval(run: Run, places: Places): Promise<Removal> {
  run.told.removing = true;
  try {
    const start = run.directory.starting("removal");
    const down = await start(calledOf(REMOVAL_DOWN, places));
    const status = await start(calledOf(STATUS, places));
    const ranDown = ranToZero(down);
    const removed = ranDown === undefined ? undefined : REMOVED.find((word) => answersWith(ranDown, word));
    if (removed === undefined) return { proved: false, said: whatItSaid(down) };
    if (!("ran" in status) || !judgedAnswer(STATUS, status.ran).ok) return { proved: false, said: whatItSaid(status) };
    return { proved: true, removed };
  } catch (failure) {
    return { proved: false, said: threwSaid(failure) };
  } finally {
    run.told.removing = false;
  }
}

/**
 * §9.1 item 1: after the removal of a run whose steps were all ok, the opening's questions asked again — HEAD, and in
 * the whole the tree's state: HEAD moved, or a tree that now differs, is red. Undefined when told to stop meanwhile.
 * Left, as the contract says it: a change made and undone inside the run is not seen.
 */
async function theRevisionAgain(run: Run, opened: Opened): Promise<Judged | undefined> {
  try {
    const start = startingAt(run, "revision");
    const head = await start(headAsked(run.world.repository));
    if (run.told.signal !== undefined) return undefined;
    const ran = ranToZero(head);
    if (ran === undefined) return { ok: false, said: whatItSaid(head) };
    if (ran.stdout.trim() !== opened.rev) return { ok: false, said: "head-moved" };
    if (run.mode !== "whole") return { ok: true, said: "" };
    const state = await start(treeAsked(run.world.repository));
    if (run.told.signal !== undefined) return undefined;
    // A status that did not answer is a tree that differs, as at the opening.
    return ranToZero(state)?.stdout === "" ? { ok: true, said: "" } : { ok: false, said: "tree-differs" };
  } catch (failure) {
    return { ok: false, said: threwSaid(failure) };
  }
}

/** BENCH_WITNESS (§8.2, §8.9 item 5). */
const witnessLine = (seen: WitnessSummary): string => `BENCH_WITNESS answered=${seen.answered} slowest_ms=${seen.slowestMs} timeouts=${seen.timeouts} lag_max_ms=${seen.lagMaxMs}`;

/**
 * BENCH_INSTANCE (§8.2, §9.1 item 2, piece 14's SPEC §6.4 item 1) of a run that started a step: not this run's — an act
 * that makes the instance answered that it made nothing, said with its word; none made — no such act was started, so
 * no removal was owed and none ran; or removed and proved, or not.
 */
function instanceLine(instance: Instance, removal: Removal | undefined): string {
  if (instance.state === "not-this-runs") return `BENCH_INSTANCE not-this-runs said=${instance.said}`;
  if (removal === undefined) return "BENCH_INSTANCE none-made";
  return removal.proved ? `BENCH_INSTANCE removed=${removal.removed} status=INSTANCE_ABSENT` : `BENCH_INSTANCE removal-failed said=${removal.said}`;
}

/**
 * The verdict of a run that made its directory (§8.2's table, §9.1 items 1, 5, 14): the first red step — a run already
 * red stays red when told to stop afterwards; else a stop — a run told to stop is never green; else a throw nobody
 * expected; else a removal not proved; else the revision moved; else a record lost; else green.
 */
function theVerdict(run: Run, opened: Opened, closing: Closing, ending: { removal?: Removal; revision?: Judged; notKept: number }): Ended {
  const { told } = run;
  const { removal, revision, notKept } = ending;
  if (closing.red !== undefined) return verdict(run, `BENCH_RED step=${closing.red.step} said=${closing.red.said}`, 1);
  if (told.signal !== undefined) return stopped(run, told.signal, closing.stoppedAt ?? "removal");
  if (closing.threw !== undefined) return verdict(run, `BENCH_RED step=${closing.threw.at} said=${closing.threw.said}`, 1);
  if (removal !== undefined && !removal.proved) return verdict(run, `BENCH_RED step=removal said=${removal.said}`, 1);
  if (revision !== undefined && !revision.ok) return verdict(run, `BENCH_RED step=revision said=${revision.said}`, 1);
  if (notKept > 0) return verdict(run, `BENCH_RED step=records said=not-kept=${notKept}`, 1);
  const seconds = Math.round(secondsSince(run.began));
  if (run.mode === "proof") return verdict(run, `BENCH_PROOF_GREEN rev=${opened.rev} tree=${opened.tree} steps=${closing.steps} seconds=${seconds}`, 0);
  return verdict(run, `BENCH_GREEN rev=${opened.rev} steps=${closing.steps} seconds=${seconds}`, 0);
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
  // From here one boundary holds the run (§9.1 item 5).
  const places: Places = { programs: run.world.programs, repository: run.world.repository, run: made, rev: opened.rev };
  const closing: Closing = { steps: 0, started: false, instance: { state: "none-made" } };
  const shared: Shared = { places, directory: run.directory, given: false, closing, sysid: undefined };
  const watched: { witness?: Witness } = {};
  await guarded(closing, "command", async () => {
    run.directory.say(`BENCH_RUN dir=${made}`);
    if (run.told.signal !== undefined) {
      closing.stoppedAt = firstOf(run.mode);
      return;
    }
    // The witness stands from before the first step's first program until after the run's last program.
    watched.witness = run.world.witness(join(made, "witness.log"));
    await theSteps(run, shared);
  });
  // It removes only what it made (piece 14's SPEC §6.4 item 1).
  const removal = closing.instance.state === "removal-owed" ? await theRemoval(run, places) : undefined;
  // The revision is asked again only of a run whose steps were all ok and whose removal was proved: else it is red, or told, already.
  const asksTheRevision = closing.started && closing.red === undefined && closing.threw === undefined && run.told.signal === undefined && removal?.proved === true;
  const revision = asksTheRevision ? await theRevisionAgain(run, opened) : undefined;
  if (asksTheRevision && revision === undefined) closing.stoppedAt = "revision";
  const { witness } = watched;
  const seen = witness === undefined ? undefined : await guarded(closing, "command", () => witness.stop());
  if (closing.started) {
    if (seen !== undefined) await guarded(closing, "command", () => run.directory.say(witnessLine(seen)));
    await guarded(closing, "command", () => run.directory.say(instanceLine(closing.instance, removal)));
  }
  return theVerdict(run, opened, closing, { removal, revision, notKept: run.directory.notKept() + (seen?.notKept ?? 0) });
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
