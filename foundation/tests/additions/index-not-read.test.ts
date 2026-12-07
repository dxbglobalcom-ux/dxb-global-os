import { chmodSync, existsSync, readdirSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Refused, reportOf } from "@dxb-foundation/additions";
import { thrownBy } from "./fixtures/the-caller.ts";
import { WEB, WEB_HEADER, webText } from "./fixtures/the-office.ts";
import { command, commitAll, git, lines, shown, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §4: only commits are read — never the index — and the command writes nothing. Measured by hand
// first (git 2.53): `diff-tree` reads the repository's index before it reads a tree, and `rev-parse` reads
// it for a side written `:<path>`; reading it runs the program the repository's `core.fsmonitor` names,
// moves the time of a split index's shared file, and fails the call when the index's bytes are not an
// index. With an fsmonitor program named, git runs it even over an index that is not there.

const made = throwaways();
afterEach(made.removeAll);

const WEB_WORDS = ["--folder", "offices/web", "--subject", "web"];

/** A repository of two commits, the second adding one outside path; answers it and the text of `main~1..main`. */
function oneAddition(): { repo: string; text: string } {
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
  return { repo, text };
}

describe("a program the repository's configuration names for its index is not run", () => {
  /**
   * The repository of `oneAddition` with `core.fsmonitor` naming a script that leaves a marker file when
   * it runs; answers the marker's path too. The script is named last: every git call after it may run it.
   */
  function fsmonitorNamed(): { repo: string; text: string; marker: string } {
    const { repo, text } = oneAddition();
    const marker = join(made.directory(), "the-fsmonitor-program-ran");
    const program = join(made.directory(), "fsmonitor");
    writeFileSync(program, `#!/bin/sh\necho ran >> '${marker}'\n`);
    chmodSync(program, 0o755);
    git(repo, "config", "core.fsmonitor", program);
    return { repo, text, marker };
  }

  it("the command reports the range, and the program is never run", async () => {
    const { repo, text, marker } = fsmonitorNamed();
    const ran = await command([...WEB_WORDS, "--range", "main~1..main", "--repo", repo], made.directory());

    expect(ran.stdout, shown(ran)).toBe(text);
    expect(ran.code).toBe(0);
    expect(existsSync(marker), "the program's marker").toBe(false);
  });

  it("reportOf gives the same text, and the program is never run", () => {
    const { repo, text, marker } = fsmonitorNamed();

    expect(webText(repo, "main~1..main")).toBe(text);
    expect(existsSync(marker), "the program's marker").toBe(false);
  });

  it("a side that names a path of the index is refused, and the program is never run", async () => {
    const { repo, marker } = fsmonitorNamed();
    const ran = await command([...WEB_WORDS, "--range", "main~1..:README.md", "--repo", repo], made.directory());

    expect(ran.lines.at(-1) ?? "(nothing on stdout)", shown(ran)).toMatch(/^ADDITIONS_REFUSED \S/);
    expect(ran.code).toBe(1);
    expect(existsSync(marker), "the program's marker").toBe(false);
  });

  it("reportOf on a side that names a path of the index throws Refused, and the program is never run", () => {
    const { repo, marker } = fsmonitorNamed();

    expect(thrownBy(() => reportOf(repo, WEB, "main~1..:README.md"))).toBeInstanceOf(Refused);
    expect(existsSync(marker), "the program's marker").toBe(false);
  });

  it("the control: git status on the same repository does run the program", () => {
    const { repo, marker } = fsmonitorNamed();
    git(repo, "status", "--porcelain");

    expect(existsSync(marker), "the program's marker").toBe(true);
  });
});

describe("a split index is not touched", () => {
  /** 2026-01-01T00:00:00Z, long before any case runs. */
  const LONG_AGO = new Date(1_767_225_600_000);

  /** The repository of `oneAddition`, its index split, every file of its git directory's top dated `LONG_AGO`. */
  function splitIndex(): { repo: string; text: string } {
    const { repo, text } = oneAddition();
    git(repo, "update-index", "--split-index");
    for (const name of filesAtTheTopOf(repo)) utimesSync(join(repo, ".git", name), LONG_AGO, LONG_AGO);
    return { repo, text };
  }

  const filesAtTheTopOf = (repo: string): string[] =>
    readdirSync(join(repo, ".git"), { withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => entry.name).sort();

  /** Each file at the top of the git directory that is no longer dated `LONG_AGO`. */
  const movedIn = (repo: string): string[] =>
    filesAtTheTopOf(repo).filter((name) => statSync(join(repo, ".git", name)).mtimeMs !== LONG_AGO.getTime());

  it("the fixture holds a shared index file", () => {
    const { repo } = splitIndex();
    expect(filesAtTheTopOf(repo).filter((name) => name.startsWith("sharedindex."))).toHaveLength(1);
  });

  it("after the command, no file at the top of the git directory has another time", async () => {
    const { repo, text } = splitIndex();
    const ran = await command([...WEB_WORDS, "--range", "main~1..main", "--repo", repo], made.directory());

    expect(ran.stdout, shown(ran)).toBe(text);
    expect(movedIn(repo)).toEqual([]);
  });

  it("after reportOf, no file at the top of the git directory has another time", () => {
    const { repo, text } = splitIndex();

    expect(webText(repo, "main~1..main")).toBe(text);
    expect(movedIn(repo)).toEqual([]);
  });

  it("the control: git ls-files on the same repository does move the shared file's time", () => {
    const { repo } = splitIndex();
    git(repo, "ls-files");

    expect(movedIn(repo)).toEqual([expect.stringMatching(/^sharedindex\.[0-9a-f]+$/)]);
  });
});

describe("an index git cannot read does not stop the report", () => {
  /** The repository of `oneAddition`, the bytes of its index replaced by bytes that are no index. */
  function unreadableIndex(): { repo: string; text: string } {
    const { repo, text } = oneAddition();
    writeFileSync(join(repo, ".git", "index"), "these bytes are not an index, and are longer than an index's header\n");
    return { repo, text };
  }

  it("the command reports the range", async () => {
    const { repo, text } = unreadableIndex();
    const ran = await command([...WEB_WORDS, "--range", "main~1..main", "--repo", repo], made.directory());

    expect(ran.stdout, shown(ran)).toBe(text);
    expect(ran.code).toBe(0);
  });

  it("reportOf gives the same text", () => {
    const { repo, text } = unreadableIndex();
    expect(webText(repo, "main~1..main")).toBe(text);
  });

  it("the control: git ls-files on the same repository fails on those bytes", () => {
    const { repo } = unreadableIndex();
    expect(() => git(repo, "ls-files")).toThrow(/index/);
  });
});
