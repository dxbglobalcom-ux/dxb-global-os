// Piece 13 SPEC §5 — a lock made anew on purpose — on the throwaway repository
// of fixture-repo.ts: the reasons its cases give, the histories they are judged
// on, and what they read of an answer. Every expected text is spelled in the
// test that expects it; nothing here asks the tool what it would write.
//
// Every git call names a repository under the temporary directory; nothing
// here stages, commits or configures anything anywhere else.
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { expect } from "vitest";
import { OTHER_PIECE, OTHER_SUBJECT, PIECE, SUBJECT, json } from "./fixture-files.ts";
import {
  command,
  commit,
  git,
  namesCommit,
  offencesOf,
  read,
  stage,
  tail,
  verdictOf,
  witnessedInstall,
  write,
  writeLock,
  type Answer,
  type Fixture,
} from "./fixture-repo.ts";

export const lockPathOf = (piece: string): string => `foundation/locks/${piece}.json`;
export const LOCK_PATH = lockPathOf(PIECE);
export const OTHER_LOCK_PATH = lockPathOf(OTHER_PIECE);
export const INVENTORY = "foundation/locks/inventory.json";
export const VALUE_TEST = `${SUBJECT}/value.test.ts`;
/** A path no lock protects: the evidence of a run, as the lead once committed two logs together with two locks (piece 2 SPEC §10b). */
export const EVIDENCE = "evidence/lock-run.log";

/** The keys of a lock never made anew, in the order its text holds them — spelled here, never read from the tool. */
export const KEYS = ["format", "piece", "dirs", "config", "protected", "scripts", "cases"];
/** The keys of a lock made anew: the record last, after `cases` (SPEC §5.2). */
export const KEYS_MADE_ANEW = ["format", "piece", "dirs", "config", "protected", "scripts", "cases", "remade"];

/**
 * Texts that are not a reason (SPEC §5.2: 1 to 200 characters, no control
 * character, no white space at either end; §9.4 item 2: no format character),
 * each with what makes it none. "Control character" is read as Unicode's: C0,
 * DEL and C1; a format character is Unicode's category Cf. Each can be given on
 * a command line, so each is refused where it is given and is no lock file where
 * it is read.
 */
export const NOT_REASONS: [string, string][] = [
  ["of no character", ""],
  ["of 201 characters", "x".repeat(201)],
  ["holding a line break", "two\nlines"],
  ["holding a carriage return", "a carriage\rreturn"],
  ["holding a tab — a control character that is white space too", "a\ttab inside"],
  ["holding an escape — a control character of C0", "an \u001b escape"],
  ["holding a delete — the control character after printable ASCII", "a \u007f delete"],
  ["holding a next-line — a control character of C1, and a line break", "a \u0085 next line"],
  ["holding a line separator — a line break that is no control character", "a \u2028 line separator"],
  ["holding a paragraph separator — a line break that is no control character", "a \u2029 paragraph separator"],
  ["beginning with a space", " begins with a space"],
  ["ending with a space", "ends with a space "],
  ["ending with a no-break space — white space that is no control character", "ends with a no-break space\u00a0"],
  ["holding a right-to-left override — a format character that turns what follows it around", "made anew \u202e gol.ecnedive"],
  ["holding a zero-width space — a format character that shows nothing", "made\u200banew"],
  // Inside the text: at either end it is refused already, for the language counts U+FEFF white space.
  ["holding a byte order mark inside — a format character", "made\ufeffanew"],
  ["holding a soft hyphen — a format character", "made a\u00adnew"],
  ["holding a tag character beyond the basic plane — a format character of two code units", "made anew \u{e0041}"],
];

/**
 * Texts that are not a reason because they are no well-formed text (§9.4 item
 * 2): a surrogate standing alone, which a terminal shows as something else. None
 * can be given on a command line — the operating system's argument is bytes, and
 * Node reads a lone surrogate's bytes as U+FFFD (measured 2026-12-08, Node
 * 22.23.3: the child read "a\u{fffd}b" for "a\ud800b") — so these are written
 * into a lock file, as JSON's escape spells them, and refused where read.
 */
export const ILL_FORMED: [string, string][] = [
  ["holding a high surrogate alone", "made anew \ud800 here"],
  ["holding a low surrogate alone", "made anew \udc00 here"],
  ["holding a low surrogate before a high one — two halves, no pair", "made anew \udc00\ud800 here"],
];

/** Texts that are a reason, at the bounds of SPEC §5.2 and beside them. */
export const REASONS_AT_THEIR_BOUNDS: [string, string][] = [
  ["of one character", "x"],
  ["of 200 characters", "x".repeat(200)],
  ["of 200 letters beyond ASCII — 400 bytes, and 200 characters", "ğ".repeat(200)],
  ["with inner spaces, quotes and a colon, said as given", 'kept  as given: the logs "a.log" and "b.log"'],
  // Beside §9.4 item 2: a pair of surrogates is one character, and well-formed; the replacement character is no format character.
  ["of 200 characters beyond the basic plane — 400 code units, and 200 characters", "\u{1d504}".repeat(200)],
  ["holding the replacement character — what a terminal shows for bytes it cannot read", "made anew \ufffd here"],
];

/** One value, made by the first caller and handed to every caller after it — a failure too, with its own reason. */
export function once<T>(make: () => Promise<T>): () => Promise<T> {
  let made: Promise<T> | undefined;
  return () => (made ??= make());
}

/** The text a commit holds at `path`, byte for byte: git's own answer, never trimmed. */
export function textAtCommit(repo: string, rev: string, path: string): string {
  if (!repo.startsWith(tmpdir() + sep)) throw new Error(`refused: ${repo} is not under the temporary directory`);
  const env = { PATH: process.env.PATH, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
  return execFileSync("git", ["-C", repo, "show", `${rev}:${path}`], { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

/** `text` ends with exactly these lines — the last of them the empty one after the final newline. */
export function expectLastLines(text: string, lines: string[]): void {
  const ending = lines.join("\n");
  expect(text.slice(-ending.length)).toBe(ending);
}

/** The keys of a lock file's text, in the order the text holds them. */
export const keysOf = (text: string): string[] => Object.keys(JSON.parse(text) as object);

/** What a lock file's text records as `remade` — undefined when it holds no such key. */
export const remadeOf = (text: string): unknown => (JSON.parse(text) as { remade?: unknown }).remade;

/** A lock file's text with `remade` added as its last key — written by hand, as the tool never writes a bad one. */
export const withRemade = (text: string, remade: unknown): string => json({ ...(JSON.parse(text) as object), remade });

/** `lock <piece> [<dir>…] --anew <reason>` through the fixture's own entry. */
export const lockAnew = (repo: string, piece: string, reason: string, ...dirs: string[]): Promise<Answer> =>
  command(repo, ["lock", piece, ...dirs, "--anew", reason]);

/** The same, and the lock file stands in the working tree — or this is an error that says what the command said. */
export async function writeLockAnew(repo: string, piece: string, reason: string, ...dirs: string[]): Promise<Answer> {
  const answer = await lockAnew(repo, piece, reason, ...dirs);
  if (answer.code !== 0) throw new Error(`lock ${piece} --anew ended with ${answer.code}: ${tail(answer)}`);
  return answer;
}

/** Every path a commit changes against its parent, in git's order. */
export const changedBy = (repo: string, commitId: string): string[] =>
  git(repo, "diff-tree", "--no-commit-id", "--name-only", "-r", commitId).split("\n").filter((path) => path !== "");

/** Stages these pieces' lock files and commits them — a commit of lock files alone, seen to be one; answers its id. */
export function commitLocksAlone(repo: string, message: string, ...pieces: string[]): string {
  git(repo, "add", "--", ...pieces.map(lockPathOf));
  const made = commit(repo, message);
  const expected = pieces.map(lockPathOf).sort();
  if (JSON.stringify(changedBy(repo, made)) !== JSON.stringify(expected)) {
    throw new Error(`the commit of lock files alone changed ${changedBy(repo, made).join(", ")}, not ${expected.join(", ")}`);
  }
  return made;
}

/** A copy of a repository a case built, beside the fixture's original: a case that writes, writes in its own copy. */
export function copyOfRepository(fixture: Fixture, repo: string): string {
  const copy = mkdtempSync(join(fixture.directory, "step-"));
  cpSync(repo, copy, { recursive: true, verbatimSymlinks: true });
  return copy;
}

/**
 * The trap of SPEC §5.5, in `repo`: a locked test changed, the piece's lock made
 * again, and both committed together with a path no lock protects. Answers that
 * commit, seen to change exactly those three paths.
 */
export async function trap(repo: string): Promise<string> {
  stage(repo, VALUE_TEST, `${read(repo, VALUE_TEST)}// changed, and locked again with the evidence of the run\n`);
  await writeLock(repo, PIECE);
  git(repo, "add", "--", LOCK_PATH);
  stage(repo, EVIDENCE, "LOCK_WRITTEN piece=piece-a — the evidence of the run, committed with the lock\n");
  const impure = commit(repo, "the lock made again, committed together with the evidence of its run");
  const expected = [EVIDENCE, LOCK_PATH, VALUE_TEST];
  if (JSON.stringify(changedBy(repo, impure)) !== JSON.stringify(expected)) throw new Error(`the trap changed ${changedBy(repo, impure).join(", ")}`);
  return impure;
}

/** The fixture's second subject directory locked as the other piece, the inventory naming both, committed alone. */
export async function lockTheOtherPieceAlone(repo: string): Promise<string> {
  await writeLock(repo, OTHER_PIECE, OTHER_SUBJECT);
  write(repo, INVENTORY, json({ pieces: [{ piece: PIECE, lock: true }, { piece: OTHER_PIECE, lock: true }] }));
  git(repo, "add", "--", "foundation/locks");
  return commit(repo, `the lock of ${OTHER_PIECE}, alone`);
}

/** `verify <args>` with the install witnessed instead of done: a verify that stops at the structure starts no `pnpm`. */
export async function verifyWitnessed(fixture: Fixture, repo: string, args: string[]): Promise<{ answer: Answer; installStarted: boolean }> {
  const witness = witnessedInstall(fixture.directory);
  const answer = await command(repo, ["verify", ...args], { path: witness.path });
  return { answer, installStarted: witness.started() };
}

/** The `NOTE lock-remade …` lines of an answer, in the order printed. */
export const remadeNotesOf = (answer: Answer): string[] => answer.lines.filter((line) => line.startsWith("NOTE lock-remade"));

/** The `REMADE …` lines of an answer, in the order printed. */
export const remadeLinesOf = (answer: Answer): string[] => answer.lines.filter((line) => line.startsWith("REMADE"));

/** `note` said once, before every offence and before the verdict (SPEC §5.4 item 2). */
export function expectTheNote(answer: Answer, note: string): void {
  expect(remadeNotesOf(answer), tail(answer)).toEqual([note]);
  const said = answer.lines.indexOf(note);
  const offences = answer.lines.flatMap((line, at) => (line.startsWith("OFFENCE ") ? [at] : []));
  for (const offence of offences) expect(said, `the note stands after ${answer.lines[offence]}`).toBeLessThan(offence);
  expect(said).toBeLessThan(answer.lines.length - 1);
}

/** Green for `piece`: not one offence line, the last line LOCK_GREEN piece=<piece>, exit 0. */
export function expectGreenOf(answer: Answer, piece: string): void {
  expect(offencesOf(answer), tail(answer)).toEqual([]);
  expect(verdictOf(answer)).toMatchObject({ word: "LOCK_GREEN", fields: { piece } });
  expect(answer.code).toBe(0);
}

/** Red for `piece` by one offence alone — lock-commit-impure <that commit> <path> — exit 1. */
export function expectImpureBy(answer: Answer, piece: string, impure: string, path: string): void {
  const offences = offencesOf(answer);
  expect(offences.map((offence) => offence.kind), tail(answer)).toEqual(["lock-commit-impure"]);
  const [named, ...said] = offences[0]?.detail.split(" ") ?? [];
  expect(namesCommit(named, impure), `${named} does not name ${impure}`).toBe(true);
  expect(said.join(" ")).toBe(path);
  expect(verdictOf(answer)).toMatchObject({ word: "LOCK_RED", fields: { piece, offences: "1" } });
  expect(answer.code).toBe(1);
}
