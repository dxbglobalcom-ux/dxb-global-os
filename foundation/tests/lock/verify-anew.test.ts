import { afterAll, describe, expect, it } from "vitest";
import { expectGreen } from "./fixtures/expect-green.ts";
import { kindsOf } from "./fixtures/expectations.ts";
import { OTHER_PIECE, PIECE, PRODUCT_FILE } from "./fixtures/fixture-files.ts";
import { command, commit, copyOf, fixtureOfOneFile, git, namesCommit, offencesOf, read, replacing, stage, tail, verdictOf } from "./fixtures/fixture-repo.ts";
import {
  EVIDENCE,
  KEYS_MADE_ANEW,
  LOCK_PATH,
  VALUE_TEST,
  commitLocksAlone,
  copyOfRepository,
  expectGreenOf,
  expectImpureBy,
  expectLastLines,
  expectTheNote,
  keysOf,
  lockTheOtherPieceAlone,
  once,
  remadeNotesOf,
  textAtCommit,
  trap,
  verifyWitnessed,
  writeLockAnew,
} from "./fixtures/anew.ts";

// Piece 13 SPEC §5.4 items 2 and 3 and §5.5, on the fixture, by the real
// command: the trap a lock commit falls into, the heal a lock made anew brings,
// and what `verify` says of a lock that holds the record. Every reason, every
// note and the last lines of a lock are spelled here.

const fixture = fixtureOfOneFile();
afterAll(fixture.remove);

const FIRST = "the lock commit was pushed together with an evidence log";
/** Given after FIRST, and sorted before it: a record that sorted its reasons would put it first. */
const SECOND = "again: made anew a second time, and the first stays first";

const FIRST_NOTE = "NOTE lock-remade 1 the lock commit was pushed together with an evidence log";

/** The trap: the lock made again, committed together with the evidence of its run (SPEC §5.5). */
const theTrap = once(async () => {
  const repo = copyOf(await fixture.ready());
  return { repo, impure: await trap(repo) };
});

/** The trap healed: the lock made anew, committed alone. */
const healed = once(async () => {
  const repo = copyOfRepository(await fixture.ready(), (await theTrap()).repo);
  const answer = await writeLockAnew(repo, PIECE, FIRST);
  return { repo, answer, heal: commitLocksAlone(repo, "the lock made anew, alone", PIECE) };
});

/** Healed, then made anew a second time, committed alone. */
const healedTwice = once(async () => {
  const repo = copyOfRepository(await fixture.ready(), (await healed()).repo);
  const answer = await writeLockAnew(repo, PIECE, SECOND);
  return { repo, answer, again: commitLocksAlone(repo, "the lock made anew a second time, alone", PIECE) };
});

// Green before this part: the defect it closes, as it stands.
describe("the trap, shown first (SPEC §5.5): a commit that holds the piece's lock together with a path no lock protects", { timeout: 120_000 }, () => {
  it("verify → lock-commit-impure <the commit> <the path>, LOCK_RED, exit 1 — nothing installed, and no lock-remade note", async () => {
    const { repo, impure } = await theTrap();
    const { answer, installStarted } = await verifyWitnessed(await fixture.ready(), repo, [PIECE]);
    expectImpureBy(answer, "piece-a", impure, "evidence/lock-run.log");
    expect(remadeNotesOf(answer)).toEqual([]);
    expect(installStarted).toBe(false);
  });

  it("lock <piece> after it → HEAD's bytes, git status empty — and the piece still red by the same offence", async () => {
    const built = await fixture.ready();
    const { repo: trapped, impure } = await theTrap();
    const repo = copyOfRepository(built, trapped);
    const answer = await command(repo, ["lock", PIECE]);
    expect(answer.lines.at(-1), tail(answer)).toMatch(/^LOCK_WRITTEN piece=piece-a cases=12 protected=\d+$/);
    expect(read(repo, LOCK_PATH)).toBe(textAtCommit(repo, "HEAD", LOCK_PATH));
    expect(git(repo, "status", "--porcelain")).toBe("");
    expectImpureBy((await verifyWitnessed(built, repo, [PIECE])).answer, "piece-a", impure, "evidence/lock-run.log");
  });
});

describe("the heal (SPEC §5.5): lock <piece> --anew <reason>, the lock file committed alone", { timeout: 120_000 }, () => {
  it("lock said REMADE 1 <reason> as the line before LOCK_WRITTEN", async () => {
    const { answer } = await healed();
    expect(answer.lines.at(-2), tail(answer)).toBe("REMADE 1 the lock commit was pushed together with an evidence log");
  });

  it("verify → NOTE lock-remade 1 <reason>, and LOCK_GREEN, exit 0 — judged from the commit that made it anew (SPEC §5.4 items 2 and 3)", async () => {
    const { repo, heal } = await healed();
    const answer = await command(repo, ["verify", PIECE]);
    expectTheNote(answer, FIRST_NOTE);
    expectGreen(answer, git(repo, "write-tree"));
    const judgedBy = verdictOf(answer).fields.lock;
    expect(namesCommit(judgedBy, heal), `${judgedBy} does not name ${heal}`).toBe(true);
  });

  it('the lock at HEAD holds "remade": ["<reason>"] as its last key, and format 1', async () => {
    const atHead = textAtCommit((await healed()).repo, "HEAD", LOCK_PATH);
    expectLastLines(atHead, ["  ],", '  "remade": [', '    "the lock commit was pushed together with an evidence log"', "  ]", "}", ""]);
    expect(keysOf(atHead)).toEqual(KEYS_MADE_ANEW);
    expect((JSON.parse(atHead) as { format: unknown }).format).toBe(1);
  });
});

describe("a second time (SPEC §5.5): --anew <another>, committed alone", { timeout: 120_000 }, () => {
  it("lock said REMADE 2 <another>", async () => {
    const { answer } = await healedTwice();
    expect(answer.lines.at(-2), tail(answer)).toBe("REMADE 2 again: made anew a second time, and the first stays first");
  });

  it("verify → NOTE lock-remade 2 <another>, and LOCK_GREEN", async () => {
    const { repo, again } = await healedTwice();
    const answer = await command(repo, ["verify", PIECE]);
    expectTheNote(answer, "NOTE lock-remade 2 again: made anew a second time, and the first stays first");
    expectGreen(answer, git(repo, "write-tree"));
    expect(namesCommit(verdictOf(answer).fields.lock, again)).toBe(true);
  });

  it("the lock at HEAD holds both reasons, the first first, as its last key", async () => {
    expectLastLines(textAtCommit((await healedTwice()).repo, "HEAD", LOCK_PATH), [
      "  ],",
      '  "remade": [',
      '    "the lock commit was pushed together with an evidence log",',
      '    "again: made anew a second time, and the first stays first"',
      "  ]",
      "}",
      "",
    ]);
  });
});

describe("the note, before any offence and whatever the verdict — never an offence (SPEC §5.4 item 2)", { timeout: 120_000 }, () => {
  it("a locked test changed and staged after the heal → the note, then protected-changed alone; LOCK_RED offences=1, nothing installed", async () => {
    const built = await fixture.ready();
    const repo = copyOfRepository(built, (await healed()).repo);
    stage(repo, VALUE_TEST, `${read(repo, VALUE_TEST)}// changed after the heal\n`);
    const { answer, installStarted } = await verifyWitnessed(built, repo, [PIECE]);
    expectTheNote(answer, FIRST_NOTE);
    expect(offencesOf(answer)).toEqual([{ kind: "protected-changed", detail: VALUE_TEST }]);
    expect(verdictOf(answer)).toMatchObject({ word: "LOCK_RED", fields: { piece: "piece-a", offences: "1" } });
    expect(answer.code).toBe(1);
    expect(installStarted).toBe(false);
  });

  it("product staged so that a locked case fails, after the heal → the note before the run's offences; LOCK_RED", async () => {
    const repo = copyOfRepository(await fixture.ready(), (await healed()).repo);
    stage(repo, PRODUCT_FILE, replacing(read(repo, PRODUCT_FILE), "return 42;", "return 41;"));
    const answer = await command(repo, ["verify", PIECE]);
    expectTheNote(answer, FIRST_NOTE);
    expect(kindsOf(answer)).toEqual(["case-not-passed", "exit-nonzero", "file-failed"]);
    expect(verdictOf(answer).word).toBe("LOCK_RED");
    expect(answer.code).toBe(1);
  });

  // Green before this part, and to stay so.
  it("a lock never made anew → no lock-remade note: the fixture as built, LOCK_GREEN", async () => {
    const answer = await command(copyOf(await fixture.ready()), ["verify", PIECE]);
    expect(remadeNotesOf(answer), tail(answer)).toEqual([]);
    expectGreen(answer);
  });
});

describe("a lock made anew is a lock commit like any other: committed with a path no lock protects, it is impure in its turn (SPEC §5.4 item 3)", { timeout: 120_000 }, () => {
  it("→ lock-commit-impure <that commit> <its path>, the note before it; the trap's commit is no longer in the range", async () => {
    const built = await fixture.ready();
    const repo = copyOfRepository(built, (await theTrap()).repo);
    await writeLockAnew(repo, PIECE, FIRST);
    git(repo, "add", "--", LOCK_PATH);
    stage(repo, "evidence/second-run.log", "the evidence of the second run, committed with the lock made anew\n");
    const impureAgain = commit(repo, "the lock made anew, committed together with the evidence of its run");
    const { answer, installStarted } = await verifyWitnessed(built, repo, [PIECE]);
    expectTheNote(answer, FIRST_NOTE);
    expectImpureBy(answer, "piece-a", impureAgain, "evidence/second-run.log");
    expect(installStarted).toBe(false);
  });
});

describe("it heals one piece, not its neighbours (SPEC §5.5)", { timeout: 120_000 }, () => {
  /** Two locked pieces: the other's lock committed alone, then the trap — this piece's lock commit, after the other's. */
  const bothTrapped = once(async () => {
    const repo = copyOf(await fixture.ready());
    await lockTheOtherPieceAlone(repo);
    return { repo, impure: await trap(repo) };
  });
  /** This piece made anew, committed alone. */
  const oneHealed = once(async () => {
    const { repo: trapped, impure } = await bothTrapped();
    const repo = copyOfRepository(await fixture.ready(), trapped);
    await writeLockAnew(repo, PIECE, FIRST);
    commitLocksAlone(repo, `the lock of ${PIECE} made anew, alone`, PIECE);
    return { repo, impure };
  });

  // Green before this part: the trap, for two.
  it("both lock commits at or before the impure commit → both red by the same offence", async () => {
    const built = await fixture.ready();
    const { repo, impure } = await bothTrapped();
    for (const piece of [PIECE, OTHER_PIECE]) expectImpureBy((await verifyWitnessed(built, repo, [piece])).answer, piece, impure, EVIDENCE);
  });

  it("one made anew → it is green with its note; the other still red by the same offence, with no note", async () => {
    const { repo, impure } = await oneHealed();
    const healedOne = await command(repo, ["verify", PIECE]);
    expectTheNote(healedOne, FIRST_NOTE);
    expectGreenOf(healedOne, PIECE);
    const neighbour = (await verifyWitnessed(await fixture.ready(), repo, [OTHER_PIECE])).answer;
    expectImpureBy(neighbour, OTHER_PIECE, impure, EVIDENCE);
    expect(remadeNotesOf(neighbour)).toEqual([]);
  });

  it("the other made anew too → it is green with its own note; verify --all → LOCKS_GREEN pieces=2, a note for each", async () => {
    const repo = copyOfRepository(await fixture.ready(), (await oneHealed()).repo);
    await writeLockAnew(repo, OTHER_PIECE, SECOND);
    commitLocksAlone(repo, `the lock of ${OTHER_PIECE} made anew, alone`, OTHER_PIECE);
    const neighbour = await command(repo, ["verify", OTHER_PIECE]);
    expectTheNote(neighbour, "NOTE lock-remade 1 again: made anew a second time, and the first stays first");
    expectGreenOf(neighbour, OTHER_PIECE);
    const all = await command(repo, ["verify", "--all"]);
    expect(offencesOf(all), tail(all)).toEqual([]);
    expect(remadeNotesOf(all)).toEqual([FIRST_NOTE, "NOTE lock-remade 1 again: made anew a second time, and the first stays first"]);
    expect(all.lines.at(-1)).toBe("LOCKS_GREEN pieces=2");
    expect(all.code).toBe(0);
  });

  it("both made anew and committed in one commit of the two lock files alone — such a commit is pure → both green, each with its note", async () => {
    const repo = copyOfRepository(await fixture.ready(), (await bothTrapped()).repo);
    await writeLockAnew(repo, PIECE, FIRST);
    await writeLockAnew(repo, OTHER_PIECE, SECOND);
    commitLocksAlone(repo, "both locks made anew, in one commit of lock files alone", PIECE, OTHER_PIECE);
    for (const [piece, note] of [
      [PIECE, FIRST_NOTE],
      [OTHER_PIECE, "NOTE lock-remade 1 again: made anew a second time, and the first stays first"],
    ] as const) {
      const answer = await command(repo, ["verify", piece]);
      expectTheNote(answer, note);
      expectGreenOf(answer, piece);
    }
  });
});
