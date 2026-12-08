// `verify <piece>` and `verify --all` (SPEC §5): the lock, the judge, the
// structure, the copy, the run, the judgement — in that order, and what is said of each.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { handedCandidate, idsByPath, listTree, newestCommitChanging, textAt, textOf, type Candidate } from "./git.ts";
import { TESTS_DIRECTORY } from "./imports.ts";
import type { Offence } from "./index.ts";
import { TOOL_DIRECTORY, judgeRun } from "./judge.ts";
import { INVENTORY_PATH, LOCKS_DIRECTORY, caseCount, lockPathOf, lockedTestsOf, parseInventory, parseLockOf, pieceOfLockPath } from "./lockfile.ts";
import { Refused, assertNotToldToStop, oneLine, refusalOf, start } from "./run.ts";
import { copyAndInstall, copyOffences, runTheTests } from "./runner.ts";
import { runnerNameNotes, structuralOffences, type Judged } from "./structure.ts";
import { judgeTheWhole, type LockFileRead } from "./whole.ts";
import { inAWorkDirectory, judgeIn, toolStandsAs, workDirectoryOfTheExtractedJudge, writeEntries } from "./work.ts";

export type VerifyOptions = {
  /** `--keep`: the work directory is left standing, and its path is said. */
  keep: boolean;
};

/**
 * What a judge hands the tool it extracted, and nobody else does: the work
 * directory that tool was extracted into — it judges there, removes nothing and
 * never extracts again — and the candidate the first look of that verify
 * resolved, as the base's and the tree's full ids (piece 14 SPEC §6.1 item 4).
 */
export type Handed = { extractedInto: string; base: string | undefined; tree: string | undefined };

/** The argument a judge hands the tool it extracted. The tool of every lock commit reads it: it is not to be renamed. */
export const EXTRACTED_INTO = "--extracted-judge-in";

/** The argument that hands the extracted tool the candidate's tree, beside `--rev` for its base. Read by the tool of every lock commit from piece 14 on: it is not to be renamed. */
export const CANDIDATE_TREE = "--candidate-tree";

const sayOffence = ({ kind, detail }: Offence): void => console.log(`OFFENCE ${kind} ${oneLine(detail)}`);

/**
 * Says every offence, then the last line of SPEC §5's table; answers the exit
 * code beside it. Before them, for a lock made anew, the note of piece 13 SPEC
 * §5.4 item 2 — said with a verdict alone, so a refusal never carries it.
 */
function sayVerdict({ lock, lockCommit, candidate }: Judged, offences: readonly Offence[]): number {
  // A note, never an offence: whoever reads the verdict sees that the lock was made anew on purpose, and why — the reason as the record holds it, never folded.
  const reasons = lock.remade ?? [];
  if (reasons.length > 0) console.log(`NOTE lock-remade ${reasons.length} ${reasons[reasons.length - 1]}`);
  offences.forEach(sayOffence);
  const judged = `piece=${lock.piece} lock=${lockCommit} candidate=${candidate.tree}`;
  if (offences.length > 0) console.log(`LOCK_RED ${judged} offences=${offences.length}`);
  else console.log(`LOCK_GREEN ${judged} cases=${caseCount(lock.cases)}`);
  return offences.length > 0 ? 1 : 0;
}

/**
 * SPEC §5 steps 3 to 7 by the running tool, in `work`. A structural offence
 * ends it before anything is copied, installed or run; a copy that the install
 * left unready, or other than the candidate's tree, before anything is run.
 */
async function judgeIt(judged: Judged, work: string): Promise<number> {
  const { root, lock, candidate } = judged;
  const entries = listTree(root, candidate.tree);
  const structural = structuralOffences(judged, entries);
  if (structural.length > 0) return sayVerdict(judged, structural);

  const notReady = [...(await copyAndInstall(root, entries, work)), ...copyOffences(work, entries, lock)];
  if (notReady.length > 0) return sayVerdict(judged, notReady);

  const protectedPaths = Object.keys(lock.protected);
  const ran = await runTheTests(work, { config: lock.config, tests: lockedTestsOf(lock.dirs, protectedPaths) }, "judging");
  // The copy is compared again: what ran in it could write over the tests that judged it (SPEC §10 item 2).
  const offences = [...judgeRun({ cases: lock.cases, protectedPaths, ...ran }), ...copyOffences(work, entries, lock)];
  for (const note of await runnerNameNotes(judged, entries)) console.log(note);
  return sayVerdict(judged, offences);
}

/**
 * SPEC §3, the judge: the tool as it stands at the lock commit, written into
 * the work directory's `judge/` and run there on the same piece and candidate.
 * What it prints is the answer, and its exit code is the exit code.
 */
async function handOverToTheLockCommitsTool(judged: Judged, work: string): Promise<number> {
  const { root, lock, lockCommit, candidate } = judged;
  await writeEntries(root, listTree(root, lockCommit, TOOL_DIRECTORY), judgeIn(work));
  const entry = join(judgeIn(work), TOOL_DIRECTORY, "src", "cli.ts");
  if (!existsSync(entry)) throw new Refused(`the lock commit ${lockCommit} holds no tool to judge by`);
  // The candidate whole, as this verify's first look resolved it — in index mode too: a staging or a commit since changes nothing the judge judges (piece 14 SPEC §6.1 item 4).
  const args = [entry, "verify", lock.piece, "--rev", candidate.base, CANDIDATE_TREE, candidate.tree, EXTRACTED_INTO, work];
  return start(process.execPath, args, { cwd: root, stdio: ["ignore", "inherit", "inherit"], stoppedBy: "the-same-signal" }).ended;
}

/** SPEC §5 steps 1 and 2: the piece's lock as the base holds it, and the newest commit that changed it. */
function lockAtTheBase(root: string, piece: string, candidate: Candidate): Judged {
  const text = textAt(root, candidate.base, lockPathOf(piece));
  if (text === undefined) throw new Refused(`${piece} has no lock: ${candidate.base} holds no ${lockPathOf(piece)}`);
  const lock = parseLockOf(piece, text);
  if (lock === undefined) throw new Refused(`${lockPathOf(piece)} at ${candidate.base} is not the lock of ${piece}`);
  const lockCommit = newestCommitChanging(root, candidate.base, lockPathOf(piece));
  if (lockCommit === undefined) throw new Refused(`${piece} has no lock commit: no commit of ${candidate.base} changed ${lockPathOf(piece)}`);
  return { root, lock, lockCommit, candidate };
}

/**
 * `verify <piece>`: says which tool judges — always the lock commit's,
 * extracted (SPEC §10 item 10) — then that tool's judgement of `candidate`,
 * which this verify's first look resolved. Answers the exit code of SPEC §5's
 * table; a refusal is said here, as the piece's last line.
 */
export async function verifyPiece(root: string, piece: string, candidate: Candidate, options: VerifyOptions): Promise<number> {
  try {
    const judged = lockAtTheBase(root, piece, candidate);
    console.log(`JUDGE extracted lock=${judged.lockCommit}`);
    return await inAWorkDirectory(options.keep, (work) => handOverToTheLockCommitsTool(judged, work));
  } catch (failure) {
    return refusalOf(failure);
  }
}

/**
 * The tool a judge extracted: it judges `piece` in the work directory it was
 * extracted into, on the candidate it is handed — never one it looks for itself
 * (piece 14 SPEC §6.1 item 4) — when it is the tool of the lock commit that
 * candidate's base names. The judge that extracted it has said the JUDGE line;
 * this one only judges. A refusal is said here, as the piece's last line.
 */
export async function judgeWhereExtracted(root: string, piece: string, handed: Handed): Promise<number> {
  try {
    const work = workDirectoryOfTheExtractedJudge(handed.extractedInto);
    const judged = lockAtTheBase(root, piece, handedCandidate(root, handed.base, handed.tree));
    const asLocked = toolStandsAs(idsByPath(listTree(root, judged.lockCommit, TOOL_DIRECTORY)));
    if (!asLocked) throw new Refused(`the extracted tool is not the tool of the lock commit ${judged.lockCommit}`);
    return await judgeIt(judged, work);
  } catch (failure) {
    return refusalOf(failure);
  }
}

/** Every lock file the base holds: the piece its path names, and the directories it names when it is that piece's lock. */
function lockFilesAt(root: string, base: string): LockFileRead[] {
  return listTree(root, base, LOCKS_DIRECTORY).flatMap((entry) => {
    const piece = pieceOfLockPath(entry.path);
    if (piece === undefined) return [];
    // Read as `verify` reads a piece's lock: a text that is no lock of that piece names no directory.
    const lock = entry.type === "blob" ? parseLockOf(piece, textOf(root, entry.id)) : undefined;
    return [{ piece, dirs: lock?.dirs }];
  });
}

/**
 * `verify --all`: the whole first — the inventory against the lock files of
 * the base, and every test file of the candidate against the directories they
 * name (piece 14 SPEC §6.1 items 1 and 2), each offence said before any piece is
 * verified — then `verify` of every locked piece, once, in the inventory's
 * order, every one on the candidate this call's first look resolved. A piece
 * that is refused is counted red: it was not seen green.
 */
export async function verifyAll(root: string, candidate: Candidate, options: VerifyOptions): Promise<number> {
  const rows = parseInventory(textAt(root, candidate.base, INVENTORY_PATH) ?? "");
  if (rows === undefined) throw new Refused(`${candidate.base} holds no inventory that can be read at ${INVENTORY_PATH}`);
  const paths = listTree(root, candidate.tree, TESTS_DIRECTORY).map((entry) => entry.path);
  const whole = judgeTheWhole({ rows, lockFiles: lockFilesAt(root, candidate.base), paths });
  whole.offences.forEach(sayOffence);

  let red = 0;
  for (const piece of whole.pieces) {
    if ((await verifyPiece(root, piece, candidate, options)) !== 0) red += 1;
    assertNotToldToStop();
  }
  const green = red === 0 && whole.offences.length === 0;
  console.log(green ? `LOCKS_GREEN pieces=${whole.pieces.length}` : `LOCKS_RED pieces=${whole.pieces.length} red=${red} owed=${whole.owed}`);
  return green ? 0 : 1;
}
