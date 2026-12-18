import { createHash } from "node:crypto";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { differenceOf, readChain, readPasses } from "@dxb-foundation/chain";
import { chainCommand } from "../chain/fixtures/command.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import { COMMAND_MS, sortedByBytes } from "./fixtures/the-check.ts";
import { EXPECTED_FIXTURE, EXPECTED_REAL, FIXTURE_SCHEMA_FILES, REAL_FUNCTION_FILES, REAL_REFERENCE_FILES, REAL_SCHEMA_FILES, fixtureRoot, schemaFileOfTheFixture } from "./fixtures/the-chains.ts";
import { offencesOf } from "./fixtures/the-form.ts";

// Piece 6a's SPEC §6 A: what is true without the bench — the pure difference, the command's refusals before any
// connection, and the two expected texts held to §4.2 and §4.3. Every file a case writes lies in a temporary
// directory outside the repository.

const scratch = mkdtempSync(join(tmpdir(), "dxb-foundation-snapshot-"));
afterAll(() => {
  try {
    chmodSync(join(scratch, "unreadable.txt"), 0o600);
  } catch {
    // Not made: the case that makes it did not run.
  }
  rmSync(scratch, { recursive: true, force: true });
  removeTheChainRoots();
});

const SNAPSHOT_USAGE = "usage: cli.ts snapshot [--check <file>]";
const CHAIN_USAGE = "usage: cli.ts up [--root <dir>] [--wait <seconds>]";

describe("A.1 differenceOf — lines as multisets, each list sorted by bytes", () => {
  it("equal texts: nothing on either side", () => {
    const text = "snapshot-format 1\nrole a\nrole b\n";
    expect(differenceOf(text, text)).toEqual({ expectedOnly: [], actualOnly: [] });
  });

  it("one changed line: the old line on the expected side, the new on the actual side", () => {
    expect(differenceOf("snapshot-format 1\nrole a\nrole b\nrole c\n", "snapshot-format 1\nrole a\nrole B\nrole c\n")).toEqual({
      expectedOnly: ["role b"],
      actualOnly: ["role B"],
    });
  });

  it("a line twice against once: the one it holds more of, once — and the other way round", () => {
    expect(differenceOf("snapshot-format 1\nrole a\nrole a\n", "snapshot-format 1\nrole a\n")).toEqual({ expectedOnly: ["role a"], actualOnly: [] });
    expect(differenceOf("snapshot-format 1\nrole a\n", "snapshot-format 1\nrole a\nrole a\nrole a\n")).toEqual({ expectedOnly: [], actualOnly: ["role a", "role a"] });
  });

  it("each list is sorted by UTF-8 bytes, whatever order the lines came in — U+FF01 before U+1F600, which UTF-16 order puts after it", () => {
    const expected = "snapshot-format 1\nz\nb\n\u{1F600}\n！\nB\n";
    const actual = "snapshot-format 1\n";
    expect(differenceOf(expected, actual)).toEqual({ expectedOnly: ["B", "b", "z", "！", "\u{1F600}"], actualOnly: [] });
    expect(differenceOf(actual, expected)).toEqual({ expectedOnly: [], actualOnly: ["B", "b", "z", "！", "\u{1F600}"] });
  });

  it("a final newline missing is not equal: the difference is not empty, on either side", () => {
    const whole = "snapshot-format 1\nrole a\nrole b\n";
    const cut = "snapshot-format 1\nrole a\nrole b";
    for (const [one, other] of [[whole, cut], [cut, whole]] as const) {
      const { expectedOnly, actualOnly } = differenceOf(one, other);
      expect(expectedOnly.length + actualOnly.length).toBeGreaterThan(0);
    }
  });
});

describe("A.2 the command refuses before any connection, and answers its usage lines", { timeout: COMMAND_MS }, () => {
  // What gives "before any connection" its force: with no instance standing, a command that connected first
  // could not have answered a refusal of its own — it would have failed on the connection.
  it("no instance stands while these cases run", () => {
    expect(readInstances()).toEqual([]);
  });

  const written = (name: string, content: string): string => {
    const path = join(scratch, name);
    writeFileSync(path, content);
    return path;
  };

  const refusals: [string, () => string][] = [
    ["a file that is absent", () => join(scratch, "absent.txt")],
    [
      "a directory",
      () => {
        mkdirSync(join(scratch, "a-directory"));
        return join(scratch, "a-directory");
      },
    ],
    [
      "a file that cannot be read",
      () => {
        const path = written("unreadable.txt", "snapshot-format 1\nrole a\n");
        chmodSync(path, 0o000);
        return path;
      },
    ],
  ];
  it.each(refusals)("%s → SNAPSHOT_REFUSED no-expected, exit 2", async (_what, made) => {
    const path = made();
    const said = await chainCommand(["snapshot", "--check", path], COMMAND_MS);
    expect(said.lines, said.stderr).toEqual(["SNAPSHOT_REFUSED no-expected"]);
    expect(said.code).toBe(2);
  });

  it("the absent file is still absent after the refusal: the command never writes an expected text", async () => {
    const path = join(scratch, "still-absent.txt");
    await chainCommand(["snapshot", "--check", path], COMMAND_MS);
    expect(() => readFileSync(path)).toThrow(/ENOENT/);
  });

  const malformed: [string, string][] = [
    ["no bytes at all", ""],
    ["a first line that is not snapshot-format 1", "snapshot-format 2\nrole a\n"],
    ["a first line missing", "role a\nrole b\n"],
    ["a line out of order", "snapshot-format 1\nrole b\nrole a\n"],
    ["a carriage return", "snapshot-format 1\r\nrole a\r\n"],
    ["a carriage return inside a line", "snapshot-format 1\nrole a\rb\n"],
    ["no final newline", "snapshot-format 1\nrole a"],
    ["an empty line", "snapshot-format 1\n\nrole a\n"],
    ["an empty last line", "snapshot-format 1\nrole a\n\n"],
  ];
  it.each(malformed)("%s → SNAPSHOT_REFUSED expected-malformed, exit 2", async (what, content) => {
    const said = await chainCommand(["snapshot", "--check", written(`malformed-${what.replaceAll(" ", "-")}.txt`, content)], COMMAND_MS);
    expect(said.lines, said.stderr).toEqual(["SNAPSHOT_REFUSED expected-malformed"]);
    expect(said.code).toBe(2);
  });

  const notTheSnapshotsWords: [string, string[]][] = [
    ["snapshot extra", ["snapshot", "extra"]],
    ["snapshot --check", ["snapshot", "--check"]],
    ["snapshot --check a b", ["snapshot", "--check", "a", "b"]],
    ["snapshot --check a --check b", ["snapshot", "--check", "a", "--check", "b"]],
    ["snapshot --root a", ["snapshot", "--root", "a"]],
    ["snapshot --fix", ["snapshot", "--fix"]],
  ];
  it.each(notTheSnapshotsWords)("%s → its own usage line, exit 2", async (_said, words) => {
    const said = await chainCommand(words, COMMAND_MS);
    expect(said.lines, said.stderr).toEqual([SNAPSHOT_USAGE]);
    expect(said.code).toBe(2);
  });

  const neitherCall: [string, string[]][] = [
    ["no word", []],
    ["down", ["down"]],
    ["snapshots", ["snapshots"]],
    ["Snapshot", ["Snapshot"]],
    ["check", ["check"]],
  ];
  it.each(neitherCall)("%s, neither up nor snapshot → piece 3's usage line unchanged, exit 2", async (_said, words) => {
    const said = await chainCommand(words, COMMAND_MS);
    expect(said.lines, said.stderr).toEqual([CHAIN_USAGE]);
    expect(said.code).toBe(2);
  });
});

describe("SPEC §11.1 rows 7 and 9 without the bench: a byte-order mark and bytes that are not UTF-8 are malformations, a line held twice is not; a carriage return does not split a line", { timeout: COMMAND_MS }, () => {
  it("no instance stands while these cases run", () => {
    expect(readInstances()).toEqual([]);
  });

  const bytesWritten = (name: string, bytes: Buffer): string => {
    const path = join(scratch, name);
    writeFileSync(path, bytes);
    return path;
  };
  const ascii = (text: string): Buffer => Buffer.from(text, "utf8");

  const notASnapshotsBytes: [string, Buffer][] = [
    ["a byte-order mark before the first line", Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), ascii("snapshot-format 1\nrole a\n")])],
    ["a byte that is never UTF-8 (0xff)", Buffer.concat([ascii("snapshot-format 1\nrole "), Buffer.from([0xff]), ascii("\n")])],
    ["a continuation byte with nothing before it (0x80)", Buffer.concat([ascii("snapshot-format 1\nrole "), Buffer.from([0x80]), ascii("\n")])],
    ["a character cut short (0xe2 0x82, then a newline)", Buffer.concat([ascii("snapshot-format 1\nrole "), Buffer.from([0xe2, 0x82]), ascii("\n")])],
    ["an overlong spelling of '/' (0xc0 0xaf)", Buffer.concat([ascii("snapshot-format 1\nrole "), Buffer.from([0xc0, 0xaf]), ascii("\n")])],
  ];
  it.each(notASnapshotsBytes)("%s → SNAPSHOT_REFUSED expected-malformed, exit 2", async (what, bytes) => {
    const said = await chainCommand(["snapshot", "--check", bytesWritten(`bytes-${what.replaceAll(/[^a-z0-9]+/g, "-")}.txt`, bytes)], COMMAND_MS);
    expect(said.lines, said.stderr).toEqual(["SNAPSHOT_REFUSED expected-malformed"]);
    expect(said.code).toBe(2);
  });

  // With no instance standing, a file the check accepts can only be answered by the reach for a connection, which
  // fails: what proves the file got past its judgement is that it is answered as the same file with the line once
  // is — not by a refusal of the file — and that the answer is the refused connection's.
  it("a line held twice, side by side, is no malformation: answered as the file holding it once is, by the refused connection, never expected-malformed", async () => {
    const once = await chainCommand(["snapshot", "--check", bytesWritten("held-once.txt", ascii("snapshot-format 1\nrole a\n"))], COMMAND_MS);
    const twice = await chainCommand(["snapshot", "--check", bytesWritten("held-twice.txt", ascii("snapshot-format 1\nrole a\nrole a\n"))], COMMAND_MS);
    expect(twice.lines, twice.stderr).toEqual(once.lines);
    expect(twice.code).toBe(once.code);
    for (const refusal of ["SNAPSHOT_REFUSED expected-malformed", "SNAPSHOT_REFUSED no-expected"]) expect(twice.lines).not.toContain(refusal);
    expect(twice.stderr).toMatch(/ECONNREFUSED/);
  });

  it("differenceOf splits at \\n and nothing else: a text holding \\r\\n keeps the carriage return on its line", () => {
    expect(differenceOf("snapshot-format 1\nrole a\r\n", "snapshot-format 1\nrole a\n")).toEqual({ expectedOnly: ["role a\r"], actualOnly: ["role a"] });
  });
});

describe("A.3 both expected texts obey SPEC §4.2 and hold no line of a kind §4.3 does not name", () => {
  it("the judge is seen to work first: it finds each offence planted in a text that is otherwise in the form", () => {
    const good = "snapshot-format 1\nschema os owner os_owner\nschema os_chain owner postgres\n";
    expect(offencesOf(good)).toEqual([]);
    const planted: [string, string][] = [
      ["snapshot-format 1\nschema os owner os_owner\nschema os_chain owner postgres", "no final newline"],
      ["snapshot-format 1\r\nschema os owner os_owner\n", "a carriage return"],
      ["snapshot-format 2\nschema os owner os_owner\n", `line 1 is not "snapshot-format 1"`],
      ["snapshot-format 1\nschema os_chain owner postgres\nschema os owner os_owner\n", "line 3 is out of order"],
      ["snapshot-format 1\n\nschema os owner os_owner\n", "line 2 is empty"],
      ["snapshot-format 1\nsnapshot-settings TimeZone=UTC\n", "line 2 is of no kind §4.3 names: snapshot-settings"],
      ["snapshot-format 1\nschema os  owner os_owner\n", "line 2 has a double space outside its last field"],
      ["snapshot-format 1\nrole-setting * in postgres app.settings.jwt_exp=604800\n", "line 2 says the value of a dotted setting"],
      ["snapshot-format 1\nschema os owner os_owner config -\n", "line 2 is not of its kind's shape: schema os owner os_owner config -"],
    ];
    for (const [text, offence] of planted) expect(offencesOf(text)).toContain(offence);
  });

  it("outside-rowsecurity's shape takes a relation whose quoted name holds a space, and still refuses a line that is not of the shape", () => {
    expect(offencesOf('snapshot-format 1\noutside-rowsecurity public."snap probe" rowsecurity t force f\n')).toEqual([]);
    const notOfTheShape = ['outside-rowsecurity public."snap probe" rowsecurity on force f', 'outside-rowsecurity public."snap probe" rowsecurity t', "outside-rowsecurity rowsecurity t force f"];
    for (const line of notOfTheShape) expect(offencesOf(`snapshot-format 1\n${line}\n`)).toEqual([`line 2 is not of its kind's shape: ${line}`]);
  });

  it.each([
    ["real", EXPECTED_REAL],
    ["fixture", EXPECTED_FIXTURE],
  ])("expected/%s.snapshot.txt: the first line, sorted by bytes, no \\r, no empty line, no double space outside a last field, a final newline, every line of §4.3's kinds and shapes", (_name, path) => {
    expect(offencesOf(readFileSync(path, "utf8"))).toEqual([]);
  });
});

describe("A.3 the texts carry the chains' ledger: each schema file's SHA-256, as the runner writes it (SPEC §7)", () => {
  const sha256 = (bytes: Buffer): string => createHash("sha256").update(bytes).digest("hex");
  const ledgerLines = (path: string): string[] => readFileSync(path, "utf8").split("\n").filter((line) => line.startsWith("ledger ") && !line.startsWith("ledger 0 "));
  const expectedLedger = (names: readonly string[]): string[] =>
    names.map((name, at) => `ledger ${at + 1} ${name} schema ${sha256(schemaFileOfTheFixture(name))} runner 1`);

  it("real: the files of db/schema, by position — in the text's order of bytes, where positions 10 through 19 precede 2 and positions 20 through 23 follow it", () => {
    const names = readChain(REAL_ROOT).files.map((file) => file.name);
    expect(names).toEqual([...REAL_SCHEMA_FILES]);
    expect(ledgerLines(EXPECTED_REAL)).toEqual(sortedByBytes(expectedLedger(names)));
  });

  it("real: the vocabulary files of db/reference, by name — the ones the fixture chain carries (piece 17)", () => {
    const passes = readPasses(REAL_ROOT);
    expect(passes.offences).toEqual([]);
    expect(passes.reference?.map((file) => file.name)).toEqual([...REAL_REFERENCE_FILES]);
  });

  it("fixture: the real twenty-three, then the fixture's own — in the text's order of bytes, where positions 10 through 19 precede 2 and positions 20 through 25 follow it", () => {
    expect(ledgerLines(EXPECTED_FIXTURE)).toEqual(sortedByBytes(expectedLedger([...REAL_SCHEMA_FILES, ...FIXTURE_SCHEMA_FILES])));
  });

  it("the fixture chain, assembled, reads with no offence: its schema files, its function files — its own three and the real chain's ten it carries (two doors and eight guards) — and its reference files — its own and the real chain's six it carries", () => {
    const root = fixtureRoot();
    const chain = readChain(root);
    expect(chain.offences).toEqual([]);
    expect(chain.files.map((file) => file.name)).toEqual([...REAL_SCHEMA_FILES, ...FIXTURE_SCHEMA_FILES]);
    const passes = readPasses(root);
    expect(passes.offences).toEqual([]);
    expect(passes.functions?.map((file) => file.name)).toEqual(["count_widgets.sql", "fn_action_previous.sql", "fn_actor.sql", "fn_book_signed.sql", "fn_delivery_outcome.sql", "fn_fixed.sql", "fn_is_ceo.sql", "fn_keep.sql", "fn_moved.sql", "fn_route_generation.sql", "fn_ruling_signed.sql", "next_ticket.sql", "widgets_touch.sql"]);
    // The real chain's ten are its own bytes, read from db/functions at run time — no copy stands in the repository.
    for (const name of REAL_FUNCTION_FILES) expect(readFileSync(join(root, "functions", name)).equals(readFileSync(join(REAL_ROOT, "functions", name))), name).toBe(true);
    expect(passes.reference?.map((file) => file.name)).toEqual(["action_handlers.json", "channel_kinds.json", "event_types.json", "kinds.json", "memory_kinds.json", "platforms.json", "relationship_kinds.json"]);
    // The real chain's six are its own bytes too, read from db/reference at run time.
    for (const name of REAL_REFERENCE_FILES) expect(readFileSync(join(root, "reference", name)).equals(readFileSync(join(REAL_ROOT, "reference", name))), name).toBe(true);
  });
});
