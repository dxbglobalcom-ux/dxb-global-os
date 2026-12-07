import { afterEach, describe, expect, it } from "vitest";
import { Refused, reportOf } from "@dxb-foundation/additions";
import { thrownBy } from "./fixtures/the-caller.ts";
import { WEB } from "./fixtures/the-office.ts";
import { command, commitAll, shown, throwaways, write } from "./fixtures/throwaway.ts";

// SPEC §4–§5: a side of the range is a revision that resolves to a commit; anything else is the caller's
// word refused, exit 1 — not a failure of git, exit 70. Measured by hand first (git 2.53): for a side
// written `^<revision>`, `rev-parse --verify` succeeds and prints the commit's id with the `^` before it.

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

const NEGATED: [string, string][] = [
  ["from", "^main~1..main"],
  ["to", "main~1..^main"],
];

describe("a side of the range written as a revision negated", () => {
  it.each(NEGATED)("the command, a negated %s: refused with exit 1, nothing reported, nothing on stderr", async (_side, range) => {
    const ran = await command(["--folder", "offices/web", "--subject", "web", "--range", range, "--repo", oneAddition()], made.directory());

    expect(ran.lines.at(-1) ?? "(nothing on stdout)", shown(ran)).toMatch(/^ADDITIONS_REFUSED \S/);
    expect(ran.stdout).not.toContain("ADDITIONS_REPORTED");
    expect(ran.code).toBe(1);
    expect(ran.stderr).toBe("");
  });

  it.each(NEGATED)("reportOf, a negated %s: Refused", (_side, range) => {
    expect(thrownBy(() => reportOf(oneAddition(), WEB, range))).toBeInstanceOf(Refused);
  });
});
