// `verify --all`'s look at the whole before any piece is verified (SPEC §5
// `verify --all`; piece 14 SPEC §6.1 items 1 and 2): the inventory, the lock
// files of the base and the test files of the candidate, judged together. Pure —
// what was read goes in; the offences and the pieces to verify come out.
import { TESTS_DIRECTORY } from "./imports.ts";
import type { Offence } from "./index.ts";
import { inOrder, lockedTestsOf, type InventoryRow } from "./lockfile.ts";

/** A lock file of the base: the piece its path names, and the directories it names — none when it is no lock of that piece. */
export type LockFileRead = { piece: string; dirs: readonly string[] | undefined };

export type TheWhole = {
  /**
   * One line each, in this order: a piece the inventory lists more than once;
   * one it says is locked and whose lock file does not stand (`lock-owed`); a
   * lock file whose piece it does not list (`lock-unlisted`); a lock file whose
   * piece a row says is not locked; a test file under no lock's directory.
   */
  offences: Offence[];
  /** The pieces to verify, each once, in the order of the first row that says it is locked: those whose lock file stands. */
  pieces: string[];
  /** How many pieces are owed a lock: the verdict's `owed=`. */
  owed: number;
};

/** Each member once, in the order it first stands. */
const once = (members: readonly string[]): string[] => [...new Set(members)];

/**
 * Pure. The whole of `verify --all`: `rows` are the inventory's, in its order;
 * `lockFiles` every lock file of the base; `paths` every path of the candidate
 * under `foundation/tests/`. A test file counts as locked when it lies under a
 * directory a lock file names — the same rule by which each lock takes its
 * tests — so the battery and the locks judge the same files by construction.
 */
export function judgeTheWhole(input: { rows: readonly InventoryRow[]; lockFiles: readonly LockFileRead[]; paths: readonly string[] }): TheWhole {
  const { rows, lockFiles, paths } = input;
  const standing = new Set(lockFiles.map((file) => file.piece));
  const rowsOf = (piece: string): number => rows.filter((row) => row.piece === piece).length;
  const locked = once(rows.filter((row) => row.lock).map((row) => row.piece));
  const said = (kind: string, details: readonly string[]): Offence[] => details.map((detail) => ({ kind, detail }));

  const twice = once(rows.map((row) => row.piece)).filter((piece) => rowsOf(piece) > 1);
  const owed = locked.filter((piece) => !standing.has(piece));
  const unlisted = once(lockFiles.map((file) => file.piece)).filter((piece) => rowsOf(piece) === 0);
  // A row that says a piece is not locked while its lock stands would take that lock out of the whole unseen.
  const disowned = once(rows.filter((row) => !row.lock && standing.has(row.piece)).map((row) => row.piece));
  // What the battery runs and no lock judges: a lock file stands for its directories whatever its row says — that row is said above.
  const underALock = new Set(lockedTestsOf(lockFiles.flatMap((file) => file.dirs ?? []), paths));
  const unlocked = paths.filter((path) => path.startsWith(`${TESTS_DIRECTORY}/`) && path.endsWith(".test.ts") && !underALock.has(path)).sort(inOrder);

  return {
    offences: [
      ...said("piece-listed-twice", twice),
      ...said("lock-owed", owed),
      ...said("lock-unlisted", unlisted),
      ...said("lock-disowned", disowned),
      ...said("test-unlocked", unlocked),
    ],
    pieces: locked.filter((piece) => standing.has(piece)),
    owed: owed.length,
  };
}
