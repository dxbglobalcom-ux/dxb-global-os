// `cli.ts separation [--check <file>]` (piece 7's SPEC §5): what it answers for its words, in the manner of
// `snapshot`'s (6a's SPEC §5). It lives apart from cli.ts: loading that file runs the command.
import { TargetRefused, connectionString } from "@dxb-foundation/bench";
import { bytesOfAFileAt, callOf, printedLines } from "../snapshot/command.ts";
import type { Printed } from "../snapshot/command.ts";
import { differenceOf, redLines } from "../snapshot/text.ts";
import { separationOf } from "./read.ts";
import { separationTextIn } from "./text.ts";

const USAGE = printedLines(["usage: cli.ts separation [--check <file>]"], 2);
const NO_EXPECTED = printedLines(["SEPARATION_REFUSED no-expected"], 2);
const MALFORMED = printedLines(["SEPARATION_REFUSED expected-malformed"], 2);

/** What the check says of a committed text against the text read (§5's table): equal, or the difference, never cut short. */
function compared(expected: string, actual: string): Printed {
  if (expected === actual) return printedLines([`SEPARATION_EQUAL lines=${actual.split("\n").length - 1}`], 0);
  return printedLines(redLines(differenceOf(expected, actual), "SEPARATION_RED"), 1);
}

/**
 * Pure. What `separation --check` prints and exits with for the bytes of its file and the text read (§5's table):
 * `expected-malformed` for bytes that are not a separation text's spelling, judged before they are compared.
 */
export function separationCheckOf(expected: Uint8Array, actual: string): Printed {
  const text = separationTextIn(expected);
  return text === undefined ? MALFORMED : compared(text, actual);
}

/**
 * The answer to `separation …` (§5's table). The file is judged before any connection: `no-expected` when it is
 * absent, no regular file or cannot be read. The bench's guard's refusal is a row of the table; any other failure is
 * no answer of the command's and is thrown on.
 */
export async function separationAnswer(words: readonly string[]): Promise<Printed> {
  const call = callOf(words);
  if (call === undefined) return USAGE;
  let expected: string | undefined;
  if (call.check !== undefined) {
    const bytes = bytesOfAFileAt(call.check);
    if (bytes === undefined) return NO_EXPECTED;
    expected = separationTextIn(bytes);
    if (expected === undefined) return MALFORMED;
  }
  let text: string;
  try {
    text = await separationOf({ connectionString: connectionString() });
  } catch (failure) {
    if (failure instanceof TargetRefused) return printedLines([`SEPARATION_REFUSED target-${failure.reason}`], 2);
    throw failure;
  }
  return expected === undefined ? { stdout: text, exit: 0 } : compared(expected, text);
}
