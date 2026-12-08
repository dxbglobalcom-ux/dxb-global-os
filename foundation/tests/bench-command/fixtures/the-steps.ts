// SPEC §8.4's table as §9.1 changes it, written out: every step's number, its name and the judged programs it starts —
// each program's file, its arguments in order and its bound (§8.3) — as functions of where they run: `programs` (the
// commands, the typecheck, the battery, the locks), `repository` (the committed texts), `run` (the run's directory) and
// `rev` (the revision the opening read, which step 27 judges — §9.1 item 1). How a program is named to `start` is
// §8.7's paragraph as §9.1 item 11 corrects it: a `.ts` command, the typecheck's script and the battery's script as the
// running node's own executable and the file's absolute path under `programs`; the committed texts and the run's files
// by absolute paths; the other arguments as §8.4's column spells them.
//
// The auxiliary programs — git, docker, pnpm, and step 15's chain-at (§9.1 item 4) — are not in the table: §8.2–§8.4
// say what each must do (the cases pin that), not how many calls a correct command makes of them.
import { join } from "node:path";

/** §8.3's bounds, in milliseconds; the removal's `down` waits for the host lock (§9.1 item 6) and is bounded so. */
export const BOUND = {
  typecheck: 300_000,
  up: 240_000,
  down: 120_000,
  removalDown: 320_000,
  status: 120_000,
  chainUp: 120_000,
  text: 120_000,
  auditor: 120_000,
  git: 60_000,
  giving: 60_000,
  battery: 5_400_000,
  locks: 5_400_000,
} as const;

/** What the removal's `down`, and no other program, is given beside PATH and HOME (§9.1 item 6). */
export const THE_REMOVALS_WAIT: Readonly<Record<string, string>> = { DXB_FOUNDATION_LOCK_WAIT: "200" };

export type At = { programs: string; repository: string; run: string; rev: string };
export type Program = { file: string; args: readonly string[]; timeoutMs: number };

/** The running node's own executable: every `.ts` command, the typecheck and the battery are started by it (§8.7, §9.1 item 11). */
export const NODE = process.execPath;

export const benchCli = (at: Pick<At, "programs">): string => join(at.programs, "foundation/bench/src/cli.ts");
export const chainCli = (at: Pick<At, "programs">): string => join(at.programs, "foundation/chain/src/cli.ts");
export const lockCli = (at: Pick<At, "programs">): string => join(at.programs, "foundation/lock/src/cli.ts");
/** §9.1 item 4: the chain at `from` written by a program of the package's own. */
export const chainAtCli = (at: Pick<At, "programs">): string => join(at.programs, "foundation/bench-command/src/chain-at.ts");
/** §9.1 item 11: the tools' own scripts, never a `.bin` shim. */
export const tscScript = (at: Pick<At, "programs">): string => join(at.programs, "node_modules/typescript/bin/tsc");
export const vitestScript = (at: Pick<At, "programs">): string => join(at.programs, "foundation/tests/node_modules/vitest/vitest.mjs");

const BENCH_BOUNDS: Readonly<Record<string, number>> = { up: BOUND.up, down: BOUND.down, status: BOUND.status, auditor: BOUND.auditor };

/** `node <programs>/foundation/bench/src/cli.ts <call>`. */
export const bench = (at: Pick<At, "programs">, call: "up" | "down" | "status" | "auditor"): Program => ({
  file: NODE,
  args: [benchCli(at), call],
  timeoutMs: BENCH_BOUNDS[call] ?? 0,
});

/** The removal's `down`: bounded at 320 s, given the bench's lock wait (§9.1 item 6). */
export const removalDown = (at: Pick<At, "programs">): Program => ({ file: NODE, args: [benchCli(at), "down"], timeoutMs: BOUND.removalDown });

/** `node <programs>/foundation/chain/src/cli.ts <words…>` — `chain up` and each text bounded alike (§8.3). */
export const chain = (at: Pick<At, "programs">, ...words: string[]): Program => ({ file: NODE, args: [chainCli(at), ...words], timeoutMs: words[0] === "up" ? BOUND.chainUp : BOUND.text });

/** Step 15's chain-at (§9.1 item 4): `<repository> <from> <run>/from`, at git's bound. */
export const chainAt = (at: Pick<At, "programs" | "repository" | "run">, from: string): Program => ({
  file: NODE,
  args: [chainAtCli(at), at.repository, from, join(at.run, "from")],
  timeoutMs: BOUND.git,
});

/** A committed text of the judged repository: `<T>/<which>/expected/real.<which>.txt`, `<T>` its `foundation/tests`. */
export const committed = (at: Pick<At, "repository">, which: "snapshot" | "outside" | "separation"): string => join(at.repository, `foundation/tests/${which}/expected/real.${which}.txt`);

/** A file of the run's directory. */
export const inTheRun = (at: Pick<At, "run">, name: string): string => join(at.run, name);

export type Step = {
  nn: string;
  name: string;
  /** The judged programs the step starts, in order. */
  programs(at: At): Program[];
  /** What the first program's last stdout line must begin with (§8.4's "→"), for the steps that name one. */
  word?: string;
  /** The programs judged by a last line equal to a word, not beginning with it (§9.1 item 12): their place, from 1, and the word. */
  exact?: readonly [number, string][];
  /** The texts the step keeps (§8.4, by the names given there), one for each of its programs that keeps one: its place among them, from 1, and the name. */
  keeps?: readonly [number, string][];
};

export const STEPS: readonly Step[] = [
  { nn: "01", name: "typecheck", programs: (at) => [{ file: NODE, args: [tscScript(at), "-p", "foundation/tsconfig.json"], timeoutMs: BOUND.typecheck }] },
  { nn: "02", name: "clean-up", programs: (at) => [bench(at, "up")], word: "INSTANCE_UP " },
  { nn: "03", name: "clean-inventory", programs: (at) => [chain(at, "inventory")], keeps: [[1, "clean.fresh.inventory.txt"]] },
  { nn: "04", name: "clean-chain", programs: (at) => [chain(at, "up")], word: "CHAIN_GREEN " },
  { nn: "05", name: "clean-snapshot", programs: (at) => [chain(at, "snapshot", "--check", committed(at, "snapshot"))], word: "SNAPSHOT_EQUAL " },
  {
    nn: "06",
    name: "clean-outside",
    programs: (at) => [chain(at, "outside", "--before", inTheRun(at, "clean.fresh.inventory.txt"), "--check", committed(at, "outside"))],
    word: "OUTSIDE_EQUAL ",
  },
  { nn: "07", name: "clean-separation", programs: (at) => [chain(at, "separation", "--check", committed(at, "separation"))], word: "SEPARATION_EQUAL " },
  { nn: "08", name: "clean-rows", programs: (at) => [chain(at, "rows")], keeps: [[1, "clean.rows.txt"]] },
  // §9.1 item 8: an inventory first, kept for step 11, then the auditor.
  { nn: "09", name: "auditor", programs: (at) => [chain(at, "inventory"), bench(at, "auditor")], keeps: [[1, "before-auditor.inventory.txt"]] },
  { nn: "10", name: "look-snapshot", programs: (at) => [chain(at, "snapshot")], keeps: [[1, "look.snapshot.txt"]] },
  {
    nn: "11",
    name: "look-outside",
    programs: (at) => [chain(at, "outside", "--before", inTheRun(at, "clean.fresh.inventory.txt")), chain(at, "outside", "--before", inTheRun(at, "before-auditor.inventory.txt"))],
    keeps: [
      [1, "look.outside.txt"],
      [2, "look.outside-since.txt"],
    ],
  },
  { nn: "12", name: "look-separation", programs: (at) => [chain(at, "separation")], keeps: [[1, "look.separation.txt"]] },
  { nn: "13", name: "look-rows", programs: (at) => [chain(at, "rows", "--kept", inTheRun(at, "clean.rows.txt"))], word: "ROWS_KEPT " },
  {
    nn: "14",
    name: "clean-down",
    programs: (at) => [bench(at, "down"), bench(at, "status")],
    exact: [
      [1, "INSTANCE_DOWN"],
      [2, "INSTANCE_ABSENT"],
    ],
  },
  // git's questions and chain-at are auxiliary: the step starts no judged program.
  { nn: "15", name: "upgrade-from", programs: () => [] },
  { nn: "16", name: "upgrade-up", programs: (at) => [bench(at, "up")], word: "INSTANCE_UP " },
  { nn: "17", name: "upgrade-inventory", programs: (at) => [chain(at, "inventory")], keeps: [[1, "upgrade.fresh.inventory.txt"]] },
  { nn: "18", name: "upgrade-chain-at-from", programs: (at) => [chain(at, "up", "--root", inTheRun(at, "from"))], word: "CHAIN_GREEN " },
  {
    nn: "19",
    name: "upgrade-rows-given",
    programs: (at) => [chain(at, "rows"), chain(at, "rows")],
    keeps: [
      [1, "at-from.rows.txt"],
      [2, "before.rows.txt"],
    ],
  },
  { nn: "20", name: "upgrade-chain", programs: (at) => [chain(at, "up")], word: "CHAIN_GREEN " },
  { nn: "21", name: "upgrade-snapshot", programs: (at) => [chain(at, "snapshot", "--check", committed(at, "snapshot"))], word: "SNAPSHOT_EQUAL " },
  { nn: "22", name: "upgrade-rows-kept", programs: (at) => [chain(at, "rows", "--kept", inTheRun(at, "before.rows.txt"))], word: "ROWS_KEPT " },
  {
    nn: "23",
    name: "upgrade-outside",
    programs: (at) => [chain(at, "outside", "--before", inTheRun(at, "upgrade.fresh.inventory.txt"), "--check", committed(at, "outside"))],
    word: "OUTSIDE_EQUAL ",
  },
  { nn: "24", name: "upgrade-separation", programs: (at) => [chain(at, "separation", "--check", committed(at, "separation"))], word: "SEPARATION_EQUAL " },
  {
    nn: "25",
    name: "upgrade-down",
    programs: (at) => [bench(at, "down"), bench(at, "status")],
    exact: [
      [1, "INSTANCE_DOWN"],
      [2, "INSTANCE_ABSENT"],
    ],
  },
  {
    nn: "26",
    name: "battery",
    programs: (at) => [{ file: NODE, args: [vitestScript(at), "run", "--config", "foundation/tests/vitest.config.ts", "--allowOnly=false", "--retry=0", "--expect.requireAssertions"], timeoutMs: BOUND.battery }],
  },
  { nn: "27", name: "locks", programs: (at) => [{ file: NODE, args: [lockCli(at), "verify", "--all", "--rev", at.rev], timeoutMs: BOUND.locks }], word: "LOCKS_GREEN " },
];

export type Mode = "whole" | "proof";

/** The steps a mode runs: the whole, or `--only proof` — steps 02 to 25 (§8.2). */
export const stepsOf = (mode: Mode): readonly Step[] => (mode === "whole" ? STEPS : STEPS.filter((step) => step.nn >= "02" && step.nn <= "25"));

export function theStep(nn: string): Step {
  const step = STEPS.find((one) => one.nn === nn);
  if (step === undefined) throw new Error(`no step ${nn} in §8.4's table`);
  return step;
}

/**
 * The first judged program that makes the instance: step 02's `up`, in the whole and in `--only proof` alike (piece
 * 14's SPEC §6.4 item 1). Until it is started a run owes no removal — a run red at its typecheck, or told to stop before
 * it, starts no `down` and no `status` after the opening's.
 */
export const THE_FIRST_MAKE = { nn: "02", k: 1 } as const;

/** Whether a run that ends after the `k`-th judged program of step `nn` (k 0: none of that step's) — or after every step — has started the first make. */
export const aMakeStarted = (through?: { nn: string; k: number }): boolean =>
  through === undefined || through.nn > THE_FIRST_MAKE.nn || (through.nn === THE_FIRST_MAKE.nn && through.k >= THE_FIRST_MAKE.k);

/**
 * Every judged program a run starts, in order: `status` asked first (§8.2), then each step's — through the `k`-th
 * program of step `through.nn` when a step ends the run there (k 0: none of that step's) — and last the removal, its
 * `down` and then `status` (§8.4); none when the run started no make (piece 14's §6.4 item 1: red, stopped or thrown
 * before step 02's `up`), and none when the run owns no instance — an `up` answered INSTANCE_STANDS or LOCK_REFUSED
 * (§9.1 item 2, piece 14's §6.4 item 1), which the case says with `removal: false`.
 */
export function judgedCalls(at: At, mode: Mode, through?: { nn: string; k: number }, { removal = aMakeStarted(through) }: { removal?: boolean } = {}): Program[] {
  const theRemoval = removal ? [removalDown(at), bench(at, "status")] : [];
  const calls: Program[] = [bench(at, "status")];
  for (const step of stepsOf(mode)) {
    const programs = step.programs(at);
    if (through !== undefined && step.nn === through.nn) {
      calls.push(...programs.slice(0, through.k));
      return [...calls, ...theRemoval];
    }
    calls.push(...programs);
  }
  if (through !== undefined) throw new Error(`step ${through.nn} is not a step of the ${mode}`);
  return [...calls, ...theRemoval];
}
