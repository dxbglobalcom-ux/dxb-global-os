import { spawn } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
import { CLI, commitAll, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §5 and §8: exit 1 is a refusal and nothing else; a failure that is no refusal is exit 70, its
// reason on standard error. Measured by hand first (Node 22): a text written to a standard output whose
// reader has gone ends the process with Node's own exit for an error nobody caught — 1, the refusal's.

const made = throwaways();
afterEach(made.removeAll);

/** A repository of two commits, the second adding one outside path. */
function oneAddition(): string {
  const repo = made.repository();
  write(repo, "README.md", "the fixture\n");
  commitAll(repo, "base");
  write(repo, "tools/new.ts", "export const added = true;\n");
  commitAll(repo, "one addition");
  return repo;
}

/**
 * The command as throwaway.ts's `command` runs it, its standard output closed at the reader's end before
 * it has written a byte; answers its exit (null when a signal ended it) and what it wrote to standard error.
 */
function commandWithNoReader(args: string[], cwd: string): Promise<{ code: number | null; stderr: string }> {
  const env = { PATH: process.env.PATH, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI, ...args], { cwd, env, stdio: ["ignore", "pipe", "pipe"], timeout: 60_000 });
    child.stdout.destroy();
    let stderr = "";
    child.stderr.on("data", (chunk) => (stderr += String(chunk)));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, stderr }));
  });
}

describe("a standard output whose reader has gone", () => {
  it.each([
    ["a report", "main~1..main"],
    ["a refusal", "main~1..no-such-revision"],
    ["the usage line", undefined],
  ])("%s that cannot be written is a failure: exit 70, the reason on stderr", async (_what, range) => {
    const words = range === undefined ? ["--unknown"] : ["--folder", "offices/web", "--subject", "web", "--range", range, "--repo", oneAddition()];
    const ran = await commandWithNoReader(words, made.directory());

    expect(ran.code, ran.stderr.slice(-2_000)).toBe(70);
    expect(ran.stderr.trim()).not.toBe("");
  });
});
