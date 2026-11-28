import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand, type Said } from "../../chain/fixtures/command.ts";
import { COMMAND_MS, EXPECTED_REAL, MALFORMED, NO_EXPECTED, USAGE, check } from "../fixtures/text-check.ts";
import { FIRST_LINE } from "../fixtures/text-form.ts";

// SPEC §5 and §6 A.2, at the command: `separation --check` refuses a file it cannot read, or that is not a
// separation text, before any connection — as `snapshot --check` refuses its own (piece 6a's SPEC §5); `separation`
// with any other words answers its own usage line; the other calls' usage lines are unchanged. Every file a case
// writes lies in `scratch`, a temporary directory outside the repository.

const SNAPSHOT_USAGE = "usage: cli.ts snapshot [--check <file>]";
const CHAIN_USAGE = "usage: cli.ts up [--root <dir>] [--wait <seconds>]";

const A_LINE = "becomes postgres os_owner";
const A_TEXT = `${FIRST_LINE}\n${A_LINE}\n`;

/** The file cases make unreadable: the module that runs them gives it back its mode before it removes `scratch`. */
export const UNREADABLE = "unreadable.separation.txt";

/** The command said this one line, a refusal or a usage line, and ended 2. */
function expectAnswered(said: Said, line: string): void {
  expect(said.lines, said.stderr).toEqual([line]);
  expect(said.code).toBe(2);
}

export function refusalCases(scratch: () => string): void {
  const written = (name: string, content: string): string => {
    const path = join(scratch(), name);
    writeFileSync(path, content);
    return path;
  };

  describe("A.2 separation --check refuses its file before any connection", { timeout: COMMAND_MS }, () => {
    // What gives "before any connection" its force: with no instance standing, a command that connected first
    // could not have answered a refusal of its own — it would have failed on the connection.
    it("no instance stands while these cases run", () => {
      expect(readInstances()).toEqual([]);
    });

    it("a file that is absent → SEPARATION_REFUSED no-expected, exit 2 — and it is still absent: the command never writes an expected text", async () => {
      const path = join(scratch(), "absent.separation.txt");
      expectAnswered(await check(path), NO_EXPECTED);
      expect(() => readFileSync(path)).toThrow(/ENOENT/);
    });

    it("a directory → SEPARATION_REFUSED no-expected, exit 2", async () => {
      mkdirSync(join(scratch(), "a-directory"));
      expectAnswered(await check(join(scratch(), "a-directory")), NO_EXPECTED);
    });

    it("a file that cannot be read → SEPARATION_REFUSED no-expected, exit 2", async () => {
      const path = written(UNREADABLE, A_TEXT);
      chmodSync(path, 0o000);
      expectAnswered(await check(path), NO_EXPECTED);
    });

    const malformed: [string, string][] = [
      ["a wrong first line", `snapshot-format 1\n${A_LINE}\n`],
      ["an unsorted file", `${FIRST_LINE}\n${A_LINE}\nbecomes postgres os_engine\n`],
      ["a line of no kind", `${FIRST_LINE}\n${A_LINE}\nschema os owner os_owner\n`],
      ["an unescaped file", `${FIRST_LINE}\nbecomes postgres "os_a\\b"\n`],
      ["no final newline", `${FIRST_LINE}\n${A_LINE}`],
    ];
    it.each(malformed)("%s → SEPARATION_REFUSED expected-malformed, exit 2", async (what, content) => {
      expectAnswered(await check(written(`malformed-${what.replaceAll(" ", "-")}.txt`, content)), MALFORMED);
    });

    // With no instance standing, a file the check accepts can only be answered by the reach for a connection, which
    // fails: what proves the file got past its judgement is that the answer is the refused connection's, never a
    // refusal of the file and never a verdict.
    it.each([
      ["a small text in the form", () => written("in-the-form.separation.txt", A_TEXT)],
      ["the committed real text", () => EXPECTED_REAL],
    ])("%s is accepted: no refusal of the file, no verdict — the refused connection", async (_what, file) => {
      const said = await check(file());
      expect(said.lines.filter((line) => line.startsWith("SEPARATION_")), said.stderr.slice(-1_500)).toEqual([]);
      expect(said.stderr).toMatch(/ECONNREFUSED/);
      expect(said.code).not.toBe(0);
    });

    it("separation with no instance standing: no text at all on stdout — a text is whole or there is none — and the refused connection", async () => {
      const said = await chainCommand(["separation"], COMMAND_MS);
      expect(said.lines, said.stderr.slice(-1_500)).toEqual([]);
      expect(said.stderr).toMatch(/ECONNREFUSED/);
      expect(said.code).not.toBe(0);
    });
  });

  describe("A.2 the usage lines", { timeout: COMMAND_MS }, () => {
    const notTheSeparationsWords: [string, string[]][] = [
      ["separation extra", ["separation", "extra"]],
      ["separation --check", ["separation", "--check"]],
      ["separation --check a b", ["separation", "--check", "a", "b"]],
      ["separation --check a --check b", ["separation", "--check", "a", "--check", "b"]],
      ["separation --check --check", ["separation", "--check", "--check"]],
      ["separation --before a", ["separation", "--before", "a"]],
      ["separation --fix", ["separation", "--fix"]],
    ];
    it.each(notTheSeparationsWords)("%s → its own usage line, exit 2", async (_said, words) => {
      expectAnswered(await chainCommand(words, COMMAND_MS), USAGE);
    });

    it("snapshot's usage line is unchanged", async () => {
      expectAnswered(await chainCommand(["snapshot", "extra"], COMMAND_MS), SNAPSHOT_USAGE);
    });

    const noCall: [string, string[]][] = [
      ["Separation", ["Separation"]],
      ["separations", ["separations"]],
      ["separate", ["separate"]],
    ];
    it.each(noCall)("%s, none of the command's calls → piece 3's usage line unchanged, exit 2", async (_said, words) => {
      expectAnswered(await chainCommand(words, COMMAND_MS), CHAIN_USAGE);
    });
  });
}
