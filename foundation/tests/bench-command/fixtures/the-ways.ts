// SPEC §8.7 A.3: every step of §8.4 in turn made red, three ways — the right exit with a wrong last line, the right last
// line with a wrong exit, a program that did not end — each written out here for each step, with what must follow.
//
// Where §8.4's "→" names a line, the wrong line is red at that step, said as the program said it. Where it is "exit 0"
// alone (01, 08, 10, 11, 26), a wrong last line is no red of that step — the step is judged by its exit — and what
// follows is written out: 01 and 26 green; 08's kept text no longer what `rows --kept` reads, red at 13; 10's and 11's
// look no longer explained, red at 12 (§8.5). Step 15 starts no judged program: its three ways are from.txt not a full
// id and a newline, git's merge-base answering "not an ancestor" (exit 1, nothing printed), and merge-base not ending.
// Step 19's "wrong line" is a giving that changes nothing (§8.4: the rows are seen given by their effect).
import type { Outcome } from "./the-run.ts";
import { STEPS, type Step } from "./the-steps.ts";
import { AUDITED, CLEAN_ROWS, lastLineOf, linesAfterTheFirst } from "./the-texts.ts";
import type { Made } from "./the-throwaway.ts";
import { answering, at, notEnding, printing, theModels, type Call, type Script } from "./the-world.ts";

/** What a red step's said must be: a text, or read from the run (the red program's own last stdout line). */
export type Said = string | ((outcome: Outcome) => string);

export type Expected =
  | { green: true }
  /** Red at step `nn`, after its `k`-th judged program (0: none of them); `said` pinned when given. */
  | { red: string; k: number; said?: Said };

export type Way = { how: string; made?: Made; script: Script; expected: Expected };

/** The red program's own last stdout line, as the run recorded it — §8.7's said for a judged program. */
export const itsLastLine =
  (nn: string, k: number) =>
  (outcome: Outcome): string => {
    const ran = outcome.made.calls.find((call) => call.judged && call.nn === nn && call.k === k)?.ran;
    return ran === undefined ? "" : lastLineOf(ran.stdout) || `exit=${ran.code}`;
  };

/** The judged program `k` of step `nn` answered as the model answers it, but with exit 1. */
const withExitOne = (nn: string, k: number): Script => at(nn, k, (call, model) => ({ ...theModels(call, model), code: 1 }));

/** A text with its last line changed: the right exit, a wrong last line. */
const lastLineChanged = (text: string): string => {
  const lines = text.split("\n");
  lines.splice(-2, 1, `${lines.at(-2) ?? ""} changed`);
  return lines.join("\n");
};

const mergeBase = (answer: () => ReturnType<typeof notEnding>): Script => (call: Call) => (call.kind === "git" && call.called.args.includes("merge-base") ? answer() : undefined);

/** The psql giving answered "done", exit 0 — and nothing given. */
export const aGivingThatChangesNothing: Script = (call) => (call.kind === "docker" && call.words.includes("psql") ? answering([], 0) : undefined);

/** The three ways of each step (§8.7 A.3). */
export function waysOf(step: Step): Way[] {
  const { nn, name } = step;
  const red = (k: number, said?: Said): Expected => ({ red: nn, k, said });
  const wrongLine = (line: string): Way => ({ how: `the right exit with a wrong last line: "${line}", exit 0 → BENCH_RED step=${name} said=${line}`, script: at(nn, 1, () => answering([line], 0)), expected: red(1, line) });
  const wrongExit = (k = 1): Way => ({ how: `the right last line with a wrong exit: what the program prints when green, exit 1 → BENCH_RED step=${name}, said its own last line`, script: withExitOne(nn, k), expected: red(k, itsLastLine(nn, k)) });
  const notEnded = (k = 1): Way => ({ how: `a program that did not end: stopped at its bound → BENCH_RED step=${name} said=did-not-end`, script: at(nn, k, notEnding), expected: red(k, "did-not-end") });
  const okThen = (how: string, script: Script, expected: Expected): Way => ({ how, script, expected });

  switch (nn) {
    case "01":
      return [
        okThen("the right exit with a wrong last line: a typecheck error printed, exit 0 → 01 is judged by its exit alone: ok, and the whole green", at(nn, 1, () => answering(["src/a.ts(1,1): error TS2304: Cannot find name 'a'."], 0)), { green: true }),
        { how: "the right last line (none) with a wrong exit: nothing printed, exit 2 → BENCH_RED step=typecheck said=exit=2", script: at(nn, 1, () => answering([], 2)), expected: red(1, "exit=2") },
        notEnded(),
      ];
    case "03":
    case "17":
      return [
        { how: `the right exit with a wrong last line: a text that is no inventory, exit 0 → BENCH_RED step=${name} said=no-inventory`, script: at(nn, 1, () => answering(["not an inventory"], 0)), expected: red(1, "no-inventory") },
        wrongExit(),
        notEnded(),
      ];
    case "08":
      return [
        okThen(
          "the right exit with a wrong last line: the rows text with its last line changed, exit 0 → 08 is judged by its exit alone: ok; its kept text is not what rows --kept reads: BENCH_RED step=look-rows said=ROWS_RED lost=1 back=1",
          at(nn, 1, () => printing(lastLineChanged(CLEAN_ROWS))),
          { red: "13", k: 1, said: "ROWS_RED lost=1 back=1" },
        ),
        wrongExit(),
        notEnded(),
      ];
    case "10":
    case "11":
      return [
        okThen(
          `the right exit with a wrong last line: the look with its last line changed, exit 0 → ${nn} is judged by its exit alone: ok; the three looks are not explained: BENCH_RED step=look-separation`,
          at(nn, 1, () => printing(lastLineChanged(nn === "10" ? AUDITED().snapshot : AUDITED().outside))),
          { red: "12", k: 1 },
        ),
        // The snapshot's last line holds three spaces in a row: what is said of it is not pinned, only the red.
        nn === "10" ? { ...wrongExit(), expected: red(1) } : wrongExit(),
        notEnded(),
      ];
    case "12":
      return [
        { how: "the right exit with a wrong last line: the separation's look with its last line changed, exit 0 → the looks not explained: BENCH_RED step=look-separation", script: at(nn, 1, () => printing(lastLineChanged(AUDITED().separation))), expected: red(1) },
        wrongExit(),
        notEnded(),
      ];
    case "14":
    case "25":
      return [wrongLine("INSTANCE_ABSENT"), wrongExit(), notEnded()];
    case "15":
      return [
        { how: "from.txt not a full id and a newline (its first 12 digits) → BENCH_RED step=upgrade-from said=from-malformed", made: { fromTxt: ({ from }) => `${from.slice(0, 12)}\n` }, script: () => undefined, expected: red(0, "from-malformed") },
        { how: "git's merge-base answering not an ancestor: nothing printed, exit 1 → BENCH_RED step=upgrade-from said=from-not-an-ancestor", script: mergeBase(() => answering([], 1)), expected: red(0, "from-not-an-ancestor") },
        { how: "git's merge-base not ending → BENCH_RED step=upgrade-from said=did-not-end", script: mergeBase(notEnding), expected: red(0, "did-not-end") },
      ];
    case "19":
      return [
        { how: "the right exit with a wrong effect: psql answering done, exit 0, and the rows not given → BENCH_RED step=upgrade-rows-given said=rows-not-seen-given", script: aGivingThatChangesNothing, expected: red(2, "rows-not-seen-given") },
        wrongExit(),
        notEnded(),
      ];
    case "26":
      return [okThen("the right exit with a wrong last line: a failing count printed, exit 0 → 26 is judged by its exit alone: ok, and the whole green", at(nn, 1, () => answering(["Tests 1 failed (900)"], 0)), { green: true }), wrongExit(), notEnded()];
    default: {
      const WRONG: Readonly<Record<string, string>> = {
        "02": "INSTANCE_STANDS",
        "04": "CHAIN_REFUSED lock-held",
        "05": "SNAPSHOT_RED expected_only=1 database_only=1",
        "06": "OUTSIDE_RED expected_only=0 database_only=1",
        "07": "SEPARATION_RED expected_only=1 database_only=0",
        "09": "AUDITOR_REFUSED no-chain",
        "13": "ROWS_RED lost=1 back=0",
        "16": "INSTANCE_STANDS",
        "18": "CHAIN_REFUSED lock-held",
        "20": "CHAIN_REFUSED lock-held",
        "21": "SNAPSHOT_RED expected_only=1 database_only=1",
        "22": "ROWS_RED lost=1 back=0",
        "23": "OUTSIDE_RED expected_only=0 database_only=1",
        "24": "SEPARATION_RED expected_only=1 database_only=0",
        "27": "LOCKS_RED pieces=11 red=0 owed=1",
      };
      return [wrongLine(WRONG[nn] ?? "NOT_THE_VERDICT"), wrongExit(), notEnded()];
    }
  }
}

/** A last line that begins as §8.4's word without its closing space: no verdict of the step (A.3, beyond its three ways). */
export const nearMisses = (): { step: Step; line: string }[] =>
  STEPS.filter((step) => step.word !== undefined).map((step) => ({ step, line: `${(step.word ?? "").trimEnd()}2 sysid=1` }));

/** The second judged program of 14, 19 and 25 made red as the first is. */
export function secondPrograms(): { step: Step; way: Way }[] {
  const of = (nn: string): Step => STEPS.find((step) => step.nn === nn) as Step;
  const status = (nn: string): Way[] => [
    { how: `its status answering the instance still standing, exit 0 → BENCH_RED step=${of(nn).name} said=INSTANCE_STANDING sysid=7700000000000000001`, script: at(nn, 2, () => answering(["INSTANCE_STANDING sysid=7700000000000000001"], 0)), expected: { red: nn, k: 2, said: "INSTANCE_STANDING sysid=7700000000000000001" } },
    { how: `its status not ending → BENCH_RED step=${of(nn).name} said=did-not-end`, script: at(nn, 2, notEnding), expected: { red: nn, k: 2, said: "did-not-end" } },
  ];
  return [
    ...status("14").map((way) => ({ step: of("14"), way })),
    ...status("25").map((way) => ({ step: of("25"), way })),
    { step: of("19"), way: { how: "its second rows exit 1 → BENCH_RED step=upgrade-rows-given, said its own last line", script: withExitOne("19", 2), expected: { red: "19", k: 2, said: itsLastLine("19", 2) } } },
    { step: of("19"), way: { how: "its second rows not ending → BENCH_RED step=upgrade-rows-given said=did-not-end", script: at("19", 2, notEnding), expected: { red: "19", k: 2, said: "did-not-end" } } },
  ];
}

/** The lines of a text after its first — re-exported for the cases that edit the measured texts. */
export { linesAfterTheFirst };
