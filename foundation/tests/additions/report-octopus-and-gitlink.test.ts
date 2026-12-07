import { afterEach, describe, expect, it } from "vitest";
import { WEB_HEADER, webText } from "./fixtures/the-office.ts";
import { commitAll, git, lines, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §4 for the two shapes the blind audit named (T4): an octopus merge, read against its first parent
// with the commits it brought in read too; and a gitlink — a submodule entry, no submodule cloned — whose
// changes are of the same three kinds. Measured by hand first (git 2.53): `git merge` of two branches
// makes one commit of three parents, the branch checked out first; against that parent it adds both side
// lines' paths. `diff-tree` gives a new gitlink `A` and a gitlink moved to another commit `M`; `git add -A`
// would drop a gitlink with no directory behind it, so its commits are made from the index alone.

const made = throwaways();
afterEach(made.removeAll);

describe("an octopus merge", () => {
  it("whose two side lines each changed an outside path: both listed, each seen on its side line and in the merge", () => {
    const repo = made.repository();
    write(repo, "README.md", "the fixture\n");
    const base = commitAll(repo, "base");
    git(repo, "checkout", "-q", "-b", "one");
    write(repo, "tools/one.ts", "export const one = 1;\n");
    const one = commitAll(repo, "side line one");
    git(repo, "checkout", "-q", "-b", "two", "main");
    write(repo, "tools/two.ts", "export const two = 2;\n");
    const two = commitAll(repo, "side line two");
    git(repo, "checkout", "-q", "main");
    write(repo, "README.md", "changed on main\n");
    const onMain = commitAll(repo, "on main");
    git(repo, "merge", "-q", "--no-ff", "-m", "both side lines merged", "one", "two");
    const octopus = git(repo, "rev-parse", "HEAD");
    expect(git(repo, "rev-list", "--parents", "-n", "1", octopus)).toBe(`${octopus} ${onMain} ${one} ${two}`);

    expect(webText(repo, `${base}..main`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${octopus} commits=4`,
        "inside folder=0 chain=0",
        "outside 3",
        `outside "README.md" modified@${onMain}`,
        `outside "tools/one.ts" added@${one} added@${octopus}`,
        `outside "tools/two.ts" added@${two} added@${octopus}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=3 generated=0",
      ),
    );
  });
});

describe("a gitlink outside the office", () => {
  /** Puts a gitlink to `target` at `path` in the index and commits the index as it stands; answers the commit. */
  function commitGitlink(repo: string, path: string, target: string, message: string): string {
    git(repo, "update-index", "--add", "--cacheinfo", `160000,${target},${path}`);
    git(repo, "commit", "-q", "-m", message);
    return git(repo, "rev-parse", "HEAD");
  }

  it("added, then moved to another commit: listed as added and then modified", () => {
    const repo = made.repository();
    write(repo, "README.md", "the fixture\n");
    const base = commitAll(repo, "base");
    const linked = commitGitlink(repo, "vendor/lib", base, "a gitlink");
    const moved = commitGitlink(repo, "vendor/lib", linked, "the gitlink at another commit");

    expect(webText(repo, `${base}..${moved}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${moved} commits=2`,
        "inside folder=0 chain=0",
        "outside 1",
        `outside "vendor/lib" added@${linked} modified@${moved}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=1 generated=0",
      ),
    );
  });
});
