import { appendFileSync, cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Refused, reportOf } from "@dxb-foundation/additions";
import { gitDirectoryOf, thrownBy } from "./fixtures/the-caller.ts";
import { WEB, WEB_HEADER, webText } from "./fixtures/the-office.ts";
import { command, commitAll, git, lines, shown, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §5, "After the blind audit" (T4): a failure of git that is not the caller's word is never a
// refusal and never a report — exit 70, nothing on stdout, the reason on stderr; and a path that is not
// valid UTF-8 stops the report the same way, its commit named. Measured by hand first (git 2.53): a broken
// `.git/config` fails every call with "fatal: bad config line …" and exit 128, `rev-parse --git-dir`
// included; `diff-tree --name-status` reads trees, not blobs, so a missing tree fails it ("unable to read
// tree", 128) where a missing blob does not; with a promisor remote that holds the tree, git fetches it
// unasked and writes a pack into the git directory; with lazy fetching off it fails as without one.

const made = throwaways();
afterEach(made.removeAll);

const WEB_WORDS = ["--folder", "offices/web", "--subject", "web"];

/** A repository of two commits, the second adding `tools/a.ts` in a directory of its own; answers it and both commits. */
function twoCommits(): { repo: string; base: string; added: string } {
  const repo = made.repository();
  write(repo, "README.md", "the fixture\n");
  const base = commitAll(repo, "base");
  write(repo, "tools/a.ts", "export const a = 1;\n");
  return { repo, base, added: commitAll(repo, "tools/a.ts") };
}

/** Removes the loose object file of the tree `tools` of `commit`, by its exact path; answers the tree's id. */
function removeToolsTree(repo: string, commit: string): string {
  const tree = git(repo, "rev-parse", `${commit}:tools`);
  rmSync(join(repo, ".git", "objects", tree.slice(0, 2), tree.slice(2)));
  return tree;
}

/** The command on `range`, expected to fail as git failed: exit 70, nothing on stdout, a reason on stderr; answers the stderr. */
async function expectAFailureOfGit(repo: string, range: string): Promise<string> {
  const ran = await command([...WEB_WORDS, "--range", range, "--repo", repo], made.directory());
  expect(ran.code, shown(ran)).toBe(70);
  expect(ran.stdout).toBe("");
  expect(ran.stderr.trim()).not.toBe("");
  return ran.stderr;
}

/** reportOf on `range`, expected to throw an Error that is not a Refused; answers its message. */
function expectAnErrorNotARefusal(repo: string, range: string): string {
  const thrown = thrownBy(() => reportOf(repo, WEB, range));
  expect(thrown).toBeInstanceOf(Error);
  expect(thrown).not.toBeInstanceOf(Refused);
  return (thrown as Error).message;
}

describe("a failure of git is not a refusal and not a report", () => {
  /** A repository of two commits whose own `.git/config` ends in a section git cannot parse. */
  function brokenConfiguration(): string {
    const { repo } = twoCommits();
    appendFileSync(join(repo, ".git", "config"), "[core\n\tbare = = false\n");
    return repo;
  }

  it("a repository whose own configuration is broken: the command exits 70", async () => {
    await expectAFailureOfGit(brokenConfiguration(), "main~1..main");
  });

  it("a repository whose own configuration is broken: reportOf throws an Error that is not Refused", () => {
    expectAnErrorNotARefusal(brokenConfiguration(), "main~1..main");
  });

  it("a tree of a commit in the range missing: the command exits 70, and no file appears in the git directory", async () => {
    const { repo, base, added } = twoCommits();
    removeToolsTree(repo, added);
    const before = gitDirectoryOf(repo);

    await expectAFailureOfGit(repo, `${base}..${added}`);
    expect(gitDirectoryOf(repo)).toEqual(before);
  });

  it("a tree of a commit in the range missing: reportOf throws an Error that is not Refused", () => {
    const { repo, base, added } = twoCommits();
    removeToolsTree(repo, added);
    expectAnErrorNotARefusal(repo, `${base}..${added}`);
  });

  /**
   * A repository of two commits made a partial clone of a promisor remote — a whole copy of it, on a
   * file:// address — and then the tree of its second commit removed: git could fetch it back.
   */
  function missingTreeAPromisorHolds(): { repo: string; range: string } {
    const { repo, base, added } = twoCommits();
    const promisor = made.directory();
    cpSync(repo, promisor, { recursive: true });
    git(repo, "config", "core.repositoryformatversion", "1");
    git(repo, "config", "extensions.partialClone", "origin");
    git(repo, "remote", "add", "origin", `file://${promisor}`);
    git(repo, "config", "remote.origin.promisor", "true");
    removeToolsTree(repo, added);
    return { repo, range: `${base}..${added}` };
  }

  it("a missing tree a promisor remote could give: nothing is fetched — exit 70, no file appears in the git directory", async () => {
    const { repo, range } = missingTreeAPromisorHolds();
    const before = gitDirectoryOf(repo);

    await expectAFailureOfGit(repo, range);
    expect(gitDirectoryOf(repo)).toEqual(before);
  });

  it("a missing tree a promisor remote could give: reportOf throws an Error that is not Refused, and nothing is fetched", () => {
    const { repo, range } = missingTreeAPromisorHolds();
    const before = gitDirectoryOf(repo);

    expectAnErrorNotARefusal(repo, range);
    expect(gitDirectoryOf(repo)).toEqual(before);
  });
});

describe("a path that is not valid UTF-8 stops the report", () => {
  /** Writes a file of the working tree whose name is `directory` followed by the raw bytes `name`. */
  function writeRawName(repo: string, directory: string, name: number[]): void {
    mkdirSync(join(repo, directory), { recursive: true });
    writeFileSync(Buffer.concat([Buffer.from(`${repo}/${directory}/`), Buffer.from(name)]), "x\n");
  }

  const NAMES: [string, string, number[][]][] = [
    ["two names, the bytes 61 80 and 61 81, that would read as one", "tools", [[0x61, 0x80], [0x61, 0x81]]],
    ["one name, the bytes 61 80", "tools", [[0x61, 0x80]]],
    ["one name, the bytes 61 80, inside the office's folder", "offices/web", [[0x61, 0x80]]],
  ];

  /** A repository whose second commit adds the raw names; answers it and both commits. */
  function rawNames(directory: string, names: number[][]): { repo: string; base: string; bad: string } {
    const repo = made.repository();
    write(repo, "README.md", "the fixture\n");
    const base = commitAll(repo, "base");
    for (const name of names) writeRawName(repo, directory, name);
    return { repo, base, bad: commitAll(repo, "names that are not UTF-8") };
  }

  it.each(NAMES)("%s: the command exits 70, the commit named on stderr, nothing on stdout", async (_what, directory, names) => {
    const { repo, base, bad } = rawNames(directory, names);
    const stderr = await expectAFailureOfGit(repo, `${base}..${bad}`);
    expect(stderr).toContain(bad);
  });

  it.each(NAMES)("%s: reportOf throws an Error that is not Refused, the commit named", (_what, directory, names) => {
    const { repo, base, bad } = rawNames(directory, names);
    expect(expectAnErrorNotARefusal(repo, `${base}..${bad}`)).toContain(bad);
  });

  it("a range that does not include the commit of those names still reports", () => {
    const { repo, bad } = rawNames("tools", [[0x61, 0x80], [0x61, 0x81]]);
    write(repo, "README.md", "changed after the names\n");
    const after = commitAll(repo, "after the names");

    expect(webText(repo, `${bad}..${after}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${bad}..${after} commits=1`,
        "inside folder=0 chain=0",
        "outside 1",
        `outside "README.md" modified@${after}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=1 generated=0",
      ),
    );
  });
});
