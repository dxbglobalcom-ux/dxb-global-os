import { afterEach, describe, expect, it } from "vitest";
import { movesHistory } from "./fixtures/scenarios.ts";
import { WEB_HEADER } from "./fixtures/the-office.ts";
import { command, commitAll, copyOfTheCommandInto, git, lines, shown, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §4–§5 for the command (T3): it reads commits and nothing else, writes nothing, reads the repository
// it is given — or its own — and not the working directory, and prints the same whatever the repository's
// configuration says. Every expected stdout is written out.

const made = throwaways();
afterEach(made.removeAll);

const WEB_WORDS = ["--folder", "offices/web", "--subject", "web"];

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

/** What the command must leave as it found it: the status with every untracked file, every ref, the object count. */
function stateOf(repo: string): { status: string; refs: string; head: string; objects: string } {
  return {
    status: git(repo, "status", "--porcelain=v1", "-z", "--untracked-files=all", "--ignored"),
    refs: git(repo, "for-each-ref", "--format=%(refname) %(objectname)"),
    head: git(repo, "symbolic-ref", "HEAD"),
    objects: git(repo, "count-objects", "-v"),
  };
}

describe("only commits are read", () => {
  it("an uncommitted change, a staged one and an untracked file outside the office do not appear", async () => {
    const { repo, text } = oneAddition();
    write(repo, "README.md", "changed, not staged\n");
    write(repo, "tools/staged.ts", "export const staged = true;\n");
    git(repo, "add", "--", "tools/staged.ts");
    write(repo, "notes/untracked.md", "untracked\n");

    const ran = await command([...WEB_WORDS, "--range", "main~1..main", "--repo", repo], made.directory());
    expect(ran.stdout, shown(ran)).toBe(text);
    expect(ran.code).toBe(0);
  });

  it("after the command, the repository's status, refs and object count are what they were", async () => {
    const { repo } = oneAddition();
    write(repo, "README.md", "changed, not staged\n");
    write(repo, "tools/staged.ts", "export const staged = true;\n");
    git(repo, "add", "--", "tools/staged.ts");
    const before = stateOf(repo);

    const ran = await command([...WEB_WORDS, "--range", "main~1..main", "--repo", repo], made.directory());
    expect(ran.code, shown(ran)).toBe(0);
    expect(stateOf(repo)).toEqual(before);
  });
});

describe("the repository read", () => {
  /** A second repository whose `main~1..main` holds another change: the working directory the command is started in. */
  function anotherHistory(): string {
    const other = made.repository();
    write(other, "elsewhere.md", "another history\n");
    commitAll(other, "another base");
    write(other, "elsewhere.md", "another change\n");
    commitAll(other, "another change");
    return other;
  }

  it("--repo is read from another working directory: a repository with other commits on the same names", async () => {
    const { repo, text } = oneAddition();
    const other = anotherHistory();

    const ran = await command([...WEB_WORDS, "--range", "main~1..main", "--repo", repo], other);
    expect(ran.stdout, shown(ran)).toBe(text);
    expect(ran.code).toBe(0);
  });

  it("without --repo, the repository the command's own file lies in is read, not the working directory", async () => {
    const { repo, text } = oneAddition();
    const ownCommand = copyOfTheCommandInto(repo);
    const other = anotherHistory();

    const ran = await command([...WEB_WORDS, "--range", "main~1..main"], other, ownCommand);
    expect(ran.stdout, shown(ran)).toBe(text);
    expect(ran.code).toBe(0);
  });
});

describe("the repository's own configuration", () => {
  /** The moves of the shared history and the text SPEC §4 gives them; `configure` sets the repository's configuration first. */
  async function expectTheMovesText(configure: (repo: string) => void): Promise<void> {
    const repo = made.repository();
    const { base, moves } = movesHistory(repo);
    configure(repo);

    const ran = await command([...WEB_WORDS, "--range", `${base}..${moves}`, "--repo", repo], made.directory());
    expect(ran.stdout, shown(ran)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${moves} commits=1`,
        "inside folder=2 chain=0",
        "outside 4",
        `outside "lib/a/whole.ts" deleted@${moves}`,
        `outside "lib/b/whole.ts" added@${moves}`,
        `outside "shared/moved-out.ts" added@${moves}`,
        `outside "tools/moved-in.ts" deleted@${moves}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=4 generated=0",
      ),
    );
    expect(ran.code).toBe(0);
  }

  it("with no configuration of its own, the moves are both their ends", async () => {
    await expectTheMovesText(() => {});
  });

  it("a configuration that turns rename detection on gives the same text", async () => {
    await expectTheMovesText((repo) => {
      git(repo, "config", "diff.renames", "copies");
      git(repo, "config", "status.renames", "true");
    });
  });

  it("a configuration that turns colour on and quotes paths gives the text with every path as its own bytes", async () => {
    const repo = made.repository();
    write(repo, "README.md", "the fixture\n");
    const base = commitAll(repo, "base");
    write(repo, "notes/çiçek.md", "x\n");
    write(repo, "notes/with space.md", "x\n");
    const added = commitAll(repo, "two names git would quote or colour");
    git(repo, "config", "color.ui", "always");
    git(repo, "config", "core.quotePath", "true");

    const ran = await command([...WEB_WORDS, "--range", `${base}..${added}`, "--repo", repo], made.directory());
    expect(ran.stdout, shown(ran)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${added} commits=1`,
        "inside folder=0 chain=0",
        "outside 2",
        `outside "notes/with space.md" added@${added}`,
        `outside "notes/çiçek.md" added@${added}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=2 generated=0",
      ),
    );
    expect(ran.code).toBe(0);
  });
});
