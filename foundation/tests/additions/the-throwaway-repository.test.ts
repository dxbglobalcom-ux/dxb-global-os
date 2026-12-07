import { tmpdir } from "node:os";
import { sep } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { movesHistory, typeAndModeHistory } from "./fixtures/scenarios.ts";
import { commitAll, git, throwaways, write } from "./fixtures/throwaway.ts";

// The fixture by itself, before any report is read of it: the histories the other files read are what
// their cases say they are. These are git's own answers about the throwaway repository, not the report's.

const made = throwaways();
afterEach(made.removeAll);

describe("the throwaway repository", () => {
  it("is its own repository under the temporary directory, on main, with the fixture's identity and dates", () => {
    const repo = made.repository();
    write(repo, "README.md", "one\n");
    const first = commitAll(repo, "first");
    write(repo, "README.md", "two\n");
    const second = commitAll(repo, "second");
    expect(repo.startsWith(tmpdir() + sep)).toBe(true);
    expect(git(repo, "rev-parse", "--show-toplevel")).toBe(repo);
    expect(git(repo, "symbolic-ref", "HEAD")).toBe("refs/heads/main");
    expect(git(repo, "log", "--format=%an <%ae> %cn %ct", "main")).toBe(
      ["The Additions Fixture <fixture@additions.invalid> The Additions Fixture 1767225660", "The Additions Fixture <fixture@additions.invalid> The Additions Fixture 1767225600"].join("\n"),
    );
    expect(git(repo, "rev-list", "main")).toBe(`${second}\n${first}`);
    expect(first).toMatch(/^[0-9a-f]{40}$/);
  });

  it("the moves are ones git's rename detection would fold into renames", () => {
    const repo = made.repository();
    const { moves } = movesHistory(repo);
    expect(git(repo, "diff-tree", "-r", "-M", "--name-status", "--no-commit-id", moves).split("\n").sort()).toEqual([
      "R100\tlib/a/whole.ts\tlib/b/whole.ts",
      "R100\toffices/web/moved-out.ts\tshared/moved-out.ts",
      "R100\ttools/moved-in.ts\toffices/web/moved-in.ts",
    ]);
  });

  it("the type change and the mode-only change are what git records", () => {
    const repo = made.repository();
    const { change } = typeAndModeHistory(repo);
    expect(git(repo, "diff-tree", "-r", "--no-renames", "--raw", "--no-commit-id", "--abbrev=40", change).split("\n").map((line) => line.replace(/ [0-9a-f]{40} [0-9a-f]{40} /, " "))).toEqual([
      ":100644 120000 T\tdocs/pointer",
      ":100644 100755 M\ttools/run.sh",
    ]);
    expect(git(repo, "diff-tree", "-r", "--no-commit-id", "--name-only", "--no-renames", "-z", change)).not.toContain("docs/target.md");
  });

  it("a name with a newline, a quote, a space and a non-ASCII letter is committed byte for byte", () => {
    const repo = made.repository();
    for (const name of ["notes/two\nlines.md", 'notes/say "hi".md', "notes/with space.md", "notes/çiçek.md"]) write(repo, name, "x\n");
    const added = commitAll(repo, "odd names");
    expect(git(repo, "ls-tree", "-r", "-z", "--name-only", added).split("\0").filter((name) => name !== "")).toEqual([
      'notes/say "hi".md',
      "notes/two\nlines.md",
      "notes/with space.md",
      "notes/çiçek.md",
    ]);
  });
});
