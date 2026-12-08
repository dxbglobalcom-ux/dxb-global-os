// Told to stop (piece 13's SPEC §8.4, as §8.9 item 1 corrects it and §9.1 item 7 widens it): what a signal reaches —
// SIGINT, SIGTERM, and SIGHUP, the terminal that started the command closed. Every run of the command in progress is
// told — no program starts after it, and its verdict says so — and every program a closed starter started that has not
// ended is stopped: its group sent SIGTERM, its starter waiting for it to end. While a run's removal runs nothing is
// stopped: a removal is never cut short. A stop told to one run is that run's alone — the next run begins untold.

export type Signal = "SIGINT" | "SIGTERM" | "SIGHUP";

/** A run in progress, as a stop reaches it: the first signal it was told to stop by, and whether its removal runs now. */
export type Told = { signal: Signal | undefined; removing: boolean };

const runs = new Set<Told>();

/** How to stop each program a closed starter started and has not seen end. */
const programs = new Set<() => void>();

/** What the CLI's signal handlers call (§8.7). */
export function toldToStop(signal: Signal): void {
  if (runs.size === 0) return;
  for (const run of runs) run.signal ??= signal;
  if ([...runs].some((run) => run.removing)) return;
  for (const stop of programs) stop();
}

/** A run begins: what a stop tells it, until it ends. */
export function aRunBegins(): { told: Told; ends: () => void } {
  const told: Told = { signal: undefined, removing: false };
  runs.add(told);
  return { told, ends: () => void runs.delete(told) };
}

/** A program a closed starter started: `stop` is what a stop calls until it has ended. Answers how to forget it. */
export function aProgramRuns(stop: () => void): () => void {
  programs.add(stop);
  return () => void programs.delete(stop);
}
