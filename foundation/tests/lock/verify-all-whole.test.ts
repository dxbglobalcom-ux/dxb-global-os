import { afterAll, describe, expect, it } from "vitest";
import { OTHER_PIECE, OTHER_SUBJECT, PIECE, json } from "./fixtures/fixture-files.ts";
import { command, commit, copyOf, fixtureOfOneFile, git, offencesOf, read, stage, tail, writeLock, type Answer } from "./fixtures/fixture-repo.ts";
import { INVENTORY, OTHER_LOCK_PATH, copyOfRepository, lockTheOtherPieceAlone, once } from "./fixtures/anew.ts";

// Piece 14 SPEC §6.1 items 1 and 2, on the fixture, by the real command:
// `verify --all` judges the whole before it verifies a piece. Every `*.test.ts`
// under foundation/tests/ of the candidate lies under a directory a lock file of
// the base names; the inventory names each piece once, and never sets a lock
// that stands aside. Each offence is said as `lock-unlisted` is — one line, up
// front — and spelled here. The pieces are verified for real: a whole that is
// red beside pieces that are green is red by the offence the case planted alone.

const fixture = fixtureOfOneFile();
afterAll(fixture.remove);

const OTHER_TEST = `${OTHER_SUBJECT}/single.test.ts`;
/** A test file of a directory no lock names. Written by a case into a repository; while it lies here it is text. */
const A_TEST = 'import { expect, it } from "vitest";\n\nit("is a test no lock names", () => {\n  expect(1).toBe(1);\n});\n';

/** The fixture with its other subject directory locked as the other piece, the inventory naming both, committed alone: every test file under a lock. */
const bothLocked = once(async () => {
  const repo = copyOf(await fixture.ready());
  return { repo, otherLock: await lockTheOtherPieceAlone(repo) };
});

/** A copy of `bothLocked`'s repository for one case to change, with the lock commit of each piece. */
async function aWholeCopy(): Promise<{ repo: string; lockOf: { a: string; b: string } }> {
  const built = await fixture.ready();
  const { repo, otherLock } = await bothLocked();
  return { repo: copyOfRepository(built, repo), lockOf: { a: built.lockCommit, b: otherLock } };
}

/** Commits the inventory with these rows — a commit of the records alone. */
function commitInventory(repo: string, pieces: { piece: string; lock: boolean; why?: string }[]): void {
  stage(repo, INVENTORY, json({ pieces }));
  commit(repo, "the inventory, alone");
}

/** The lines that say a verdict — one per piece verified, then the whole's — in the order printed. */
const verdictLines = (answer: Answer): string[] => answer.lines.filter((line) => /^LOCKS?_(GREEN|RED|REFUSED)\b/.test(line));

/** Every offence line stands before the first piece is handed to its judge: the whole is judged first. */
function expectSaidBeforeAnyPiece(answer: Answer): void {
  const firstJudge = answer.lines.findIndex((line) => line.startsWith("JUDGE "));
  const lastOffence = answer.lines.findLastIndex((line) => line.startsWith("OFFENCE "));
  expect(firstJudge, tail(answer)).toBeGreaterThan(lastOffence);
}

describe("verify --all — every test file of the candidate lies under a directory a lock names (piece 14 SPEC §6.1 item 1)", { timeout: 120_000 }, () => {
  it("the fixture as built: the other subject's test lies under no lock → test-unlocked <it>, said first; the one piece still verified green; LOCKS_RED pieces=1 red=0 owed=0, exit 1", async () => {
    const built = await fixture.ready();
    const repo = copyOf(built);
    const candidate = git(repo, "write-tree");

    const answer = await command(repo, ["verify", "--all"]);
    expect(offencesOf(answer), tail(answer)).toEqual([{ kind: "test-unlocked", detail: "foundation/tests/other/single.test.ts" }]);
    expectSaidBeforeAnyPiece(answer);
    expect(verdictLines(answer)).toEqual([`LOCK_GREEN piece=piece-a lock=${built.lockCommit} candidate=${candidate} cases=12`, "LOCKS_RED pieces=1 red=0 owed=0"]);
    expect(answer.code).toBe(1);
  });

  it("--rev of a commit that adds a test directory no lock names — two test files and a helper → one test-unlocked line per test file, in the order of their paths; both pieces green; LOCKS_RED pieces=2 red=0 owed=0", async () => {
    const { repo, lockOf } = await aWholeCopy();
    stage(repo, "foundation/tests/newcomer/first.test.ts", A_TEST);
    stage(repo, "foundation/tests/newcomer/deeper/second.test.ts", A_TEST);
    stage(repo, "foundation/tests/newcomer/helper.ts", "export const helper = 1;\n");
    const added = commit(repo, "a test directory that no lock names");
    const tree = git(repo, "rev-parse", `${added}^{tree}`);

    const answer = await command(repo, ["verify", "--all", "--rev", added]);
    expect(offencesOf(answer), tail(answer)).toEqual([
      { kind: "test-unlocked", detail: "foundation/tests/newcomer/deeper/second.test.ts" },
      { kind: "test-unlocked", detail: "foundation/tests/newcomer/first.test.ts" },
    ]);
    expectSaidBeforeAnyPiece(answer);
    expect(verdictLines(answer)).toEqual([
      `LOCK_GREEN piece=piece-a lock=${lockOf.a} candidate=${tree} cases=12`,
      `LOCK_GREEN piece=piece-b lock=${lockOf.b} candidate=${tree} cases=1`,
      "LOCKS_RED pieces=2 red=0 owed=0",
    ]);
    expect(answer.code).toBe(1);
  });

  it("a test file staged and not committed → in the index's candidate: test-unlocked <it>, LOCKS_RED; with --rev HEAD it is no file of the candidate: LOCKS_GREEN pieces=2", async () => {
    const { repo } = await aWholeCopy();
    stage(repo, "foundation/tests/newcomer/staged.test.ts", A_TEST);

    const ofTheIndex = await command(repo, ["verify", "--all"]);
    expect(offencesOf(ofTheIndex), tail(ofTheIndex)).toEqual([{ kind: "test-unlocked", detail: "foundation/tests/newcomer/staged.test.ts" }]);
    expect(ofTheIndex.lines.at(-1)).toBe("LOCKS_RED pieces=2 red=0 owed=0");
    expect(ofTheIndex.code).toBe(1);

    const ofHead = await command(repo, ["verify", "--all", "--rev", "HEAD"]);
    expect(offencesOf(ofHead), tail(ofHead)).toEqual([]);
    expect(ofHead.lines.at(-1)).toBe("LOCKS_GREEN pieces=2");
    expect(ofHead.code).toBe(0);
  });

  it("a lock file written and staged, not committed → it locks nothing: its directory's test is test-unlocked, and the piece verified is red by locks-touched; LOCKS_RED pieces=1 red=1 owed=0", async () => {
    const repo = copyOf(await fixture.ready());
    await writeLock(repo, OTHER_PIECE, OTHER_SUBJECT);
    git(repo, "add", "--", OTHER_LOCK_PATH);

    const answer = await command(repo, ["verify", "--all"]);
    expect(offencesOf(answer), tail(answer)).toEqual([
      { kind: "test-unlocked", detail: "foundation/tests/other/single.test.ts" },
      { kind: "locks-touched", detail: "foundation/locks/piece-b.json" },
    ]);
    expect(answer.lines.at(-1)).toBe("LOCKS_RED pieces=1 red=1 owed=0");
    expect(answer.code).toBe(1);
  });
});

describe("verify --all — the inventory is judged against the lock files (piece 14 SPEC §6.1 item 2)", { timeout: 120_000 }, () => {
  it("a piece listed twice → piece-listed-twice <piece>, said first; each piece verified once, in the order of its first row; LOCKS_RED pieces=2 red=0 owed=0", async () => {
    const { repo, lockOf } = await aWholeCopy();
    commitInventory(repo, [
      { piece: PIECE, lock: true },
      { piece: OTHER_PIECE, lock: true },
      { piece: PIECE, lock: true },
    ]);
    const candidate = git(repo, "write-tree");

    const answer = await command(repo, ["verify", "--all"]);
    expect(offencesOf(answer), tail(answer)).toEqual([{ kind: "piece-listed-twice", detail: "piece-a" }]);
    expectSaidBeforeAnyPiece(answer);
    expect(verdictLines(answer)).toEqual([
      `LOCK_GREEN piece=piece-a lock=${lockOf.a} candidate=${candidate} cases=12`,
      `LOCK_GREEN piece=piece-b lock=${lockOf.b} candidate=${candidate} cases=1`,
      "LOCKS_RED pieces=2 red=0 owed=0",
    ]);
    expect(answer.code).toBe(1);
  });

  it('a row "lock": false whose lock file stands → lock-disowned <piece>, said first; that lock is not verified, and its directory is still a lock\'s; LOCKS_RED pieces=1 red=0 owed=0', async () => {
    const { repo, lockOf } = await aWholeCopy();
    commitInventory(repo, [
      { piece: PIECE, lock: true },
      { piece: OTHER_PIECE, lock: false, why: "said to be tried by hand, though its lock stands" },
    ]);
    const candidate = git(repo, "write-tree");

    const answer = await command(repo, ["verify", "--all"]);
    expect(offencesOf(answer), tail(answer)).toEqual([{ kind: "lock-disowned", detail: "piece-b" }]);
    expectSaidBeforeAnyPiece(answer);
    expect(verdictLines(answer)).toEqual([`LOCK_GREEN piece=piece-a lock=${lockOf.a} candidate=${candidate} cases=12`, "LOCKS_RED pieces=1 red=0 owed=0"]);
    expect(answer.code).toBe(1);
  });

  it("every fault at once → said in this order: listed twice, owed, unlisted, disowned, then the test files; a piece listed three times said once and verified once; LOCKS_RED pieces=1 red=0 owed=1", async () => {
    const { repo, lockOf } = await aWholeCopy();
    stage(repo, "foundation/tests/newcomer/first.test.ts", A_TEST);
    commit(repo, "a test that no lock names");
    // A lock file the inventory does not name: piece-b's text under piece-d's name — no lock of piece-d, so it locks nothing.
    stage(repo, "foundation/locks/piece-d.json", read(repo, OTHER_LOCK_PATH));
    stage(
      repo,
      INVENTORY,
      json({
        pieces: [
          { piece: PIECE, lock: true },
          { piece: PIECE, lock: true },
          { piece: "piece-c", lock: true },
          { piece: OTHER_PIECE, lock: false, why: "said to be tried by hand, though its lock stands" },
          { piece: PIECE, lock: true },
        ],
      }),
    );
    commit(repo, "the records alone");
    const candidate = git(repo, "write-tree");

    const answer = await command(repo, ["verify", "--all"]);
    expect(offencesOf(answer), tail(answer)).toEqual([
      { kind: "piece-listed-twice", detail: "piece-a" },
      { kind: "lock-owed", detail: "piece-c" },
      { kind: "lock-unlisted", detail: "piece-d" },
      { kind: "lock-disowned", detail: "piece-b" },
      { kind: "test-unlocked", detail: "foundation/tests/newcomer/first.test.ts" },
    ]);
    expectSaidBeforeAnyPiece(answer);
    expect(verdictLines(answer)).toEqual([`LOCK_GREEN piece=piece-a lock=${lockOf.a} candidate=${candidate} cases=12`, "LOCKS_RED pieces=1 red=0 owed=1"]);
    expect(answer.code).toBe(1);
  });
});
