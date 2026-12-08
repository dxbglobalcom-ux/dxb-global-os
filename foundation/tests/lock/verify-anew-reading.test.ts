import { afterAll, describe, expect, it } from "vitest";
import { expectGreen } from "./fixtures/expect-green.ts";
import { expectRefused } from "./fixtures/expectations.ts";
import { OTHER_PIECE, OTHER_SUBJECT, PIECE, json } from "./fixtures/fixture-files.ts";
import { command, commit, copyOf, fixtureOfOneFile, git, read, stage, writeLock } from "./fixtures/fixture-repo.ts";
import {
  LOCK_PATH,
  ILL_FORMED,
  NOT_REASONS,
  OTHER_LOCK_PATH,
  REASONS_AT_THEIR_BOUNDS,
  expectImpureBy,
  expectTheNote,
  lockTheOtherPieceAlone,
  verifyWitnessed,
  withRemade,
} from "./fixtures/anew.ts";

// Piece 13 SPEC §5.2 and §5.4 item 1, on the fixture: a record that is not a
// non-empty list of reasons makes its file no lock file wherever it is read —
// by `verify` of its own piece, and when another piece's purity is judged —
// and a record of reasons at their bounds is a lock's. Each record is written
// here by hand and committed alone. `parseLock` is not exported by the
// package: what SPEC §5.5 says of it is proved here, through the real command.

const fixture = fixtureOfOneFile();
afterAll(fixture.remove);

const REASON = "the lock commit was pushed together with an evidence log";

/** A copy whose lock of the piece, committed alone, holds `remade` as written here. Answers the copy and that text. */
async function withACommittedRecord(remade: unknown): Promise<{ repo: string; text: string }> {
  const repo = copyOf(await fixture.ready());
  const text = withRemade(read(repo, LOCK_PATH), remade);
  stage(repo, LOCK_PATH, text);
  commit(repo, "the lock with a record written by hand, alone");
  return { repo, text };
}

const NOT_RECORDS: [string, unknown][] = [
  ["an empty list — a lock never made anew has no record at all, one spelling per state", []],
  ["a text, not a list", REASON],
  ["null", null],
  ["an object", { 0: REASON }],
  ["a list holding a number after a reason", [REASON, 7]],
  ["a list holding a list", [[REASON]]],
  ["a list whose first text is of no character, a reason after it", ["", REASON]],
  ...NOT_REASONS.map(([what, text]): [string, unknown] => [`a list holding, after a reason, a text ${what}`, [REASON, text]]),
  // §9.4 item 2: written into the file as JSON's escape spells a lone surrogate — no command line can carry one.
  ...ILL_FORMED.map(([what, text]): [string, unknown] => [`a list holding, after a reason, a text ${what}`, [REASON, text]]),
];

describe("seen first (SPEC §9.4 item 2): a surrogate standing alone reaches the file as JSON's escape spells it", () => {
  it("the record written by hand holds the six characters of the escape, never the replacement character, and reads back as the lone surrogate", () => {
    const lone = `a${String.fromCodePoint(0xd800)}b`;
    const escape = `${"\\"}ud800`;
    expect(json([lone])).toBe(`[\n  "a${escape}b"\n]\n`);
    expect((JSON.parse(json([lone])) as string[])[0]).toBe(lone);
    expect(json([lone]).includes(String.fromCodePoint(0xfffd))).toBe(false);
  });
});

describe("verify — a lock whose record is not a non-empty list of reasons is no lock file (SPEC §5.4 item 1)", { timeout: 120_000 }, () => {
  it.each(NOT_RECORDS)("remade: %s → LOCK_REFUSED, exit 2, as for any text that is not the piece's lock; nothing installed, the file as it stood", async (_what, remade) => {
    const built = await fixture.ready();
    const { repo, text } = await withACommittedRecord(remade);
    const { answer, installStarted } = await verifyWitnessed(built, repo, [PIECE]);
    expectRefused(answer, "is not the lock of piece-a");
    expect(installStarted).toBe(false);
    expect(read(repo, LOCK_PATH)).toBe(text);
  });
});

describe("verify — a record of reasons at the bounds of SPEC §5.2 is a lock's", { timeout: 120_000 }, () => {
  const RECORDS: [string, string[], string][] = [
    ...REASONS_AT_THEIR_BOUNDS.map(([what, reason]): [string, string[], string] => [`one reason ${what}`, [reason], `NOTE lock-remade 1 ${reason}`]),
    ["one reason given twice — kept as given, not made a set", ["the same reason", "the same reason"], "NOTE lock-remade 2 the same reason"],
  ];

  it.each(RECORDS)("remade: %s → NOTE lock-remade <n> <the last reason>, LOCK_GREEN", async (_what, remade, note) => {
    const { repo } = await withACommittedRecord(remade);
    const answer = await command(repo, ["verify", PIECE]);
    expectTheNote(answer, note);
    expectGreen(answer, git(repo, "write-tree"));
  });
});

describe("a later commit's lock file is read for purity as verify reads it (SPEC §5.2, §5.4 item 3)", { timeout: 120_000 }, () => {
  const SECOND_TEST = `${OTHER_SUBJECT}/second.test.ts`;

  /**
   * The other piece locked alone; then a test added to its directory and its
   * lock made again with `remade` written in by hand, both in one commit — a
   * commit that changes a lock and a path that lock alone protects: the lock
   * before it never held the new test.
   */
  async function aLaterLockWithARecord(remade: unknown): Promise<{ repo: string; later: string }> {
    const repo = copyOf(await fixture.ready());
    await lockTheOtherPieceAlone(repo);
    stage(repo, SECOND_TEST, 'import { expect, it } from "vitest";\n\nit("is the other piece\'s second case", () => {\n  expect(1).toBe(1);\n});\n');
    await writeLock(repo, OTHER_PIECE);
    stage(repo, OTHER_LOCK_PATH, withRemade(read(repo, OTHER_LOCK_PATH), remade));
    return { repo, later: commit(repo, `a test of ${OTHER_PIECE} and its lock, with a record, in one commit`) };
  }

  // Green before this part, and to stay so: a judge that knows no record ignores the key (SPEC §5.2 [lead]); this part's reads it.
  it("a record of one reason → that lock protects the new test: the commit is pure, this piece LOCK_GREEN", async () => {
    const { repo } = await aLaterLockWithARecord([REASON]);
    expectGreen(await command(repo, ["verify", PIECE]), git(repo, "write-tree"));
  });

  it("an empty record → that file is no lock and protects nothing: lock-commit-impure <that commit> <the new test>, nothing installed", async () => {
    const { repo, later } = await aLaterLockWithARecord([]);
    const { answer, installStarted } = await verifyWitnessed(await fixture.ready(), repo, [PIECE]);
    expectImpureBy(answer, "piece-a", later, SECOND_TEST);
    expect(installStarted).toBe(false);
  });
});
