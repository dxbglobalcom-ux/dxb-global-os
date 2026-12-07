import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Refused, reportOf } from "@dxb-foundation/additions";
import { WEB, WEB_HEADER, webText } from "./fixtures/the-office.ts";
import { commitAll, git, lines, merge, remove, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §4 on a throwaway repository (T2): which commits are read, each by itself and oldest first, and
// which ranges are refused. Every expected text is written out; commit ids are read from the fixture.

const made = throwaways();
afterEach(made.removeAll);

/** A repository whose `main` holds one commit, `README.md`; answers it and that commit. */
function oneCommit(): { repo: string; base: string } {
  const repo = made.repository();
  write(repo, "README.md", "the fixture\n");
  return { repo, base: commitAll(repo, "base") };
}

describe("every commit of the range is read by itself", () => {
  it("a path added and removed within the range is listed with both sightings, in order", () => {
    const { repo, base } = oneCommit();
    write(repo, "tmp/scratch.ts", "export const scratch = 1;\n");
    const added = commitAll(repo, "a scratch file");
    remove(repo, "tmp/scratch.ts");
    const removed = commitAll(repo, "the scratch file gone");

    expect(webText(repo, `${base}..${removed}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${removed} commits=2`,
        "inside folder=0 chain=0",
        "outside 1",
        `outside "tmp/scratch.ts" added@${added} deleted@${removed}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=1 generated=0",
      ),
    );
  });

  it("a path changed and changed back is listed with both sightings, in order", () => {
    const repo = made.repository();
    write(repo, "config/x.json", '{ "a": 1 }\n');
    const base = commitAll(repo, "base");
    write(repo, "config/x.json", '{ "a": 2 }\n');
    const changed = commitAll(repo, "changed");
    write(repo, "config/x.json", '{ "a": 1 }\n');
    const back = commitAll(repo, "changed back");

    expect(webText(repo, `${base}..${back}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${back} commits=2`,
        "inside folder=0 chain=0",
        "outside 1",
        `outside "config/x.json" modified@${changed} modified@${back}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=1 generated=0",
      ),
    );
  });

  it("a commit before from and one after to are not read", () => {
    const { repo } = oneCommit();
    write(repo, "before.ts", "1\n");
    const from = commitAll(repo, "before the range, and its start");
    write(repo, "middle.ts", "2\n");
    const to = commitAll(repo, "the range");
    write(repo, "after.ts", "3\n");
    commitAll(repo, "after the range");

    expect(webText(repo, `${from}..${to}`)).toBe(
      lines(
        WEB_HEADER,
        `range ${from}..${to} commits=1`,
        "inside folder=0 chain=0",
        "outside 1",
        `outside "middle.ts" added@${to}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=1 generated=0",
      ),
    );
  });

  it("a merge is read against its first parent and the side line's commits are read too: the side line's path is seen twice", () => {
    const { repo, base } = oneCommit();
    git(repo, "checkout", "-q", "-b", "side");
    write(repo, "tools/side.ts", "export const side = 1;\n");
    const onTheSide = commitAll(repo, "on the side line");
    git(repo, "checkout", "-q", "main");
    write(repo, "README.md", "changed on main\n");
    const onMain = commitAll(repo, "on main");
    const merged = merge(repo, "side", "the side line merged");

    expect(webText(repo, `${base}..main`)).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${merged} commits=3`,
        "inside folder=0 chain=0",
        "outside 2",
        `outside "README.md" modified@${onMain}`,
        `outside "tools/side.ts" added@${onTheSide} added@${merged}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=2 generated=0",
      ),
    );
  });

  it("a range whose first commit has no parent reads that commit against the empty tree", () => {
    const { repo, base } = oneCommit();
    git(repo, "checkout", "-q", "--orphan", "other");
    git(repo, "rm", "-rfq", ".");
    write(repo, "README.md", "another root\n");
    write(repo, "tools/a.ts", "export const a = 1;\n");
    const root = commitAll(repo, "a second root");
    write(repo, "tools/a.ts", "export const a = 2;\n");
    const after = commitAll(repo, "after the second root");

    expect(webText(repo, "main..other")).toBe(
      lines(
        WEB_HEADER,
        `range ${base}..${after} commits=2`,
        "inside folder=0 chain=0",
        "outside 2",
        `outside "README.md" added@${root}`,
        `outside "tools/a.ts" added@${root} modified@${after}`,
        "generated 0",
        "ADDITIONS_REPORTED outside=2 generated=0",
      ),
    );
  });
});

describe("an empty range", () => {
  it("from equal to to is a report of no commit, not a refusal", () => {
    const { repo, base } = oneCommit();
    expect(webText(repo, `${base}..${base}`)).toBe(
      lines(WEB_HEADER, `range ${base}..${base} commits=0`, "inside folder=0 chain=0", "outside 0", "generated 0", "ADDITIONS_REPORTED outside=0 generated=0"),
    );
  });

  it("to behind from is a report of no commit, its two ends as given", () => {
    const { repo, base } = oneCommit();
    write(repo, "README.md", "later\n");
    const later = commitAll(repo, "later");
    expect(webText(repo, `${later}..${base}`)).toBe(
      lines(WEB_HEADER, `range ${later}..${base} commits=0`, "inside folder=0 chain=0", "outside 0", "generated 0", "ADDITIONS_REPORTED outside=0 generated=0"),
    );
  });
});

describe("what is refused", () => {
  it.each([
    ["no two dots", "main"],
    ["three dots", "main...main"],
    ["two pairs of dots", "main..main..main"],
    ["a missing from", "..main"],
    ["a missing to", "main.."],
    ["a from that names no commit", "nosuch..main"],
    ["a to that names no commit", "main..nosuch"],
    ["a side that names a tree, not a commit", "main^{tree}..main"],
  ])("a range with %s: %s", (_what, range) => {
    const { repo } = oneCommit();
    expect(() => reportOf(repo, WEB, range)).toThrow(Refused);
  });

  it("a side that reads like an option is refused, and writes nothing", () => {
    const { repo } = oneCommit();
    const elsewhere = made.directory();
    const written = join(elsewhere, "written");
    expect(() => reportOf(repo, WEB, `--output=${written}..main`)).toThrow(Refused);
    expect(existsSync(written)).toBe(false);
  });

  it("a directory that is not a git repository", () => {
    expect(() => reportOf(made.directory(), WEB, "main..main")).toThrow(Refused);
  });
});
