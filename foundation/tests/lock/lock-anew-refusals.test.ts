import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { expectRefused } from "./fixtures/expectations.ts";
import { OTHER_PIECE, OTHER_SUBJECT, PIECE, SUBJECT } from "./fixtures/fixture-files.ts";
import { command, commit, copyOf, fixtureOfOneFile, git, read, replacing, stage, tail, write, writeLock, type Answer } from "./fixtures/fixture-repo.ts";
import { LOCK_PATH, NOT_REASONS, OTHER_LOCK_PATH, VALUE_TEST, lockAnew, verifyWitnessed, withRemade } from "./fixtures/anew.ts";

// Piece 13 SPEC §5.3 item 5, and item 2's "every refusal of §5 `lock`
// standing", on the fixture: what `--anew` is refused for. A refusal is
// LOCK_REFUSED, exit 2, for a reason that carries the word spelled in its case
// — never as an argument the command does not know, which is how the tool
// before this part refused every `--anew` — and the lock file stays as it stood.

const fixture = fixtureOfOneFile();
afterAll(fixture.remove);

const REASON = "made anew on purpose: the lock commit was pushed with an evidence log";

/** Refused for the reason that carries `itsWord`, and not as an unknown argument: `--anew` is lock's own (SPEC §5.3). */
function expectAnewRefused(answer: Answer, itsWord: string): void {
  expectRefused(answer, itsWord);
  expect(answer.lines.at(-1), tail(answer)).not.toContain("--anew is not known");
}

/** `<args>` on a copy after `change`: refused for `itsWord`, the piece's lock file as it stood, and nothing staged by the call. */
async function expectLockRefused(args: string[], itsWord: string, change: (repo: string) => void = () => {}): Promise<void> {
  const repo = copyOf(await fixture.ready());
  change(repo);
  const [standing, staged] = [read(repo, LOCK_PATH), git(repo, "diff", "--cached", "--name-only")];
  expectAnewRefused(await command(repo, args), itsWord);
  expect(read(repo, LOCK_PATH)).toBe(standing);
  expect(git(repo, "diff", "--cached", "--name-only")).toBe(staged);
}

/** The piece's lock as HEAD holds it replaced by `text` written by hand, committed alone. */
function commitTheLockAs(repo: string, text: string): void {
  stage(repo, LOCK_PATH, text);
  commit(repo, "the lock written by hand, alone");
}

describe("lock --anew — refused (SPEC §5.3 item 5)", { timeout: 120_000 }, () => {
  it("--anew with no value → refused: it names nothing", async () => {
    await expectLockRefused(["lock", PIECE, "--anew"], "nothing");
  });

  it.each(NOT_REASONS)("--anew <a text %s> → refused: it is no reason (SPEC §5.2)", async (_what, notAReason) => {
    await expectLockRefused(["lock", PIECE, "--anew", notAReason], "reason");
  });

  it("--anew given twice → refused: twice", async () => {
    await expectLockRefused(["lock", PIECE, "--anew", REASON, "--anew", "again: a second reason"], "twice");
  });

  it("a lock made anew and not yet committed, then --anew given a text that is no reason → refused; the lock made anew stands as it was written", async () => {
    const repo = copyOf(await fixture.ready());
    const madeAnew = await lockAnew(repo, PIECE, REASON);
    expect(madeAnew.code, tail(madeAnew)).toBe(0);
    const standing = read(repo, LOCK_PATH);
    expectAnewRefused(await lockAnew(repo, PIECE, "ends with a space "), "reason");
    expect(read(repo, LOCK_PATH)).toBe(standing);
  });
});

describe("lock --anew for a piece that has no lock at HEAD — there is nothing to make anew (SPEC §5.3 item 5)", { timeout: 120_000 }, () => {
  it("no lock of the piece anywhere, its directory given → refused: no lock; no lock file is written", async () => {
    const repo = copyOf(await fixture.ready());
    expectAnewRefused(await lockAnew(repo, OTHER_PIECE, REASON, OTHER_SUBJECT), "no lock");
    expect(existsSync(join(repo, OTHER_LOCK_PATH))).toBe(false);
    expect(git(repo, "status", "--porcelain")).toBe("");
  });

  it("a first lock written and standing uncommitted in the working tree, its directory given → refused: no lock; the standing file as it stood", async () => {
    const repo = copyOf(await fixture.ready());
    await writeLock(repo, OTHER_PIECE, OTHER_SUBJECT);
    const standing = read(repo, OTHER_LOCK_PATH);
    expectAnewRefused(await lockAnew(repo, OTHER_PIECE, REASON, OTHER_SUBJECT), "no lock");
    expect(read(repo, OTHER_LOCK_PATH)).toBe(standing);
  });

  // SPEC §5.2: a record that is no list of reasons "is not a lock file where it is read" — and `lock` reads HEAD's.
  it("HEAD's lock file holding an empty record is no lock: --anew, its directory given → refused: no lock; the file as it stood", async () => {
    const repo = copyOf(await fixture.ready());
    commitTheLockAs(repo, withRemade(read(repo, LOCK_PATH), []));
    const standing = read(repo, LOCK_PATH);
    expectAnewRefused(await lockAnew(repo, PIECE, REASON, SUBJECT), "no lock");
    expect(read(repo, LOCK_PATH)).toBe(standing);
  });

  it("the same HEAD, lock <piece> without --anew and without a directory → refused as a first lock is: it names its directories", async () => {
    const repo = copyOf(await fixture.ready());
    commitTheLockAs(repo, withRemade(read(repo, LOCK_PATH), []));
    const standing = read(repo, LOCK_PATH);
    expectRefused(await command(repo, ["lock", PIECE]), "directories");
    expect(read(repo, LOCK_PATH)).toBe(standing);
  });
});

describe("lock --anew — every refusal of a lock made as before stands (SPEC §5.3 item 2)", { timeout: 120_000 }, () => {
  it("a locked test that declares a retry, staged → refused: retry", async () => {
    await expectLockRefused(["lock", PIECE, "--anew", REASON], "retry", (repo) => {
      stage(repo, VALUE_TEST, replacing(read(repo, VALUE_TEST), 'it("is doubled by the helper", () => {', 'it("is doubled by the helper", { retry: 2 }, () => {'));
    });
  });

  it("the index holding a lock file of the piece that is not HEAD's — a record staged by hand → refused: HEAD; the staged file as it stood", async () => {
    await expectLockRefused(["lock", PIECE, "--anew", REASON], "HEAD", (repo) => {
      stage(repo, LOCK_PATH, withRemade(read(repo, LOCK_PATH), ["a record no command wrote"]));
    });
  });

  it("a running tool that differs from foundation/lock/ in the index → refused: differs", async () => {
    await expectLockRefused(["lock", PIECE, "--anew", REASON], "differs", (repo) => {
      const toolFile = "foundation/lock/src/index.ts";
      write(repo, toolFile, `${read(repo, toolFile)}\n// edited in the working tree, not staged\n`);
    });
  });
});

// Refused before this part too — as an argument nobody knew — and to stay refused once `lock` knows it.
describe("--anew beside verify (SPEC §5.3 item 5)", { timeout: 120_000 }, () => {
  it.each<[string, string[]]>([
    ["verify <piece>", [PIECE]],
    ["verify --all", ["--all"]],
  ])("%s --anew <reason> → LOCK_REFUSED, exit 2, its reason naming --anew; nothing installed, the lock file as it stood", async (_what, args) => {
    const built = await fixture.ready();
    const repo = copyOf(built);
    const { answer, installStarted } = await verifyWitnessed(built, repo, [...args, "--anew", REASON]);
    expectRefused(answer, "--anew");
    expect(installStarted).toBe(false);
    expect(read(repo, LOCK_PATH)).toBe(read(built.original, LOCK_PATH));
  });
});
