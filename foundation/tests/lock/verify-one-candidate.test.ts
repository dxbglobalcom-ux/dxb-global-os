import { afterAll, describe, expect, it } from "vitest";
import { expectGreen } from "./fixtures/expect-green.ts";
import { expectRefused } from "./fixtures/expectations.ts";
import { OTHER_SUBJECT, PIECE, PRODUCT_FILE } from "./fixtures/fixture-files.ts";
import { command, copyOf, fixtureOfOneFile, git, offencesOf, read, stage, tail, witnessedInstall, write, type Answer } from "./fixtures/fixture-repo.ts";
import { OTHER_LOCK_PATH, VALUE_TEST, copyOfRepository, lockTheOtherPieceAlone, once, withRemade } from "./fixtures/anew.ts";
import { aWorkDirectoryMadeByHand, gitThatChangesAfterTheFirstLook, pnpmThatChangesWhileTheFirstJudgeWorks } from "./fixtures/one-candidate.ts";

// Piece 14 SPEC §6.1 items 3 and 4, on the fixture, by the real command: one
// verify judges one candidate. `--rev` is given once, or the call is refused;
// and in index mode every judge of one verify — each extracted judge of `--all`
// among them — judges the tree its first look wrote, on the base that look
// read, whatever is staged or committed while the judges work. Every tree and
// commit a case expects is git's own answer, read before the call; every line
// is spelled here.

const fixture = fixtureOfOneFile();
afterAll(fixture.remove);

const OTHER_TEST = `${OTHER_SUBJECT}/single.test.ts`;
const REASON = "made anew by hand while the first piece was judged";

/** The fixture with its other subject directory locked as the other piece, the inventory naming both, committed alone. */
const bothLocked = once(async () => {
  const repo = copyOf(await fixture.ready());
  return { repo, otherLock: await lockTheOtherPieceAlone(repo) };
});

/** The lines that say a verdict — one per judge, then the whole's — in the order printed. */
const verdictLines = (answer: Answer): string[] => answer.lines.filter((line) => /^LOCKS?_(GREEN|RED|REFUSED)\b/.test(line));

describe("--rev given twice → refused: one verify judges one candidate (piece 14 SPEC §6.1 item 3)", { timeout: 120_000 }, () => {
  it.each<[string, (first: string) => string[]]>([
    ["verify <piece> --rev HEAD --rev HEAD — the same revision twice", () => [PIECE, "--rev", "HEAD", "--rev", "HEAD"]],
    ["verify --all --rev <the fixture's first commit> --rev HEAD — two revisions", (first) => ["--all", "--rev", first, "--rev", "HEAD"]],
  ])("%s → LOCK_REFUSED, exit 2, its reason naming --rev twice; nothing installed", async (_what, argsOf) => {
    const built = await fixture.ready();
    const repo = copyOf(built);
    const first = git(repo, "rev-list", "--max-parents=0", "HEAD");
    const witness = witnessedInstall(built.directory);
    const answer = await command(repo, ["verify", ...argsOf(first)], { path: witness.path });
    expectRefused(answer, "twice");
    expect(answer.lines.at(-1)).toContain("--rev");
    expect(witness.started()).toBe(false);
  });
});

describe("verify <piece> in index mode — a change staged right after the first look wrote the index as a tree (piece 14 SPEC §6.1 item 4)", { timeout: 120_000 }, () => {
  it("→ the judge judges the tree the first look wrote: LOCK_GREEN candidate=<that tree>, though the index held the change when the judge was handed over", async () => {
    const built = await fixture.ready();
    const repo = copyOf(built);
    const firstLook = git(repo, "write-tree");
    const stager = gitThatChangesAfterTheFirstLook(built.directory, repo, {
      writes: [{ path: VALUE_TEST, text: `${read(repo, VALUE_TEST)}// staged right after the first look\n` }],
      gits: [["add", "--", VALUE_TEST]],
    });

    const answer = await command(repo, ["verify", PIECE], { path: stager.path });
    // The plant is seen to have worked: the change was made during the command, and the index holds it now.
    expect(stager.changed(), stager.said()).toBe(true);
    expect(git(repo, "diff", "--cached", "--name-only")).toBe(VALUE_TEST);
    expect(git(repo, "write-tree")).not.toBe(firstLook);
    expectGreen(answer, firstLook);
  });
});

describe("verify --all in index mode — a change made while the first piece is judged, before the second is handed over (piece 14 SPEC §6.1 item 4)", { timeout: 120_000 }, () => {
  it("the second piece's locked test changed and staged → both judges judge the tree the first look wrote: two LOCK_GREEN naming it, LOCKS_GREEN pieces=2", async () => {
    const built = await fixture.ready();
    const { repo: locked, otherLock } = await bothLocked();
    const repo = copyOfRepository(built, locked);
    const firstLook = git(repo, "write-tree");
    const stager = pnpmThatChangesWhileTheFirstJudgeWorks(built.directory, repo, {
      writes: [{ path: OTHER_TEST, text: `${read(repo, OTHER_TEST)}// staged while the first piece is judged\n` }],
      gits: [["add", "--", OTHER_TEST]],
    });

    const answer = await command(repo, ["verify", "--all"], { path: stager.path });
    expect(stager.changed(), stager.said()).toBe(true);
    expect(git(repo, "diff", "--cached", "--name-only")).toBe(OTHER_TEST);
    expect(offencesOf(answer), tail(answer)).toEqual([]);
    expect(verdictLines(answer)).toEqual([
      `LOCK_GREEN piece=piece-a lock=${built.lockCommit} candidate=${firstLook} cases=12`,
      `LOCK_GREEN piece=piece-b lock=${otherLock} candidate=${firstLook} cases=1`,
      "LOCKS_GREEN pieces=2",
    ]);
    expect(answer.code).toBe(0);
  });

  it("a commit that makes the second piece's lock anew lands → the second is judged by the lock the first look's base holds: no lock-remade note, its own lock commit, the first look's tree", async () => {
    const built = await fixture.ready();
    const { repo: locked, otherLock } = await bothLocked();
    const repo = copyOfRepository(built, locked);
    const [firstLook, base] = [git(repo, "write-tree"), git(repo, "rev-parse", "HEAD")];
    const stager = pnpmThatChangesWhileTheFirstJudgeWorks(built.directory, repo, {
      writes: [{ path: OTHER_LOCK_PATH, text: withRemade(read(repo, OTHER_LOCK_PATH), [REASON]) }],
      gits: [
        ["add", "--", OTHER_LOCK_PATH],
        ["commit", "-q", "-m", "the other piece's lock made anew by hand, committed while the first piece is judged"],
      ],
    });

    const answer = await command(repo, ["verify", "--all"], { path: stager.path });
    // The plant is seen to have worked: one commit landed on the base the first look read, and it holds the record.
    expect(stager.changed(), stager.said()).toBe(true);
    expect(git(repo, "rev-parse", "HEAD^")).toBe(base);
    expect(git(repo, "show", `HEAD:${OTHER_LOCK_PATH}`)).toContain(REASON);
    expect(answer.lines.filter((line) => line.startsWith("NOTE lock-remade")), tail(answer)).toEqual([]);
    expect(offencesOf(answer)).toEqual([]);
    expect(verdictLines(answer)).toEqual([
      `LOCK_GREEN piece=piece-a lock=${built.lockCommit} candidate=${firstLook} cases=12`,
      `LOCK_GREEN piece=piece-b lock=${otherLock} candidate=${firstLook} cases=1`,
      "LOCKS_GREEN pieces=2",
    ]);
    expect(answer.code).toBe(0);
  });
});

// Green before this piece too, and to stay so: the pin adds nothing that writes. The first look writes the index as a
// tree into git's objects, as it always did; the judges are handed that tree and read the index never again.
describe("one candidate, pinned without writing: the working tree and the index as they were found (piece 14 SPEC §6.1 item 4)", { timeout: 120_000 }, () => {
  it("verify <piece>, then verify --all, in index mode, a change staged and another not → after each, the index's entries and the working tree's state are what they were before it", async () => {
    const repo = copyOf(await fixture.ready());
    stage(repo, PRODUCT_FILE, `${read(repo, PRODUCT_FILE)}// staged before the verify\n`);
    write(repo, VALUE_TEST, `${read(repo, VALUE_TEST)}// changed in the working tree, not staged\n`);
    const stateOf = (): { index: string; workingTree: string } => ({
      index: git(repo, "ls-files", "--stage"),
      workingTree: git(repo, "status", "--porcelain=v1", "--untracked-files=all"),
    });
    const before = stateOf();
    expect(before.workingTree.split("\n")).toEqual([`M  ${PRODUCT_FILE}`, ` M ${VALUE_TEST}`]);

    const piece = await command(repo, ["verify", PIECE]);
    expect(piece.lines.at(-1), tail(piece)).toMatch(/^LOCK_GREEN piece=piece-a /);
    expect(stateOf()).toEqual(before);
    // The fixture as built holds a test file no lock names: the whole is red for that alone, and it was judged.
    const all = await command(repo, ["verify", "--all"]);
    expect(all.lines.at(-1), tail(all)).toBe("LOCKS_RED pieces=1 red=0 owed=0");
    expect(stateOf()).toEqual(before);
  });
});

describe("the candidate a judge hands the tool it extracted, given by hand (piece 14 SPEC §6.1 item 4)", { timeout: 120_000 }, () => {
  it("verify <piece> --candidate-tree <the index's tree> by the caller, no judge between → LOCK_REFUSED, exit 2, naming extracted; nothing installed", async () => {
    const built = await fixture.ready();
    const repo = copyOf(built);
    const witness = witnessedInstall(built.directory);
    const answer = await command(repo, ["verify", PIECE, "--candidate-tree", git(repo, "write-tree")], { path: witness.path });
    expectRefused(answer, "extracted");
    expect(answer.lines.at(-1)).toContain("--candidate-tree");
    expect(witness.started()).toBe(false);
  });

  // The tool started from a work directory made as a judge makes one: it takes itself for an extracted judge, and
  // judges only a candidate handed to it whole — the base's and the tree's full ids — never one it looks for itself.
  it.each<[string, (at: { base: string; tree: string }) => string[], string]>([
    ["no candidate at all — the index is not looked for", () => [], "whole"],
    ["--rev <the base's full id> alone", ({ base }) => ["--rev", base], "whole"],
    ["--candidate-tree <the tree's full id> alone", ({ tree }) => ["--candidate-tree", tree], "whole"],
    ["--candidate-tree <the base's id>: a commit, not a tree", ({ base }) => ["--rev", base, "--candidate-tree", base], "not the full id of a tree"],
    ["--candidate-tree <the tree's id cut to twelve characters>", ({ base, tree }) => ["--rev", base, "--candidate-tree", tree.slice(0, 12)], "not the full id of a tree"],
    ["--rev HEAD: a name, not the full id", ({ tree }) => ["--rev", "HEAD", "--candidate-tree", tree], "not the full id of a commit"],
    ["--candidate-tree given twice", ({ base, tree }) => ["--rev", base, "--candidate-tree", tree, "--candidate-tree", tree], "twice"],
  ])("handed %s → LOCK_REFUSED, exit 2, its reason saying it; nothing installed", async (_what, argsOf, itsWord) => {
    const built = await fixture.ready();
    const repo = copyOf(built);
    const at = { base: git(repo, "rev-parse", "HEAD"), tree: git(repo, "write-tree") };
    const judge = aWorkDirectoryMadeByHand(repo);
    const witness = witnessedInstall(built.directory);
    try {
      const answer = await command(repo, ["verify", PIECE, ...argsOf(at), "--extracted-judge-in", judge.work], { entry: judge.entry, path: witness.path });
      expectRefused(answer, itsWord);
      expect(witness.started()).toBe(false);
    } finally {
      judge.remove();
    }
  });
});
