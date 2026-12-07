import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Refused, reportOf } from "@dxb-foundation/additions";
import { WEB } from "./fixtures/the-office.ts";
import { command, commitAll, git, shown, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §5, "After the blind audit" (T4): a history that is not whole is refused, exit 1 — a shallow
// repository, or one that holds a grafts file in its git directory. A range read there could print a
// clean text over commits it never saw. Measured by hand first (git 2.53): a clone of depth 1 resolves
// only its tip, and reads that tip as a commit with no parent; a grafts file is still obeyed by git,
// `--no-replace-objects` or not, with only a hint on stderr.

const made = throwaways();
afterEach(made.removeAll);

/** A repository whose main holds three commits, each adding one file outside the office; answers it and its first and last commit. */
function threeCommits(): { repo: string; first: string; last: string } {
  const repo = made.repository();
  write(repo, "tools/one.ts", "export const one = 1;\n");
  const first = commitAll(repo, "one");
  write(repo, "tools/two.ts", "export const two = 2;\n");
  commitAll(repo, "two");
  write(repo, "tools/three.ts", "export const three = 3;\n");
  return { repo, first, last: commitAll(repo, "three") };
}

/** A local clone of a repository of three commits, `depth` commits deep: no network, a file:// address. */
function shallowClone(depth: number): string {
  const { repo } = threeCommits();
  const clone = made.directory();
  git(clone, "clone", "-q", "--depth", String(depth), `file://${repo}`, ".");
  return clone;
}

/** A repository of three commits whose git directory holds `info/grafts` making the last commit a root; answers it and its range. */
function grafted(): { repo: string; range: string } {
  const { repo, first, last } = threeCommits();
  writeFileSync(join(repo, ".git", "info", "grafts"), `${last}\n`);
  return { repo, range: `${first}..${last}` };
}

const HISTORIES: [string, () => { repo: string; range: string }][] = [
  ["a shallow clone of depth 1, its one commit read as an empty range", () => ({ repo: shallowClone(1), range: "main..main" })],
  ["a shallow clone of depth 2, a range that resolves in it", () => ({ repo: shallowClone(2), range: "main~1..main" })],
  ["a repository with a file info/grafts in its git directory", grafted],
];

describe("the command", () => {
  it.each(HISTORIES)("%s is refused with exit 1, and nothing is reported", async (_what, historyOf) => {
    const { repo, range } = historyOf();
    const ran = await command(["--folder", "offices/web", "--subject", "web", "--range", range, "--repo", repo], made.directory());

    expect(ran.lines.at(-1) ?? "(nothing on stdout)", shown(ran)).toMatch(/^ADDITIONS_REFUSED \S/);
    expect(ran.stdout).not.toContain("ADDITIONS_REPORTED");
    expect(ran.code).toBe(1);
  });

  it("the same range on the clone's source, whole, is reported: what refuses is the history, not the range", async () => {
    const { repo } = threeCommits();
    const ran = await command(["--folder", "offices/web", "--subject", "web", "--range", "main~1..main", "--repo", repo], made.directory());

    expect(ran.lines.at(-1), shown(ran)).toBe("ADDITIONS_REPORTED outside=1 generated=0");
    expect(ran.code).toBe(0);
  });
});

describe("reportOf", () => {
  it.each(HISTORIES)("%s throws Refused", (_what, historyOf) => {
    const { repo, range } = historyOf();
    expect(() => reportOf(repo, WEB, range)).toThrow(Refused);
  });
});
