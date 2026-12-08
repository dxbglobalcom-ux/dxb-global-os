// How a program is named to `start` (piece 13's SPEC §8.7): a `.ts` command as the running node's own executable, its
// first argument the command file's absolute path under `programs`; tsc and vitest by their absolute paths there; git,
// docker and pnpm by name, found on PATH. Of `programs`: the commands, the typecheck, the battery, the locks; of
// `repository`: HEAD and its history, the tree, from.txt, rows.sql and the committed texts — each an absolute path.
import { join } from "node:path";
import type { Called } from "./starter.ts";
import { BOUND, type Program, type Which, type Word } from "./steps.ts";

/** Where a run stands: the repository whose commands are started, the repository judged, and the run's directory. */
export type Places = { programs: string; repository: string; run: string };

/** Each command's file, below `programs`. */
const COMMANDS = { bench: "foundation/bench/src/cli.ts", chain: "foundation/chain/src/cli.ts", lock: "foundation/lock/src/cli.ts" } as const;

/** The typecheck and the battery, below `programs`. */
const RUNNERS = { tsc: "node_modules/.bin/tsc", vitest: "foundation/tests/node_modules/.bin/vitest" } as const;

/**
 * What the chain's own git is given beside PATH and HOME (`foundation/chain/src/revision.ts`): no system or global
 * configuration, no optional lock, no lazy fetch, the C locale. Spelled here a second time — the chain exports them
 * not, and this part changes nothing of the chain but one pure export.
 */
const THE_CHAINS_GIT = { GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", GIT_OPTIONAL_LOCKS: "0", GIT_NO_LAZY_FETCH: "1", LC_ALL: "C" } as const;

/** A committed text of the judged repository, by its absolute path. */
export const committedText = (repository: string, which: Which): string => join(repository, `foundation/tests/${which}/expected/real.${which}.txt`);

function spelled(word: Word, places: Places): string {
  if (typeof word === "string") return word;
  return "committed" in word ? committedText(places.repository, word.committed) : join(places.run, word.inTheRun);
}

/** A judged program of §8.4's table, as `start` is given it: nothing beside its file, its arguments and its bound. */
export function calledOf(program: Program, places: Places): Called {
  const words = program.words.map((word) => spelled(word, places));
  if (program.of === "tsc" || program.of === "vitest") return { file: join(places.programs, RUNNERS[program.of]), args: words, timeoutMs: program.timeoutMs };
  return { file: process.execPath, args: [join(places.programs, COMMANDS[program.of]), ...words], timeoutMs: program.timeoutMs };
}

/** git (§8.3): by name, `--no-replace-objects` — an object read as it is stored — on `repository` when one is named, and the chain's own variables. */
export const gitCalled = (args: readonly string[], repository?: string): Called => ({
  file: "git",
  args: ["--no-replace-objects", ...(repository === undefined ? [] : ["-C", repository]), ...args],
  timeoutMs: BOUND.git,
  env: THE_CHAINS_GIT,
});
