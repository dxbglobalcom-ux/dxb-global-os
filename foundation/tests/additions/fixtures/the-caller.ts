// What a caller brings to the report of additions (piece 11's SPEC §5, "After the blind audit"): an
// environment of its own, a PATH whose first git is not git, and a git directory measured with Node alone.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CLI } from "./throwaway.ts";
import type { Ran } from "./throwaway.ts";

/**
 * The command run as throwaway.ts's `command` runs it — PATH and the machine's git configuration switched
 * off — with `caller` added to its environment, a word of `caller` taking the place of the same word there.
 */
export function commandWith(caller: Record<string, string>, args: string[], cwd: string): Promise<Ran> {
  const env = { PATH: process.env.PATH, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", ...caller };
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [CLI, ...args], { cwd, env, timeout: 60_000 }, (error, stdout, stderr) => {
      const printed = stdout.split("\n").filter((line) => line !== "");
      if (error === null) resolve({ code: 0, stdout, stderr, lines: printed });
      else if (typeof error.code === "number") resolve({ code: error.code, stdout, stderr, lines: printed });
      else reject(new Error(`the command did not end by itself: ${error.message}`));
    });
  });
}

/** Runs `call` with `caller` set in this process's environment, and puts every word back as it was. */
export function withEnvironment<T>(caller: Record<string, string>, call: () => T): T {
  const before = new Map(Object.keys(caller).map((name) => [name, process.env[name]]));
  Object.assign(process.env, caller);
  try {
    return call();
  } finally {
    for (const [name, value] of before) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
}

/** What `call` threw; a failure of the case when it threw nothing. */
export function thrownBy(call: () => unknown): unknown {
  try {
    call();
  } catch (thrown) {
    return thrown;
  }
  throw new Error("the call threw nothing");
}

/** How many bytes stand at `path`: 0 when nothing is there. */
export const bytesAt = (path: string): number => (existsSync(path) ? statSync(path).size : 0);

/** Writes `git` into `directory`: a script that appends one line to `marker` and exits 1. */
export function fakeGitIn(directory: string, marker: string): void {
  writeFileSync(join(directory, "git"), `#!/bin/sh\necho "git $*" >> '${marker}'\nexit 1\n`);
  chmodSync(join(directory, "git"), 0o755);
}

/**
 * The git directory of `repo` as Node reads it, no git call made: the hash of the index's bytes, and every
 * entry under `.git` — each directory by its path, each file by its path and size — sorted.
 */
export function gitDirectoryOf(repo: string): { index: string; entries: string[] } {
  const gitDir = join(repo, ".git");
  const entries: string[] = [];
  const walk = (relative: string): void => {
    for (const entry of readdirSync(join(gitDir, relative), { withFileTypes: true })) {
      const path = relative === "" ? entry.name : `${relative}/${entry.name}`;
      if (entry.isDirectory()) {
        entries.push(`dir ${path}`);
        walk(path);
      } else entries.push(`file ${path} ${statSync(join(gitDir, path)).size}`);
    }
  };
  walk("");
  const index = createHash("sha256").update(readFileSync(join(gitDir, "index"))).digest("hex");
  return { index, entries: entries.sort() };
}
