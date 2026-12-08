// What a program's answer says (piece 13's SPEC §8.4's "→", §8.6, §8.7, §8.9 item 7) — pure: whether a judged program
// answered as its row of the table asks, and what judged it, on one line — the words after `said=`.
import { inLinesOf, keptOf } from "@dxb-foundation/chain";
import type { Ran } from "./starter.ts";
import type { Program } from "./steps.ts";

/** A judgement: whether the step goes on, and what judged it. */
export type Judged = { ok: boolean; said: string };

/** What a program started for the run answered: what it ran to, or the starter's throw in its own words — `did-not-end`, `did-not-run …`. */
export type Answered = { ran: Ran } | { thrown: string };

/** A text on one line: every run of white space or control characters one space, none at its ends. */
export const oneLine = (text: string): string => text.replace(/[\s\u0000-\u001f\u007f]+/g, " ").trim();

/** The last line a program printed that holds anything, as it printed it: what §8.4's "→" is read on. */
const lastLineOf = (printed: string): string | undefined => printed.split("\n").filter((line) => line.trim() !== "").at(-1);

/** What a judged program said (§8.7): its own last stdout line, or `exit=<n>` when it printed none. */
export const saidBy = (ran: Ran): string => oneLine(lastLineOf(ran.stdout) ?? "") || `exit=${ran.code}`;

/**
 * Whether a program's last line begins as `word` (§8.4's "→"): a word that ends in a space is followed by more; any
 * other is the whole line or is followed by white space — `INSTANCE_DOWN` is no beginning of a longer word.
 */
export function beginsWith(ran: Ran, word: string): boolean {
  const line = lastLineOf(ran.stdout) ?? "";
  return line.startsWith(word) && (word.endsWith(" ") || line.length === word.length || /\s/.test(line.charAt(word.length)));
}

/** What a program that could not be judged says: the starter's own words — `did-not-end`, or `did-not-run` and why (§8.9 item 2). */
export const saidOfAThrow = (thrown: unknown): string => oneLine(thrown instanceof Error ? thrown.message : String(thrown)) || "did-not-run";

/** What a program ran to, when that was exit 0; nothing otherwise. */
export const ranToZero = (answered: Answered): Ran | undefined => ("ran" in answered && answered.ran.code === 0 ? answered.ran : undefined);

/** What any started program said: its throw's words, or what it ran to said (§8.7). */
export const whatItSaid = (answered: Answered): string => ("thrown" in answered ? answered.thrown : saidBy(answered.ran));

/** §8.6: an inventory, and none of its lines marked `in` — the chain's reading of both. */
function aFreshInventory(text: string): Judged {
  let marked: number;
  try {
    marked = inLinesOf(text);
  } catch {
    return { ok: false, said: "no-inventory" };
  }
  return { ok: marked === 0, said: `in-lines=${marked}` };
}

/** §8.9 item 7: a rows' text. The chain's own reading of one is `keptOf`, which throws on any other text. */
function aRowsText(text: string, said: string): Judged {
  try {
    keptOf(text, text);
  } catch {
    return { ok: false, said: "no-rows-text" };
  }
  return { ok: true, said };
}

/** A judged program's answer (§8.4): exit 0 and, where its row names one, a last line that begins so; then what its text must be. */
export function judgedAnswer(program: Program, ran: Ran): Judged {
  const said = saidBy(ran);
  if (ran.code !== 0 || (program.says !== undefined && !beginsWith(ran, program.says))) return { ok: false, said };
  if (program.reading === "fresh-inventory") return aFreshInventory(ran.stdout);
  if (program.reading === "rows-text") return aRowsText(ran.stdout, said);
  return { ok: true, said };
}
