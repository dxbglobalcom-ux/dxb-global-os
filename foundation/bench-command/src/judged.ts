// What a program's answer says (piece 13's SPEC §8.4's "→", §8.6, §8.7, §8.9 item 7, §9.1 items 5, 10, 12, 13) — pure:
// whether a judged program answered as its row of the table asks, and what judged it, on one line — the words after
// `said=`. A program whose text is kept never says a line of it.
import { inLinesOf, isARowsText } from "@dxb-foundation/chain";
import type { Ran } from "./starter.ts";
import type { Program } from "./steps.ts";

/** A judgement: whether the step goes on, and what judged it. */
export type Judged = { ok: boolean; said: string };

/** What a program started for the run answered: what it ran to, or the starter's throw in its own words — `did-not-end`, `left-running`, `did-not-die`, `did-not-run …`. */
export type Answered = { ran: Ran } | { thrown: string };

/** A text on one line: every run of white space or control characters one space, none at its ends. */
export const oneLine = (text: string): string => text.replace(/[\s\u0000-\u001f\u007f]+/g, " ").trim();

/** The last line a program printed that holds anything, as it printed it: what §8.4's "→" is read on. */
export const lastLineOf = (printed: string): string | undefined => printed.split("\n").filter((line) => line.trim() !== "").at(-1);

/** What a judged program said (§8.7): its own last stdout line, or `exit=<n>` when it printed none. */
export const saidBy = (ran: Ran): string => oneLine(lastLineOf(ran.stdout) ?? "") || `exit=${ran.code}`;

/**
 * Whether a program's last line answers `word` (§8.4's "→", §9.1 item 12): a word that ends in a space begins the line
 * and is followed by more; any other is the whole line, as the program printed it.
 */
export function answersWith(ran: Ran, word: string): boolean {
  const line = lastLineOf(ran.stdout) ?? "";
  return word.endsWith(" ") ? line.startsWith(word) : line === word;
}

/** A line break of any kind: a throw's first line ends at the first. */
const LINE_BREAK = /\r\n|[\n\r\u2028\u2029]/;

/** The most a throw's first line is said in, counted in characters (§9.1 item 5). */
const THREW_AT_MOST = 200;

/** A thrown value as text — never a second throw. */
function textOf(thrown: unknown): string {
  try {
    return String(thrown);
  } catch {
    return "?";
  }
}

/** What a throw nobody expected is said as (§9.1 item 5): `threw` and its first line, on one line, at most 200 characters. */
export function threwSaid(thrown: unknown): string {
  const [first = ""] = textOf(thrown).split(LINE_BREAK);
  const line = [...oneLine(first)].slice(0, THREW_AT_MOST).join("");
  return line === "" ? "threw" : `threw ${line}`;
}

/** What a program that could not be judged says: the starter's own words — `did-not-end`, `did-not-run` and why (§8.9 item 2). */
export const saidOfAThrow = (thrown: unknown): string => oneLine(thrown instanceof Error ? thrown.message : textOf(thrown)) || "did-not-run";

/** What a program ran to, when that was exit 0; nothing otherwise. */
export const ranToZero = (answered: Answered): Ran | undefined => ("ran" in answered && answered.ran.code === 0 ? answered.ran : undefined);

/** What any started program said: its throw's words, or what it ran to said (§8.7). */
export const whatItSaid = (answered: Answered): string => ("thrown" in answered ? answered.thrown : saidBy(answered.ran));

/** How many lines a text holds: each one ended by a newline, and a last one without its newline as well. */
const linesIn = (text: string): number => (text === "" ? 0 : text.split("\n").length - (text.endsWith("\n") ? 1 : 0));

/** What a kept text is said as (§9.1 item 10): its name and its count of lines — never a line of it. */
const keptSaid = (name: string, text: string): string => `kept=${name} lines=${linesIn(text)}`;

/** §8.6: an inventory, and — for a fresh one — none of its lines marked `in`; the chain's reading of both. Its said is the count, or — any `in` lines being no matter (§9.1 item 8) — the text kept. */
function anInventory(text: string, reading: "fresh-inventory" | "inventory", keep: string | undefined): Judged {
  let marked: number;
  try {
    marked = inLinesOf(text);
  } catch {
    return { ok: false, said: "no-inventory" };
  }
  if (reading === "fresh-inventory") return { ok: marked === 0, said: `in-lines=${marked}` };
  return { ok: true, said: keep === undefined ? `in-lines=${marked}` : keptSaid(keep, text) };
}

/** A judged program's answer (§8.4): exit 0 and, where its row names one, its word; then what its text must be. */
export function judgedAnswer(program: Program, ran: Ran): Judged {
  const { keep } = program;
  // A text that is kept is not said: a program that keeps one and failed says its exit alone (§9.1 item 10).
  if (ran.code !== 0) return { ok: false, said: keep === undefined ? saidBy(ran) : `exit=${ran.code}` };
  if (program.says !== undefined && !answersWith(ran, program.says)) return { ok: false, said: saidBy(ran) };
  if (program.reading === "fresh-inventory" || program.reading === "inventory") return anInventory(ran.stdout, program.reading, keep);
  // The chain's own strict reader (§9.1 item 13): a rows' text as the chain spells one, and nothing else.
  if (program.reading === "rows-text" && !isARowsText(ran.stdout)) return { ok: false, said: "no-rows-text" };
  return { ok: true, said: keep === undefined ? saidBy(ran) : keptSaid(keep, ran.stdout) };
}
