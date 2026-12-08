// A run of the bench command as its parts see it (piece 13's SPEC §8.2, §8.9 item 7, §9.1 items 1 and 4): its world, its
// mode, what a stop has told it, its directory and lines; the revision its opening read; how its verdict is said — last,
// with its exit code — and how a stop is; the two questions of the revision, asked at the opening and again at the end;
// and the start that asks the stop before every program.
import { performance } from "node:perf_hooks";
import { gitCalled } from "./called.ts";
import type { RunDirectory, Start } from "./run-directory.ts";
import type { Called } from "./starter.ts";
import { stepsOf, type Mode } from "./steps.ts";
import type { Signal, Told } from "./stop.ts";
import type { World } from "./world.ts";

export type Ended = { line: string; exit: number };

/** The paths whose state the whole judges (§8.2): the battery runs the working tree and the locks judge a revision — a green of two different things would be a green of nothing. */
const JUDGED_PATHS = ["foundation", "db", "package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml"];

/** Told to stop, the command ends as a process the signal ended would: 128 and the signal's number. */
const EXIT_WHEN_STOPPED: Readonly<Record<Signal, number>> = { SIGINT: 130, SIGTERM: 143, SIGHUP: 129 };

/** The opening's two questions of the revision (§8.2) — asked again, the same, after the removal (§9.1 item 1). */
export const headAsked = (repository: string): Called => gitCalled(["rev-parse", "-q", "--verify", "HEAD^{commit}"], repository);
export const treeAsked = (repository: string): Called => gitCalled(["status", "--porcelain", "--untracked-files=all", "--", ...JUDGED_PATHS], repository);

/** A run as its parts see it: its world, its mode, what a stop has told it, its directory and lines, and when it began. */
export type Run = { world: World; mode: Mode; told: Told; directory: RunDirectory; began: number };

/** What the opening found: the revision judged, and whether the tree differs from it. */
export type Opened = { rev: string; tree: "clean" | "differs" };

export const secondsSince = (began: number): number => (performance.now() - began) / 1_000;

/** The first step of a mode: the one that would have started when a stop comes before any (§8.9 item 7). */
export const firstOf = (mode: Mode): string => stepsOf(mode)[0]?.name ?? "";

/** The verdict: said last, and answered with its exit code. */
export const verdict = (run: Run, line: string, exit: number): Ended => ({ line: run.directory.say(line), exit });

/** Told to stop: the step it was told at, or the one that would have started — `removal` or `revision` after the last (§8.9 item 7). */
export const stopped = (run: Run, signal: Signal, step: string): Ended => verdict(run, `BENCH_STOPPED signal=${signal} step=${step}`, EXIT_WHEN_STOPPED[signal]);

/** What a program the stop came before answers: it was never started — the step it belonged to is not judged. */
const NOT_STARTED = "not-started";

/** A start for the programs of one place that asks the stop before each (§9.1 item 4): once told, nothing more starts there. */
export function startingAt(run: Run, place: string): Start {
  const start = run.directory.starting(place);
  return async (called) => (run.told.signal === undefined ? start(called) : { thrown: NOT_STARTED });
}

