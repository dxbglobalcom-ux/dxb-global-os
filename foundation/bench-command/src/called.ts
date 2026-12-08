// How a program is named to `start` (piece 13's SPEC §8.7, as §9.1 items 4 and 11 correct it): the commands, the
// typecheck's and the battery's own scripts, and step 15's chain-at, each as the running node's own executable, its
// first argument the file's absolute path under `programs` — never a `.bin` shim that finds a node on PATH; git, docker
// and pnpm by name, found on PATH. Of `programs`: the commands, the typecheck, the battery, the locks, chain-at; of
// `repository`: HEAD and its history, the tree, from.txt, rows.sql and the committed texts — each an absolute path.
import { join } from "node:path";
import type { Called } from "./starter.ts";
import { BOUND, type Program, type Which, type Word } from "./steps.ts";

/** Where a run stands: the repository whose programs are started, the repository judged, the run's directory, and the revision the opening read. */
export type Places = { programs: string; repository: string; run: string; rev: string };

/** Each program's file, below `programs`: started by the running node. */
const FILES = {
  bench: "foundation/bench/src/cli.ts",
  chain: "foundation/chain/src/cli.ts",
  lock: "foundation/lock/src/cli.ts",
  tsc: "node_modules/typescript/bin/tsc",
  vitest: "foundation/tests/node_modules/vitest/vitest.mjs",
  chainAt: "foundation/bench-command/src/chain-at.ts",
} as const;

/**
 * What the chain's own git is given beside PATH and HOME (`foundation/chain/src/revision.ts`): no system or global
 * configuration, no optional lock, no lazy fetch, the C locale. Spelled here a second time — the chain exports them
 * not, and this part changes nothing of the chain but its exports.
 */
const THE_CHAINS_GIT = { GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", GIT_OPTIONAL_LOCKS: "0", GIT_NO_LAZY_FETCH: "1", LC_ALL: "C" } as const;

/** A committed text of the judged repository, by its absolute path. */
export const committedText = (repository: string, which: Which): string => join(repository, `foundation/tests/${which}/expected/real.${which}.txt`);

function spelled(word: Word, places: Places): string {
  if (typeof word === "string") return word;
  if ("committed" in word) return committedText(places.repository, word.committed);
  if ("inTheRun" in word) return join(places.run, word.inTheRun);
  return places.rev;
}

/** A file under `programs` started by the running node, with these words. */
const byNode = (places: Pick<Places, "programs">, file: string, words: readonly string[], timeoutMs: number): Called => ({ file: process.execPath, args: [join(places.programs, file), ...words], timeoutMs });

/** A judged program of §8.4's table, as `start` is given it: nothing beside its file, its arguments, its bound — and what its row gives it. */
export function calledOf(program: Program, places: Places): Called {
  const called = byNode(places, FILES[program.of], program.words.map((word) => spelled(word, places)), program.timeoutMs);
  return program.env === undefined ? called : { ...called, env: program.env };
}

/** Step 15's chain-at (§9.1 item 4): the chain at `from` written under `<run>/from`, at git's bound. */
export const chainAtCalled = (places: Places, from: string): Called => byNode(places, FILES.chainAt, [places.repository, from, join(places.run, "from")], BOUND.git);

/** git (§8.3): by name, `--no-replace-objects` — an object read as it is stored — on `repository` when one is named, and the chain's own variables. */
export const gitCalled = (args: readonly string[], repository?: string): Called => ({
  file: "git",
  args: ["--no-replace-objects", ...(repository === undefined ? [] : ["-C", repository]), ...args],
  timeoutMs: BOUND.git,
  env: THE_CHAINS_GIT,
});
