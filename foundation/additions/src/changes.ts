// What git says of a range: its two ends, and every commit of it read by itself against its first
// parent (piece 11's SPEC §4). The only file that runs git; nothing it runs writes a file, a ref or an
// object, and nothing the user's or the repository's configuration says changes what it reads.
import { spawnSync } from "node:child_process";
import type { Kind } from "./index.ts";
import { Refused } from "./refused.ts";

/** One commit of a range and every path it changed, with the kind of each change. */
export type ReadCommit = { id: string; changes: { path: string; kind: Kind }[] };
/** A range as git resolved it: the full ids of its two ends, and its commits oldest first. */
export type ReadRange = { from: string; to: string; commits: ReadCommit[] };

/** Before every command: no pager, no replaced objects, no index refresh, paths as their own bytes. */
const BLIND = ["--no-pager", "--no-replace-objects", "--no-optional-locks", "-c", "core.quotePath=false"];

/** The environment's words that would send git to another repository, index or object store than the one named. */
const ELSEWHERE = [
  "GIT_DIR",
  "GIT_WORK_TREE",
  "GIT_INDEX_FILE",
  "GIT_OBJECT_DIRECTORY",
  "GIT_ALTERNATE_OBJECT_DIRECTORIES",
  "GIT_COMMON_DIR",
  "GIT_NAMESPACE",
  "GIT_EXTERNAL_DIFF",
];

/** git's letter of a change, with rename detection off: a type change is a modification (SPEC §4). */
const KINDS: Record<string, Kind> = { A: "added", M: "modified", T: "modified", D: "deleted" };

/** The range `<from>..<to>` of `repository`, every commit of it read — or a refusal of the range or the repository. */
export function readRange(repository: string, range: string): ReadRange {
  const [fromWord, toWord] = sidesOf(range);
  if (repository === "" || git(repository, ["rev-parse", "--git-dir"]) === undefined)
    throw new Refused(`not a git repository: ${JSON.stringify(repository)}`);
  const from = commitOf(repository, fromWord);
  const to = commitOf(repository, toWord);
  const listed = git(repository, ["rev-list", "--reverse", "--date-order", "--parents", to, `^${from}`]);
  if (listed === undefined) throw new Error(`git could not list the commits of ${from}..${to}`);
  const commits = listed.split("\n").filter((line) => line !== "").map((line) => {
    const [id = "", firstParent] = line.split(" ");
    return { id, changes: changesOf(repository, id, firstParent) };
  });
  return { from, to, commits };
}

/** The two sides of a range of exactly one `..`, neither empty nor read as an option — or a refusal. */
function sidesOf(range: string): [string, string] {
  const at = range.indexOf("..");
  if (at === -1 || at !== range.lastIndexOf("..")) throw new Refused(`the range is not <from>..<to>: ${JSON.stringify(range)}`);
  const sides: [string, string] = [range.slice(0, at), range.slice(at + 2)];
  for (const side of sides) {
    if (side === "") throw new Refused(`the range has a side missing: ${JSON.stringify(range)}`);
    if (side.startsWith("-") || side.includes("\0")) throw new Refused(`a side of the range is not a revision: ${JSON.stringify(side)}`);
  }
  return sides;
}

/** The full id of the commit `revision` names — or a refusal when it names none. */
function commitOf(repository: string, revision: string): string {
  const id = git(repository, ["rev-parse", "--verify", "--quiet", "--end-of-options", `${revision}^{commit}`])?.trim();
  if (id === undefined || id === "") throw new Refused(`the revision names no commit: ${JSON.stringify(revision)}`);
  return id;
}

/** Every path one commit changed against its first parent, or against the empty tree when it has none. */
function changesOf(repository: string, id: string, firstParent: string | undefined): ReadCommit["changes"] {
  const against = firstParent === undefined ? ["--root", id] : [firstParent, id];
  const printed = git(repository, [
    "diff-tree", "-r", "-z", "--no-commit-id", "--name-status", "--no-renames", "--no-relative",
    "--no-ext-diff", "--no-textconv", "--no-color", "--ignore-submodules=none", ...against,
  ]);
  if (printed === undefined) throw new Error(`git could not read the changes of ${id}`);
  const fields = printed.split("\0");
  const changes: ReadCommit["changes"] = [];
  for (let at = 0; at + 1 < fields.length; at += 2) {
    const letter = fields[at] ?? "";
    const kind = KINDS[letter];
    if (kind === undefined) throw new Error(`git printed a change of an unknown kind ${JSON.stringify(letter)} in ${id}`);
    changes.push({ path: fields[at + 1] ?? "", kind });
  }
  return changes;
}

/** What `git -C <repository> <args>` printed, read as UTF-8 — or undefined when git did not succeed. */
function git(repository: string, args: string[]): string | undefined {
  const env = { ...process.env };
  for (const name of ELSEWHERE) delete env[name];
  const ran = spawnSync("git", ["-C", repository, ...BLIND, ...args], { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 });
  if (ran.error !== undefined) throw ran.error;
  return ran.status === 0 ? ran.stdout : undefined;
}
