import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { WEB_HEADER, webText } from "./fixtures/the-office.ts";
import { command, commitAll, git, lines, shown, throwaways, write } from "./fixtures/throwaway.ts";

// The piece's one hard promise (SPEC §1, §5 "After the blind audit"): never a clean text over commits it
// did not see. Measured by hand first (git 2.53): git reads a commit's parents from the repository's
// commit-graph file when one stands in `objects/info/`, and does not check that file against the commit
// objects when it reads — only `git commit-graph verify` does. A commit-graph whose record of the range's
// base names the range's tip as its parent makes `rev-list --parents -1 <base>` print the tip as the
// base's parent, and `rev-list <tip> ^<base>` print nothing.

const made = throwaways();
afterEach(made.removeAll);

/** The length of a SHA-1 id in bytes, and of one commit's record in the graph: its tree, two parents, a generation and date. */
const ID_BYTES = 20;
const RECORD_BYTES = ID_BYTES + 16;

/**
 * Rewrites the repository's commit-graph file so that `commit`'s first parent reads as `parent`. The file
 * (git's gitformat-commit-graph): an 8-byte header whose seventh byte counts the chunks, a table of
 * 12-byte rows — a chunk's four letters and its offset — then `OIDL`, every id in order, and `CDAT`, one
 * record for each id, the first parent's position in `OIDL` after the tree's id.
 */
function forgeFirstParent(repo: string, commit: string, parent: string): void {
  const file = join(repo, ".git", "objects", "info", "commit-graph");
  const graph = readFileSync(file);
  const offsets = new Map<string, number>();
  for (let row = 0; row <= graph.readUInt8(6); row++) {
    const at = 8 + row * 12;
    offsets.set(graph.toString("latin1", at, at + 4), Number(graph.readBigUInt64BE(at + 4)));
  }
  const ids = offsets.get("OIDL") ?? Number.NaN;
  const records = offsets.get("CDAT") ?? Number.NaN;
  const positionOf = (id: string): number => {
    for (let at = 0; ids + at * ID_BYTES < records; at++) {
      if (graph.toString("hex", ids + at * ID_BYTES, ids + (at + 1) * ID_BYTES) === id) return at;
    }
    throw new Error(`the commit-graph holds no ${id}`);
  };
  graph.writeUInt32BE(positionOf(parent), records + positionOf(commit) * RECORD_BYTES + ID_BYTES);
  chmodSync(file, 0o644);
  writeFileSync(file, graph);
}

/**
 * A repository of three commits, the second and the third each adding one outside path, with a commit-graph
 * that says the first commit's parent is the third; answers it, those two commits and the text of their range.
 */
function lyingCommitGraph(): { repo: string; base: string; third: string; text: string } {
  const repo = made.repository();
  write(repo, "README.md", "the fixture\n");
  const base = commitAll(repo, "base");
  write(repo, "tools/a.ts", "export const a = 1;\n");
  const second = commitAll(repo, "tools/a.ts");
  write(repo, "lib/b.ts", "export const b = 2;\n");
  const third = commitAll(repo, "lib/b.ts");
  git(repo, "commit-graph", "write", "--reachable");
  forgeFirstParent(repo, base, third);
  const text = lines(
    WEB_HEADER,
    `range ${base}..${third} commits=2`,
    "inside folder=0 chain=0",
    "outside 2",
    `outside "lib/b.ts" added@${third}`,
    `outside "tools/a.ts" added@${second}`,
    "generated 0",
    "ADDITIONS_REPORTED outside=2 generated=0",
  );
  return { repo, base, third, text };
}

describe("a commit-graph file that does not say what the commits say", () => {
  it("the control: git itself, asked in that repository for the base's parents, names the tip", () => {
    const { repo, base, third } = lyingCommitGraph();
    expect(git(repo, "rev-list", "--parents", "-1", base)).toBe(`${base} ${third}`);
  });

  it("the command reads the commits themselves: both commits of the range, each with its path", async () => {
    const { repo, base, third, text } = lyingCommitGraph();
    const ran = await command(["--folder", "offices/web", "--subject", "web", "--range", `${base}..${third}`, "--repo", repo], made.directory());

    expect(ran.stdout, shown(ran)).toBe(text);
    expect(ran.code).toBe(0);
  });

  it("reportOf gives the same text", () => {
    const { repo, base, third, text } = lyingCommitGraph();
    expect(webText(repo, `${base}..${third}`)).toBe(text);
  });
});
