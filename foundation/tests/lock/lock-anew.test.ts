import { afterAll, describe, expect, it } from "vitest";
import type { LockFile } from "@dxb-foundation/lock";
import { OTHER_SUBJECT, PIECE, PROTECTED_BESIDE_THE_TOOL, SUBJECT } from "./fixtures/fixture-files.ts";
import { command, copyOf, fixtureOfOneFile, git, read, stage, tail, type Answer } from "./fixtures/fixture-repo.ts";
import {
  KEYS,
  KEYS_MADE_ANEW,
  LOCK_PATH,
  REASONS_AT_THEIR_BOUNDS,
  VALUE_TEST,
  commitLocksAlone,
  copyOfRepository,
  expectLastLines,
  keysOf,
  lockAnew,
  once,
  remadeLinesOf,
  remadeOf,
  textAtCommit,
  writeLockAnew,
} from "./fixtures/anew.ts";

// Piece 13 SPEC §5.3 items 1 to 4 and §5.5 "Carried", on the fixture, by the
// real command: `lock <piece> [<dir>…] --anew <reason>` makes the lock as
// before and adds the reason at the end of HEAD's record; `lock` without it
// carries the record as HEAD holds it. Every reason, every line said and the
// lock's last lines are spelled here; a blob id and the tool's files are asked of git.

const fixture = fixtureOfOneFile();
afterAll(fixture.remove);

const REASON = "made anew on purpose: the lock commit was pushed with an evidence log";
/** Given after REASON, and sorted before it: a record that sorted its reasons would put it first. */
const ANOTHER = "again: a second reason, given after the first";

/** The lines a lock text ends with where its cases close — a lock never made anew ends so. */
const CASES_CLOSE = ["  ]", "}", ""];

/** The line `lock` of the fixture's piece ends with: `cases` cases, and `beyond` protected files more than the built fixture's. */
async function lockWrittenLine(cases: number, beyond = 0): Promise<string> {
  const { original, lockCommit } = await fixture.ready();
  const toolFiles = git(original, "ls-tree", "-r", "--name-only", lockCommit, "--", "foundation/lock").split("\n");
  return `LOCK_WRITTEN piece=piece-a cases=${cases} protected=${PROTECTED_BESIDE_THE_TOOL.length + toolFiles.length + beyond}`;
}

/** The lines `lock` says of the difference against the lock before it (piece 2 SPEC §10 item 7). */
const differenceOf = (answer: Answer): string[] => answer.lines.filter((line) => /^(DIRS|CASE|PROTECTED|SCRIPT) /.test(line));

describe("lock --anew <reason> on an index that is HEAD's (SPEC §5.3 items 2 and 4)", { timeout: 120_000 }, () => {
  const madeAnew = once(async () => {
    const repo = copyOf(await fixture.ready());
    return { repo, answer: await lockAnew(repo, PIECE, REASON) };
  });

  it("ends LOCK_WRITTEN, exit 0 — the very line a lock without --anew ends with: piece=piece-a cases=12 protected=<n>", async () => {
    const { answer } = await madeAnew();
    expect(answer.lines.at(-1), tail(answer)).toBe(await lockWrittenLine(12));
    expect(answer.code).toBe(0);
  });

  it("says REMADE 1 <reason>, once, as the line before LOCK_WRITTEN — and no difference, for there is none", async () => {
    const { answer } = await madeAnew();
    expect(remadeLinesOf(answer), tail(answer)).toEqual(["REMADE 1 made anew on purpose: the lock commit was pushed with an evidence log"]);
    expect(answer.lines.at(-2)).toBe("REMADE 1 made anew on purpose: the lock commit was pushed with an evidence log");
    expect(differenceOf(answer)).toEqual([]);
  });

  it("writes HEAD's bytes with the record added as the last key, after cases — format 1, nothing else changed", async () => {
    const { repo, answer } = await madeAnew();
    const atHead = textAtCommit(repo, "HEAD", LOCK_PATH);
    expectLastLines(atHead, CASES_CLOSE);
    const record = ["  ],", '  "remade": [', '    "made anew on purpose: the lock commit was pushed with an evidence log"', "  ]", "}", ""].join("\n");
    const written = read(repo, LOCK_PATH);
    expect(written, tail(answer)).toBe(`${atHead.slice(0, -CASES_CLOSE.join("\n").length)}${record}`);
    expect(keysOf(written)).toEqual(KEYS_MADE_ANEW);
    expect((JSON.parse(written) as LockFile).format).toBe(1);
  });

  it("stages nothing and commits nothing: the lock file stands changed in the working tree alone", async () => {
    const { repo, answer } = await madeAnew();
    // Trimmed by the helper: " M <path>" — changed in the working tree, not in the index ("M  <path>").
    expect(git(repo, "status", "--porcelain"), tail(answer)).toBe(`M ${LOCK_PATH}`);
    expect(git(repo, "diff", "--cached", "--name-only")).toBe("");
    expect(git(repo, "rev-parse", "HEAD")).toBe((await fixture.ready()).lockCommit);
  });
});

describe("lock --anew <reason> with a locked test changed and staged: from the index, against HEAD's lock (SPEC §5.3 items 2 and 4)", { timeout: 120_000 }, () => {
  const madeAnew = once(async () => {
    const repo = copyOf(await fixture.ready());
    stage(repo, VALUE_TEST, `${read(repo, VALUE_TEST)}// changed after the lock\n`);
    return { repo, answer: await lockAnew(repo, PIECE, REASON) };
  });

  it("records the test with the blob id the index gives it, and the reason as the record", async () => {
    const { repo, answer } = await madeAnew();
    const lock = JSON.parse(read(repo, LOCK_PATH)) as LockFile;
    expect(lock.protected[VALUE_TEST], tail(answer)).toBe(git(repo, "rev-parse", `:${VALUE_TEST}`));
    expect(lock.remade).toEqual([REASON]);
  });

  it("says the difference against HEAD's lock first — PROTECTED changed <the test> — then REMADE 1 <reason>, then LOCK_WRITTEN", async () => {
    const { answer } = await madeAnew();
    expect(differenceOf(answer), tail(answer)).toEqual(["PROTECTED changed foundation/tests/subject/value.test.ts"]);
    expect(answer.lines.indexOf("PROTECTED changed foundation/tests/subject/value.test.ts")).toBeLessThan(answer.lines.length - 2);
    expect(answer.lines.slice(-2)).toEqual(["REMADE 1 made anew on purpose: the lock commit was pushed with an evidence log", await lockWrittenLine(12)]);
  });
});

describe("lock --anew run twice before the commit: made against HEAD's record, not the working tree's (SPEC §5.3 item 3)", { timeout: 120_000 }, () => {
  /** `lock --anew <reason>` twice on `repo`: both answers, and the lock's text after each. */
  async function twice(repo: string, reason: string): Promise<{ answers: Answer[]; afterFirst: string; afterSecond: string }> {
    const first = await lockAnew(repo, PIECE, reason);
    const afterFirst = read(repo, LOCK_PATH);
    const second = await lockAnew(repo, PIECE, reason);
    return { answers: [first, second], afterFirst, afterSecond: read(repo, LOCK_PATH) };
  }

  it("HEAD holding no record → the same bytes both times, the reason once; REMADE 1 both times", async () => {
    const ran = await twice(copyOf(await fixture.ready()), REASON);
    expect(remadeOf(ran.afterSecond), tail(ran.answers[1]!)).toEqual([REASON]);
    expect(ran.afterSecond).toBe(ran.afterFirst);
    for (const answer of ran.answers) expect(answer.lines.at(-2)).toBe("REMADE 1 made anew on purpose: the lock commit was pushed with an evidence log");
  });

  it("a lock made anew and not committed, then lock <piece> without --anew → HEAD's bytes again: the record carried is HEAD's (SPEC §5.3 item 1)", async () => {
    const built = await fixture.ready();
    const repo = copyOf(built);
    await writeLockAnew(repo, PIECE, REASON);
    const answer = await command(repo, ["lock", PIECE]);
    expect(answer.lines.at(-1), tail(answer)).toBe(await lockWrittenLine(12));
    expect(remadeLinesOf(answer)).toEqual([]);
    expect(read(repo, LOCK_PATH)).toBe(read(built.original, LOCK_PATH));
    expect(git(repo, "status", "--porcelain")).toBe("");
  });

  it("HEAD holding one reason, another given twice → both times HEAD's reason, then the other; REMADE 2 both times", async () => {
    const repo = copyOf(await fixture.ready());
    await writeLockAnew(repo, PIECE, REASON);
    commitLocksAlone(repo, "the lock made anew, alone", PIECE);
    const ran = await twice(repo, ANOTHER);
    expect(remadeOf(ran.afterSecond), tail(ran.answers[1]!)).toEqual([REASON, ANOTHER]);
    expect(ran.afterSecond).toBe(ran.afterFirst);
    for (const answer of ran.answers) expect(answer.lines.at(-2)).toBe("REMADE 2 again: a second reason, given after the first");
  });
});

describe("lock without --anew after a lock made anew was committed, twice (SPEC §5.3 item 1, §5.5 Carried)", { timeout: 120_000 }, () => {
  const TWO_REASONS = [
    "  ],",
    '  "remade": [',
    '    "made anew on purpose: the lock commit was pushed with an evidence log",',
    '    "again: a second reason, given after the first"',
    "  ]",
    "}",
    "",
  ];
  const madeAnewTwice = once(async () => {
    const repo = copyOf(await fixture.ready());
    await writeLockAnew(repo, PIECE, REASON);
    commitLocksAlone(repo, "the lock made anew, alone", PIECE);
    await writeLockAnew(repo, PIECE, ANOTHER);
    commitLocksAlone(repo, "the lock made anew a second time, alone", PIECE);
    return repo;
  });

  it("a locked test changed and staged, lock <piece> → the change taken, the record carried as HEAD holds it, in its order; no REMADE line", async () => {
    const repo = copyOfRepository(await fixture.ready(), await madeAnewTwice());
    stage(repo, VALUE_TEST, `${read(repo, VALUE_TEST)}// changed after the lock was made anew\n`);
    const answer = await command(repo, ["lock", PIECE]);
    expect(answer.lines.at(-1), tail(answer)).toBe(await lockWrittenLine(12));
    expect(remadeLinesOf(answer)).toEqual([]);
    expect(differenceOf(answer)).toEqual(["PROTECTED changed foundation/tests/subject/value.test.ts"]);
    const written = read(repo, LOCK_PATH);
    expect((JSON.parse(written) as LockFile).protected[VALUE_TEST]).toBe(git(repo, "rev-parse", `:${VALUE_TEST}`));
    expectLastLines(written, TWO_REASONS);
    expect(keysOf(written)).toEqual(KEYS_MADE_ANEW);
  });

  it("on an index that is HEAD's, lock <piece> and lock <piece> <dir> → HEAD's bytes, git status empty, no REMADE line", async () => {
    const repo = copyOfRepository(await fixture.ready(), await madeAnewTwice());
    const atHead = textAtCommit(repo, "HEAD", LOCK_PATH);
    expectLastLines(atHead, TWO_REASONS);
    for (const args of [["lock", PIECE], ["lock", PIECE, SUBJECT]]) {
      const answer = await command(repo, args);
      expect(answer.lines.at(-1), tail(answer)).toBe(await lockWrittenLine(12));
      expect(remadeLinesOf(answer)).toEqual([]);
      expect(read(repo, LOCK_PATH)).toBe(atHead);
      expect(git(repo, "status", "--porcelain")).toBe("");
    }
  });
});

// Green before this part, and to stay so: a lock never made anew is written as it always was.
describe("a lock never made anew (SPEC §5.2, §5.3 item 4)", { timeout: 120_000 }, () => {
  it("the fixture's lock holds no record: the seven keys of piece 2, cases last, its text ending where its cases close", async () => {
    const text = read((await fixture.ready()).original, LOCK_PATH);
    expect(keysOf(text)).toEqual(KEYS);
    expect(text).not.toContain('"remade"');
    expectLastLines(text, ["    }", ...CASES_CLOSE]);
  });

  it("lock <piece> again without --anew → no REMADE line, and the same bytes, with no record", async () => {
    const built = await fixture.ready();
    const repo = copyOf(built);
    const answer = await command(repo, ["lock", PIECE]);
    expect(answer.lines.at(-1), tail(answer)).toBe(await lockWrittenLine(12));
    expect(remadeLinesOf(answer)).toEqual([]);
    expect(read(repo, LOCK_PATH)).toBe(read(built.original, LOCK_PATH));
  });
});

describe("lock <piece> <dir>… --anew <reason> (SPEC §5.3)", { timeout: 120_000 }, () => {
  it("a second directory given beside --anew → DIRS added <it>, then REMADE 1 <reason>; the lock made on both, with the record", async () => {
    const repo = copyOf(await fixture.ready());
    const answer = await lockAnew(repo, PIECE, REASON, SUBJECT, OTHER_SUBJECT);
    expect(answer.lines.slice(-2), tail(answer)).toEqual(["REMADE 1 made anew on purpose: the lock commit was pushed with an evidence log", await lockWrittenLine(13, 1)]);
    expect(differenceOf(answer)).toContain("DIRS added foundation/tests/other");
    const lock = JSON.parse(read(repo, LOCK_PATH)) as LockFile;
    expect(lock.dirs).toEqual(["foundation/tests/other", "foundation/tests/subject"]);
    expect(lock.remade).toEqual([REASON]);
  });
});

describe("lock --anew — a reason at the bounds of SPEC §5.2 is taken, and said as it was given", { timeout: 120_000 }, () => {
  it.each(REASONS_AT_THEIR_BOUNDS)("a text %s → REMADE 1 <it>, then LOCK_WRITTEN; the record holds it", async (_what, reason) => {
    const repo = copyOf(await fixture.ready());
    const answer = await lockAnew(repo, PIECE, reason);
    expect(answer.lines.slice(-2), tail(answer)).toEqual([`REMADE 1 ${reason}`, await lockWrittenLine(12)]);
    expect(remadeOf(read(repo, LOCK_PATH))).toEqual([reason]);
  });

  it("a reason holding quotes → the line says them as given; the lock's text holds the reason as JSON spells it", async () => {
    const repo = copyOf(await fixture.ready());
    const answer = await lockAnew(repo, PIECE, 'the logs "a.log" and "b.log" went in with the lock');
    expect(answer.lines.at(-2), tail(answer)).toBe('REMADE 1 the logs "a.log" and "b.log" went in with the lock');
    expectLastLines(read(repo, LOCK_PATH), ["  ],", '  "remade": [', '    "the logs \\"a.log\\" and \\"b.log\\" went in with the lock"', "  ]", "}", ""]);
  });
});
