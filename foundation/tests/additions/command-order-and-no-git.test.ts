import { existsSync, utimesSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Refused, reportOf } from "@dxb-foundation/additions";
import { commandWith, fakeGitIn, gitDirectoryOf, thrownBy, withEnvironment } from "./fixtures/the-caller.ts";
import { WEB, WEB_HEADER } from "./fixtures/the-office.ts";
import { command, commitAll, git, lines, shown, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §5, "After the blind audit" (T4), for the command: the options in any order give the same text; a
// side of the range that reads like an option is refused before any git call is made; and the command
// writes nothing, measured with Node alone on a git directory whose index git would refresh if asked.

const made = throwaways();
afterEach(made.removeAll);

/** A repository of two commits, the second adding one outside path; answers it, both commits and the text of that range. */
function oneAddition(): { repo: string; base: string; added: string; text: string } {
  const repo = made.repository();
  write(repo, "README.md", "the fixture\n");
  const base = commitAll(repo, "base");
  write(repo, "tools/new.ts", "export const added = true;\n");
  const added = commitAll(repo, "one addition");
  const text = lines(
    WEB_HEADER,
    `range ${base}..${added} commits=1`,
    "inside folder=0 chain=0",
    "outside 1",
    `outside "tools/new.ts" added@${added}`,
    "generated 0",
    "ADDITIONS_REPORTED outside=1 generated=0",
  );
  return { repo, base, added, text };
}

describe("the options in another order give the same text", () => {
  it.each([
    ["--repo first, the rest reversed", ["--repo", "REPO", "--range", "RANGE", "--subject", "web", "--folder", "offices/web"]],
    ["--range first, --repo third", ["--range", "RANGE", "--folder", "offices/web", "--repo", "REPO", "--subject", "web"]],
    ["--subject first, --repo second, --range last", ["--subject", "web", "--repo", "REPO", "--folder", "offices/web", "--range", "RANGE"]],
  ])("%s", async (_what, words) => {
    const { repo, base, added, text } = oneAddition();
    const given = words.map((word) => (word === "REPO" ? repo : word === "RANGE" ? `${base}..${added}` : word));
    const ran = await command(given, made.directory());

    expect(ran.stdout, shown(ran)).toBe(text);
    expect(ran.code).toBe(0);
  });
});

describe("a side of the range that reads like an option is refused before any git call is made", () => {
  /** A directory holding a fake `git` that leaves a marker file when it runs; answers the PATH it heads and the marker. */
  function fakeGitFirst(): { path: string; marker: string } {
    const bin = made.directory();
    const marker = join(made.directory(), "git-was-called");
    fakeGitIn(bin, marker);
    return { path: `${bin}:${process.env.PATH ?? ""}`, marker };
  }

  const OPTION_LIKE: [string, (written: string) => string][] = [
    ["from", (written) => `--output=${written}..main`],
    ["to", (written) => `main..--output=${written}`],
  ];

  it.each(OPTION_LIKE)("the command, an option-like %s: refused, the fake git never run", async (_side, rangeOf) => {
    const { repo } = oneAddition();
    const { path, marker } = fakeGitFirst();
    const written = join(made.directory(), "written");
    const ran = await commandWith({ PATH: path }, ["--folder", "offices/web", "--subject", "web", "--range", rangeOf(written), "--repo", repo], made.directory());

    expect(ran.lines.at(-1) ?? "(nothing on stdout)", shown(ran)).toMatch(/^ADDITIONS_REFUSED \S/);
    expect(ran.code).toBe(1);
    expect(existsSync(marker), "the fake git's marker").toBe(false);
    expect(existsSync(written)).toBe(false);
  });

  it.each(OPTION_LIKE)("reportOf, an option-like %s: Refused, the fake git never run", (_side, rangeOf) => {
    const { repo } = oneAddition();
    const { path, marker } = fakeGitFirst();
    const thrown = withEnvironment({ PATH: path }, () => thrownBy(() => reportOf(repo, WEB, rangeOf(join(made.directory(), "written")))));

    expect(thrown).toBeInstanceOf(Refused);
    expect(existsSync(marker), "the fake git's marker").toBe(false);
  });

  it("the control: the command on a normal range, the same PATH, does run the fake git", async () => {
    const { repo } = oneAddition();
    const { path, marker } = fakeGitFirst();
    await commandWith({ PATH: path }, ["--folder", "offices/web", "--subject", "web", "--range", "main~1..main", "--repo", repo], made.directory());

    expect(existsSync(marker), "the fake git's marker").toBe(true);
  });

  it("the control: reportOf on a normal range, the same PATH, does run the fake git", () => {
    const { repo } = oneAddition();
    const { path, marker } = fakeGitFirst();
    withEnvironment({ PATH: path }, () => thrownBy(() => reportOf(repo, WEB, "main~1..main")));

    expect(existsSync(marker), "the fake git's marker").toBe(true);
  });
});

describe("the command writes nothing", () => {
  /**
   * A repository of two commits with a staged addition and a tracked file whose time is moved an hour on,
   * its content unchanged: git, if it refreshed the index, would write it again.
   */
  function staleIndex(): string {
    const { repo } = oneAddition();
    write(repo, "tools/staged.ts", "export const staged = true;\n");
    git(repo, "add", "--", "tools/staged.ts");
    const later = new Date(Date.now() + 3_600_000);
    utimesSync(join(repo, "README.md"), later, later);
    return repo;
  }

  it("the index's bytes and every file under .git with its size are what they were", async () => {
    const repo = staleIndex();
    const before = gitDirectoryOf(repo);

    const ran = await command(["--folder", "offices/web", "--subject", "web", "--range", "main~1..main", "--repo", repo], made.directory());
    expect(ran.code, shown(ran)).toBe(0);
    expect(gitDirectoryOf(repo)).toEqual(before);
  });

  it("the control: git status on the same repository does write, and the measure sees it", () => {
    const repo = staleIndex();
    const before = gitDirectoryOf(repo);

    git(repo, "status", "--porcelain");
    expect(gitDirectoryOf(repo).index).not.toBe(before.index);
  });
});
