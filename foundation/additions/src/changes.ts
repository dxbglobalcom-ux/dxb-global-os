// What git says of a range: its two ends, and every commit of it read by itself against its first
// parent (piece 11's SPEC §4). The only file that runs git; nothing it runs writes a file, a ref or an
// object, and nothing the caller's environment or the user's or the repository's configuration says
// changes what it reads. A failure of git is thrown as an Error, never as a Refused (SPEC §5, after the audit).
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Kind } from "./index.ts";
import { Refused } from "./refused.ts";

/** One commit of a range and every path it changed, with the kind of each change. */
export type ReadCommit = { id: string; changes: { path: string; kind: Kind }[] };
/** A range as git resolved it: the full ids of its two ends, and its commits oldest first. */
export type ReadRange = { from: string; to: string; commits: ReadCommit[] };

/**
 * Before every command: no pager, no replaced objects, no index refresh, paths as their own bytes. The two
 * words after them stand above the repository's own configuration: no program it names for its index is
 * run (git runs one even over an index that is not there), and a commit's parents and tree are read from
 * the commit itself, never from a commit-graph file, which git does not check against the commits.
 */
const BLIND = [
  "--no-pager", "--no-replace-objects", "--no-optional-locks", "-c", "core.quotePath=false",
  "-c", "core.fsmonitor=false", "-c", "core.commitGraph=false",
];

/**
 * git's whole environment, made from nothing for each call: of the caller's only PATH, so no GIT_DIR,
 * GIT_GRAFT_FILE, GIT_SHALLOW_FILE, GIT_TRACE* or GIT_CONFIG_* of the caller's reaches git. LC_ALL=C keeps
 * the one message of git that is read (`refuseUnlessWhole`) untranslated. The index is named as no file:
 * git then reads none — `diff-tree` reads the repository's before any tree — so only commits are read
 * (SPEC §4), and a split index's shared file keeps its time.
 */
const environmentOfGit = (): Record<string, string> => ({
  ...(process.env.PATH === undefined ? {} : { PATH: process.env.PATH }),
  LC_ALL: "C",
  GIT_INDEX_FILE: "",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_NO_REPLACE_OBJECTS: "1",
  GIT_OPTIONAL_LOCKS: "0",
  GIT_TERMINAL_PROMPT: "0",
  GIT_NO_LAZY_FETCH: "1",
});

/** git's letter of a change, with rename detection off: a type change is a modification (SPEC §4). */
const KINDS: Record<string, Kind> = { A: "added", M: "modified", T: "modified", D: "deleted" };

/** Strict: bytes that are not valid UTF-8 throw; a leading byte-order mark is kept as part of the text. */
const UTF8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

/** The range `<from>..<to>` of `repository`, every commit of it read — or a refusal of the range or the repository. */
export function readRange(repository: string, range: string): ReadRange {
  const [fromWord, toWord] = sidesOf(range);
  refuseUnlessWhole(repository);
  const from = commitOf(repository, fromWord);
  const to = commitOf(repository, toWord);
  const listed = utf8Of(git(repository, ["rev-list", "--reverse", "--date-order", "--parents", to, `^${from}`]), `the commits of ${from}..${to}`);
  const commits = listed.split("\n").filter((line) => line !== "").map((line) => {
    const [id = "", firstParent] = line.split(" ");
    return { id, changes: changesOf(repository, id, firstParent) };
  });
  return { from, to, commits };
}

/** The two sides of a range of exactly one `..`, neither empty, nor read as an option, nor negated — or a refusal. */
function sidesOf(range: string): [string, string] {
  const at = range.indexOf("..");
  if (at === -1 || at !== range.lastIndexOf("..")) throw new Refused(`the range is not <from>..<to>: ${JSON.stringify(range)}`);
  const sides: [string, string] = [range.slice(0, at), range.slice(at + 2)];
  for (const side of sides) {
    if (side === "") throw new Refused(`the range has a side missing: ${JSON.stringify(range)}`);
    // A side written `^<revision>` is answered by `rev-parse --verify` with exit 0 and `^<id>`: no commit's name.
    if (side.startsWith("-") || side.startsWith("^") || side.includes("\0")) throw new Refused(`a side of the range is not a revision: ${JSON.stringify(side)}`);
  }
  return sides;
}

/**
 * Refuses a `repository` that is no git repository, or whose history is not whole: shallow, or with
 * `info/grafts` in its common git directory, which git obeys even with replaced objects off (SPEC §5).
 */
function refuseUnlessWhole(repository: string): void {
  const notARepository = (): Refused => new Refused(`not a git repository: ${JSON.stringify(repository)}`);
  // An empty word would be no `-C` at all to git: the working directory would be read.
  if (repository === "" || statSync(repository, { throwIfNoEntry: false })?.isDirectory() !== true) throw notARepository();
  const ran = run(repository, ["rev-parse", "--path-format=absolute", "--git-common-dir", "--is-shallow-repository"]);
  // The one message of git that is read: discovery that finds no repository dies with "fatal: not a git
  // repository (or any …)", untranslated under LC_ALL=C. Its exit, 128, is every fatal's — a broken
  // configuration's too ("fatal: bad config line …") — so the exit alone cannot tell the caller's word.
  if (ran.status !== 0 && /^fatal: not a git repository\b/m.test(ran.stderr)) throw notARepository();
  if (ran.status !== 0) throw failureOf("rev-parse", ran);
  // Two lines: the common git directory's path (which may itself hold a newline), then "true" or "false".
  const printed = utf8Of(ran.stdout, "the git directory's path").replace(/\n$/, "");
  const cut = printed.lastIndexOf("\n");
  const commonDirectory = printed.slice(0, cut);
  const shallow = printed.slice(cut + 1);
  if (shallow !== "true" && shallow !== "false") throw new Error(`git printed no answer to whether the repository is shallow: ${JSON.stringify(printed)}`);
  if (shallow === "true") throw new Refused("the repository is shallow: its history is not whole");
  if (existsSync(join(commonDirectory, "info", "grafts"))) throw new Refused("the repository holds info/grafts: its history is not whole");
}

/** The full id of the commit `revision` names — or a refusal when it names none. */
function commitOf(repository: string, revision: string): string {
  const ran = run(repository, ["rev-parse", "--verify", "--quiet", "--end-of-options", `${revision}^{commit}`]);
  // With --verify --quiet git answers a revision that names no commit with exit 1 and nothing said; it
  // dies with 128 on everything else.
  if (ran.status === 1) throw new Refused(`the revision names no commit: ${JSON.stringify(revision)}`);
  if (ran.status !== 0) throw failureOf("rev-parse", ran);
  const id = utf8Of(ran.stdout, "a commit's id").trim();
  if (!/^[0-9a-f]+$/.test(id)) throw new Error(`git printed no commit id for ${JSON.stringify(revision)}: ${JSON.stringify(id)}`);
  return id;
}

/** Every path one commit changed against its first parent, or against the empty tree when it has none. */
function changesOf(repository: string, id: string, firstParent: string | undefined): ReadCommit["changes"] {
  const against = firstParent === undefined ? ["--root", id] : [firstParent, id];
  const printed = git(repository, [
    "diff-tree", "-r", "-z", "--no-commit-id", "--name-status", "--no-renames", "--no-relative",
    "--no-ext-diff", "--no-textconv", "--no-color", "--ignore-submodules=none", ...against,
  ]);
  const fields = utf8Of(printed, `a path the commit ${id} changed`).split("\0");
  // Each record is a letter and a path, each ended by NUL: a whole list leaves one empty field after the
  // last NUL, and the rest pair up. Anything else ends in the middle of a record.
  if (fields.pop() !== "" || fields.length % 2 !== 0) throw new Error(`git's list of the changes of ${id} ends in the middle of a record`);
  const changes: ReadCommit["changes"] = [];
  for (let at = 0; at + 1 < fields.length; at += 2) {
    const letter = fields[at] ?? "";
    const kind = KINDS[letter];
    if (kind === undefined) throw new Error(`git printed a change of an unknown kind ${JSON.stringify(letter)} in ${id}`);
    changes.push({ path: fields[at + 1] ?? "", kind });
  }
  return changes;
}

/** How one git call ended: its exit (null when a signal ended it), its bytes on stdout, its stderr. */
type Ran = { status: number | null; stdout: Uint8Array; stderr: string };

/** `git -C <repository> <args>` in git's own environment, run to its end; a git that could not be run throws. */
function run(repository: string, args: string[]): Ran {
  const ran = spawnSync("git", ["-C", repository, ...BLIND, ...args], { env: environmentOfGit(), stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 });
  if (ran.error !== undefined) throw ran.error;
  return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr.toString("utf8") };
}

/** The bytes `git -C <repository> <args>` printed — or, when it did not succeed, a failure of git thrown. */
function git(repository: string, args: string[]): Uint8Array {
  const ran = run(repository, args);
  if (ran.status !== 0) throw failureOf(args[0] ?? "", ran);
  return ran.stdout;
}

/** A failure of git, said with its first line on stderr: an Error, never a refusal. */
const failureOf = (command: string, ran: Ran): Error =>
  new Error(`git ${command} failed (${ran.status === null ? "ended by a signal" : `exit ${ran.status}`}): ${ran.stderr.trim().split("\n")[0] || "nothing on stderr"}`);

/** `bytes` read strictly as UTF-8; `what` names them in the failure when they are not. */
function utf8Of(bytes: Uint8Array, what: string): string {
  try {
    return UTF8.decode(bytes);
  } catch {
    throw new Error(`${what} is not valid UTF-8`);
  }
}
