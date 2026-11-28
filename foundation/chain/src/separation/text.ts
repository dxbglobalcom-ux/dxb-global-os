// The separation text as text (piece 7's SPEC §4, §5) — pure: its first line, and whether a text is its spelling. It
// is the snapshot's form (6a §4.2) under its own first line; the order, the escapes and the judgement of the form are
// the snapshot's own (`snapshot/text.ts`).
import { rawLinesOf } from "../outside/text.ts";
import { utf8Of } from "../snapshot/text.ts";

/** The separation text's first line (§4), alone of its kind. */
export const SEPARATION_FIRST_LINE = "separation-format 1";

// §4's table: a line is of a kind when it begins with the kind's word, a space, and something said after it.
const OF_A_KIND = /^(?:role|member|grant|owner|definer|default-acl|default-acl-none|power|depends|event-trigger|publishes|becomes) \S/;

/**
 * The separation text `bytes` hold, or nothing when they are not its spelling (§5): UTF-8, of the form under its first
 * line, and every other line of a kind §4 names.
 */
export function separationTextIn(bytes: Uint8Array): string | undefined {
  const text = utf8Of(bytes);
  if (text === undefined) return undefined;
  const raw = rawLinesOf(SEPARATION_FIRST_LINE, text);
  return raw !== undefined && raw.every((line) => OF_A_KIND.test(line)) ? text : undefined;
}
