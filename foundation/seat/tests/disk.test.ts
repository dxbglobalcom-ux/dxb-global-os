import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
// The seat is tried live and has no package link in the tests (piece 12 holds no locked test): its pure disk look is
// reached by its path.
import { diskFinding, lookAtTheDisk } from "../src/disk.ts";
import type { DiskLook } from "../src/disk.ts";

// The look's second reading, planted: what the next read of `.claude.json` meets in place of the real one. Every
// other call reaches the real file system.
const planted = vi.hoisted(() => ({ nextRead: undefined as ((path: string) => void) | undefined }));
vi.mock("node:fs", async (importOriginal) => {
  const real = await importOriginal<typeof import("node:fs")>();
  const readFileSync = ((path: string, ...rest: unknown[]) => {
    const before = planted.nextRead;
    if (before !== undefined && path.endsWith(".claude.json")) {
      planted.nextRead = undefined;
      before(path);
    }
    return (real.readFileSync as (...args: unknown[]) => unknown)(path, ...rest);
  }) as typeof real.readFileSync;
  return { ...real, readFileSync };
});

// Piece 12's SPEC §4, "The disk", and §5: a finding the run could not settle is never guessed. `~/.claude.json` is
// looked at for its modification time and for how often it holds a session's own names. A file that does not stand
// holds no name; one that stands and could not be read is said to be unread — never taken for one that holds none,
// the rule the walk of `~/.claude/` keeps for a directory it could not list. Every home is made here; every expected
// value is spelled.

const scratch = mkdtempSync(join(tmpdir(), "dxb-seat-disk-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const WHEN = new Date("2026-12-19T10:00:00.000Z");
const NAMES = ["trial-dir-7f3a", "session-0c91"];
const HOLDING_TWO = JSON.stringify({ projects: { "/tmp/trial-dir-7f3a": {} }, lastSession: "session-0c91", other: "x" });

let homes = 0;
/** A home of its own, with `.claude/` in it. */
function aHome(): string {
  homes += 1;
  const home = join(scratch, `home-${homes}`);
  mkdirSync(join(home, ".claude"), { recursive: true });
  return home;
}

/** A home whose `.claude.json` holds `text`, modified at WHEN. */
function aHomeWith(text: string): { home: string; file: string } {
  const home = aHome();
  const file = join(home, ".claude.json");
  writeFileSync(file, text);
  utimesSync(file, WHEN, WHEN);
  return { home, file };
}

describe("lookAtTheDisk — ~/.claude.json: absent, read, or unread (piece 12's SPEC §4)", () => {
  it("a file that stands and is read: its time, and how often it holds the session's names", () => {
    const { home } = aHomeWith(HOLDING_TWO);
    expect(lookAtTheDisk(home, NAMES)).toEqual({ claudeJsonModified: WHEN.toISOString(), claudeJsonNamesIt: 2, underClaude: [], unreadable: 0 });
  });

  it("no such file: absent, and it holds no name", () => {
    expect(lookAtTheDisk(aHome(), NAMES)).toEqual({ claudeJsonModified: "absent", claudeJsonNamesIt: 0, underClaude: [], unreadable: 0 });
  });

  it("a home that is a file: nothing can stand under it — absent, no name, and no directory unread", () => {
    const home = join(scratch, "a-file-for-a-home");
    writeFileSync(home, "");
    expect(lookAtTheDisk(home, NAMES)).toEqual({ claudeJsonModified: "absent", claudeJsonNamesIt: 0, underClaude: [], unreadable: 0 });
  });

  it("a file that stands and may not be read: its time, and its names unread — never 0", () => {
    const { home, file } = aHomeWith(HOLDING_TWO);
    chmodSync(file, 0o000);
    try {
      // The case's own ground: the file stands and this user cannot read it (a user who may read everything would).
      expect(() => readFileSync(file)).toThrow(/EACCES/);
      expect(lookAtTheDisk(home, NAMES)).toEqual({ claudeJsonModified: WHEN.toISOString(), claudeJsonNamesIt: "unread", underClaude: [], unreadable: 0 });
    } finally {
      chmodSync(file, 0o600);
    }
  });

  it("a directory standing in the file's place: its time, and its names unread — never 0", () => {
    const home = aHome();
    const place = join(home, ".claude.json");
    mkdirSync(place);
    utimesSync(place, WHEN, WHEN);
    expect(lookAtTheDisk(home, NAMES)).toEqual({ claudeJsonModified: WHEN.toISOString(), claudeJsonNamesIt: "unread", underClaude: [], unreadable: 0 });
  });

  it("a file gone between its time and its reading: absent and no name — never a time beside a count never read", () => {
    const { home, file } = aHomeWith(HOLDING_TWO);
    planted.nextRead = () => rmSync(file);
    expect(lookAtTheDisk(home, NAMES)).toEqual({ claudeJsonModified: "absent", claudeJsonNamesIt: 0, underClaude: [], unreadable: 0 });
  });

  it("a file that stands and whose reading fails on the disk (EIO): its time, and its names unread — never 0", () => {
    const { home } = aHomeWith(HOLDING_TWO);
    planted.nextRead = (path) => {
      throw Object.assign(new Error(`EIO: i/o error, open '${path}'`), { code: "EIO" });
    };
    const look = lookAtTheDisk(home, NAMES);
    expect(look).toEqual({ claudeJsonModified: WHEN.toISOString(), claudeJsonNamesIt: "unread", underClaude: [], unreadable: 0 });
    expect(diskFinding([look, aLook(0)]).details).toBe("under=~/.claude/ unreadable=0 claude_json_names_a_trial_session=unread");
    expect(diskFinding([look, aLook(2)]).details).toBe("under=~/.claude/ unreadable=0 claude_json_names_a_trial_session=2+unread");
  });

  it("a home that may not be searched: the file's time and names unread, and ~/.claude/ counted as not listed", () => {
    const { home } = aHomeWith(HOLDING_TWO);
    chmodSync(home, 0o000);
    try {
      expect(() => readFileSync(join(home, ".claude.json"))).toThrow(/EACCES/);
      expect(lookAtTheDisk(home, NAMES)).toEqual({ claudeJsonModified: "unread", claudeJsonNamesIt: "unread", underClaude: [], unreadable: 1 });
    } finally {
      chmodSync(home, 0o700);
    }
  });

  it("names under ~/.claude/ are listed by path, the file's count beside them", () => {
    const { home } = aHomeWith(HOLDING_TWO);
    mkdirSync(join(home, ".claude", "projects", "-tmp-trial-dir-7f3a"), { recursive: true });
    writeFileSync(join(home, ".claude", "projects", "-tmp-trial-dir-7f3a", "session-0c91.jsonl"), "");
    writeFileSync(join(home, ".claude", "settings.json"), "{}");
    expect(lookAtTheDisk(home, NAMES)).toEqual({
      claudeJsonModified: WHEN.toISOString(),
      claudeJsonNamesIt: 2,
      underClaude: ["projects/-tmp-trial-dir-7f3a", "projects/-tmp-trial-dir-7f3a/session-0c91.jsonl"],
      unreadable: 0,
    });
  });
});

/** A last look of one session, as the trial keeps it. */
const aLook = (claudeJsonNamesIt: DiskLook["claudeJsonNamesIt"], underClaude: string[] = [], unreadable = 0): DiskLook => ({
  claudeJsonModified: WHEN.toISOString(),
  claudeJsonNamesIt,
  underClaude,
  unreadable,
});

describe("diskFinding — the file's count over the last looks: a number only when every look read it", () => {
  it.each<[string, DiskLook[], string]>([
    ["every look read it", [aLook(1), aLook(0), aLook(2)], "under=~/.claude/ unreadable=0 claude_json_names_a_trial_session=3"],
    ["every look read it, and none names a session: 0 is a real answer", [aLook(0), aLook(0), aLook(0)], "under=~/.claude/ unreadable=0 claude_json_names_a_trial_session=0"],
    ["one look could not read it, the others found none: unread, never 0", [aLook(0), aLook("unread"), aLook(0)], "under=~/.claude/ unreadable=0 claude_json_names_a_trial_session=unread"],
    ["one look could not read it, the others found two: two, and unread beside them", [aLook(2), aLook("unread"), aLook(0)], "under=~/.claude/ unreadable=0 claude_json_names_a_trial_session=2+unread"],
    ["no look could read it", [aLook("unread"), aLook("unread"), aLook("unread")], "under=~/.claude/ unreadable=0 claude_json_names_a_trial_session=unread"],
  ])("%s", (_what, looks, details) => {
    expect(diskFinding(looks)).toEqual({ name: "disk.left", value: "none", details });
  });

  it("names left under ~/.claude/ are the finding's value; the most directories any look could not list stand beside it", () => {
    expect(diskFinding([aLook(0, ["projects/-tmp-trial-dir-7f3a"], 1), aLook(0, [], 2)])).toEqual({
      name: "disk.left",
      value: "projects/-tmp-trial-dir-7f3a",
      details: "under=~/.claude/ unreadable=2 claude_json_names_a_trial_session=0",
    });
  });

  it("the trial did not reach its last look: unclear", () => {
    expect(diskFinding(undefined)).toEqual({ name: "disk.left", value: "unclear", details: "the trial did not reach its last look" });
  });
});
