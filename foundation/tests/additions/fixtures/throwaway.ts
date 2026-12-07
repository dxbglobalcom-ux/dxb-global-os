// The throwaway repositories of piece 11's SPEC §6, and the command as it is run on them.
//
// Every repository here is made under the system's temporary directory by the case that uses it, and
// removed by that case's file. Its git runs blind to the user's and the system's configuration, under
// an identity and dates of its own; no call here names this repository.
import { execFile, execFileSync } from "node:child_process";
import { chmodSync, cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

/** The package under test, found from this file's place — never from the working directory. */
export const TOOL = fileURLToPath(new URL("../../../additions/", import.meta.url));
export const CLI = join(TOOL, "src", "cli.ts");

export const USAGE = "usage: cli.ts --folder <dir> --subject <name> --range <from>..<to> [--repo <dir>]";

/** Git with the machine's configuration switched off, an identity of the fixture's own, and nothing else of the caller's. */
const BLIND_GIT = {
  PATH: process.env.PATH,
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "The Additions Fixture",
  GIT_AUTHOR_EMAIL: "fixture@additions.invalid",
  GIT_COMMITTER_NAME: "The Additions Fixture",
  GIT_COMMITTER_EMAIL: "fixture@additions.invalid",
};

/** 2026-01-01T00:00:00Z; each commit of a repository is one minute after the one made before it. */
const FIRST_DATE = 1_767_225_600;
const commitsMade = new Map<string, number>();

function nextDate(repo: string): Record<string, string> {
  const made = commitsMade.get(repo) ?? 0;
  commitsMade.set(repo, made + 1);
  const date = `${FIRST_DATE + made * 60} +0000`;
  return { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date };
}

/** `git -C <repo> <args>`, what it printed with its last newline cut. Only a repository under the temporary directory. */
export function git(repo: string, ...args: string[]): string {
  return gitDated(repo, {}, args);
}

function gitDated(repo: string, dates: Record<string, string>, args: string[]): string {
  if (!repo.startsWith(tmpdir() + sep)) throw new Error(`refused: ${repo} is not under the temporary directory`);
  const printed = execFileSync("git", ["-C", repo, ...args], { env: { ...BLIND_GIT, ...dates }, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return printed.replace(/\n$/, "");
}

/**
 * The directories one test file makes. `repository()` is an empty git repository on the branch `main`,
 * `directory()` a plain one; `removeAll` removes exactly those, and is the file's `afterEach`.
 */
export function throwaways(): { repository: () => string; directory: () => string; removeAll: () => void } {
  const made: string[] = [];
  const directory = (): string => {
    const dir = mkdtempSync(join(tmpdir(), "dxb-additions-"));
    made.push(dir);
    return dir;
  };
  return {
    directory,
    repository: () => {
      const repo = directory();
      git(repo, "init", "-q", "-b", "main");
      return repo;
    },
    removeAll: () => {
      for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
    },
  };
}

/** Writes one file of the working tree, its directories made; stages nothing. */
export function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

/** Makes `path` a symbolic link to `target` in the working tree, in place of a file standing there; stages nothing. */
export function link(repo: string, path: string, target: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  rmSync(join(repo, path), { force: true });
  symlinkSync(target, join(repo, path));
}

export const makeExecutable = (repo: string, path: string): void => chmodSync(join(repo, path), 0o755);

/** Removes a tracked file from the working tree and the index. */
export const remove = (repo: string, path: string): void => void git(repo, "rm", "-q", "--", path);

/** Moves a tracked file with `git mv`, the new path's directories made. */
export function move(repo: string, from: string, to: string): void {
  mkdirSync(dirname(join(repo, to)), { recursive: true });
  git(repo, "mv", "--", from, to);
}

/** Stages everything and commits it at the repository's next date; answers the commit's full id. */
export function commitAll(repo: string, message: string): string {
  git(repo, "add", "-A");
  gitDated(repo, nextDate(repo), ["commit", "-q", "-m", message]);
  return git(repo, "rev-parse", "HEAD");
}

/** Merges `branch` into the branch checked out, always as a merge commit; answers its full id. */
export function merge(repo: string, branch: string, message: string): string {
  gitDated(repo, nextDate(repo), ["merge", "-q", "--no-ff", "-m", message, branch]);
  return git(repo, "rev-parse", "HEAD");
}

/** The text's lines, each ended by one newline. */
export const lines = (...each: string[]): string => each.map((line) => `${line}\n`).join("");

// ---- the command

export type Ran = { code: number; stdout: string; stderr: string; lines: string[] };

/**
 * `node <entry> <args>` in `cwd`, the entry the package's own unless a case names a copy. Its environment is
 * PATH and the machine's git configuration switched off: the repository's own configuration still applies.
 */
export function command(args: string[], cwd: string, entry: string = CLI): Promise<Ran> {
  const env = { PATH: process.env.PATH, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [entry, ...args], { cwd, env, timeout: 60_000 }, (error, stdout, stderr) => {
      const printed = stdout.split("\n").filter((line) => line !== "");
      if (error === null) resolve({ code: 0, stdout, stderr, lines: printed });
      else if (typeof error.code === "number") resolve({ code: error.code, stdout, stderr, lines: printed });
      else reject(new Error(`the command did not end by itself: ${error.message}`));
    });
  });
}

/** What a command printed, to say why an expectation on it failed. */
export const shown = (ran: Ran): string => `exit ${ran.code}\n${ran.stdout}\n${ran.stderr}`.slice(-2_000);

/**
 * A copy of the package, its `node_modules` left out, placed at `foundation/additions/` in `repo`'s working
 * tree and left untracked: a command whose own file lies in that repository. Answers the copy's `cli.ts`.
 */
export function copyOfTheCommandInto(repo: string): string {
  const copy = join(repo, "foundation", "additions");
  cpSync(TOOL, copy, { recursive: true, filter: (source) => basename(source) !== "node_modules" });
  return join(copy, "src", "cli.ts");
}
