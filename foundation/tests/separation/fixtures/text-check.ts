// The separation's check as it is asked (SPEC §5): by the command — `node foundation/chain/src/cli.ts separation
// [--check <file>]`, a child started from the repository root with PATH and nothing else — and by the pure function
// under it. The differences a case expects are written in the case, by hand; here they are only put in the order
// SPEC §5 prints. The snapshot's own reader of a red answer is bound to the snapshot's words, so the separation's
// stands here.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { separationCheckOf } from "@dxb-foundation/chain";
import { chainCommand, type Said } from "../../chain/fixtures/command.ts";
import { COMMAND_MS, byBytes, shown, sortedByBytes, type Difference } from "../../snapshot/fixtures/the-check.ts";

export { COMMAND_MS };

/** The committed real text, written by hand from the evidence (SPEC §6), found from this file's place. */
export const EXPECTED_REAL = fileURLToPath(new URL("../expected/real.separation.txt", import.meta.url));

export const realText = (): string => readFileSync(EXPECTED_REAL, "utf8");

/** How many lines a text holds, the first among them: what SEPARATION_EQUAL says. */
const lineCountOf = (text: string): number => text.split("\n").length - 1;

// SPEC §5's words, each spelled once.
export const USAGE = "usage: cli.ts separation [--check <file>]";
export const NO_EXPECTED = "SEPARATION_REFUSED no-expected";
export const MALFORMED = "SEPARATION_REFUSED expected-malformed";
export const equalVerdict = (lines: number): string => `SEPARATION_EQUAL lines=${lines}`;
export const redVerdict = (expectedOnly: number, actualOnly: number): string => `SEPARATION_RED expected_only=${expectedOnly} database_only=${actualOnly}`;
const RED = /^SEPARATION_RED expected_only=(\d+) database_only=(\d+)$/;

/** An answer of the check: the lines it printed, and how it ended. */
type Checked = { lines: string[]; code: number };

/**
 * A red answer read back into its two lists, after its form is seen to be SPEC §5's: every line but the last is
 * `- <line>` or `+ <line>`, ordered by the line's bytes with `-` before `+` for one line; the last is the verdict,
 * whose counts are the lists' lengths; exit 1.
 */
export function differencePrinted({ lines, code }: Checked, whole = lines.join("\n")): Difference {
  const verdict = RED.exec(lines.at(-1) ?? "");
  expect(verdict, whole).not.toBeNull();
  expect(code).toBe(1);
  const body = lines.slice(0, -1);
  for (const line of body) expect(line.startsWith("- ") || line.startsWith("+ "), whole).toBe(true);
  const ordered = [...body].sort((one, other) => byBytes(one.slice(2), other.slice(2)) || (one[0] === other[0] ? 0 : one[0] === "-" ? -1 : 1));
  expect(body, "the difference is printed in SPEC §5's order").toEqual(ordered);
  const expectedOnly = body.filter((line) => line.startsWith("- ")).map((line) => line.slice(2));
  const actualOnly = body.filter((line) => line.startsWith("+ ")).map((line) => line.slice(2));
  expect([expectedOnly.length, actualOnly.length]).toEqual([Number(verdict?.[1]), Number(verdict?.[2])]);
  return { expectedOnly, actualOnly };
}

/**
 * The pure check, asked of an expected file's content and a text read: what the command would print, line by line,
 * and its exit code. What it prints is seen to end each line with one `\n`, as the command's stdout does.
 */
export function checked(expected: string | Uint8Array, actual: string): Checked {
  const { stdout, exit } = separationCheckOf(typeof expected === "string" ? Buffer.from(expected, "utf8") : expected, actual);
  expect(stdout.endsWith("\n"), JSON.stringify(stdout)).toBe(true);
  return { lines: stdout.slice(0, -1).split("\n"), code: exit };
}

/** `separation --check <file>`: its exit code, the non-empty lines of its stdout, its stderr. */
export const check = (file: string): Promise<Said> => chainCommand(["separation", "--check", file], COMMAND_MS);

/** The check said SEPARATION_EQUAL lines=<n> for the real text, exit 0, and nothing else on stdout. */
export async function expectEqual(): Promise<void> {
  const said = await check(EXPECTED_REAL);
  expect(said.lines, shown(said)).toEqual([equalVerdict(lineCountOf(realText()))]);
  expect(said.code).toBe(0);
}

/** The check is red against the real text by exactly these lines, each list written by the case. */
export async function expectRedBy(expected: { expectedOnly?: readonly string[]; actualOnly?: readonly string[] }): Promise<void> {
  const said = await check(EXPECTED_REAL);
  expect(differencePrinted(said, shown(said)), shown(said)).toEqual({
    expectedOnly: sortedByBytes(expected.expectedOnly ?? []),
    actualOnly: sortedByBytes(expected.actualOnly ?? []),
  });
}
