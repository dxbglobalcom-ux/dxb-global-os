// SPEC §8.7 A.3: every step of §8.4 in turn made red, three ways — the right exit with a wrong last line, the right last
// line with a wrong exit, a program that did not end — each written out here for each step, with what must follow. What
// a red step says is written out too (§9.1 item 15): the model's own answers (fixtures/the-model.ts), never read back
// from what the run printed. A program whose text is kept says no line of it (§9.1 item 10): with the wrong exit it says
// `exit=1`.
//
// Where §8.4's "→" names a line, the wrong line is red at that step, said as the program said it. Where it is "exit 0"
// alone (01, 08, 10, 11, 26), a wrong last line is no red of that step — the step is judged by its exit — and what
// follows is written out: 01 and 26 green; 08's kept text no longer a rows' text, refused by `rows --kept` at 13 as the
// real command refuses it; 10's and 11's look no longer explained, red at 12 (§8.5). Step 09 starts two programs since
// §9.1 item 8, and step 11 two: each is made red. Step 15 starts no judged program: its three ways are its chain-at's
// (§9.1 item 4); git's questions are the-upgrade.test.ts's. Step 19's "wrong line" is a giving that changes nothing
// (§8.4: the rows are seen given by their effect).
import { STEPS, type Step } from "./the-steps.ts";
import { AUDITED, CLEAN_ROWS, OUTSIDE_SINCE_THE_AUDITOR, linesAfterTheFirst, withLine } from "./the-texts.ts";
import type { Made } from "./the-throwaway.ts";
import { answering, at, notEnding, printing, theModels, type Call, type Script } from "./the-world.ts";

export type Expected =
  /** Green; what judged a step pinned where it is not the model's green answer. */
  | { green: true; pinned?: Readonly<Record<string, string>> }
  /** Red at step `nn`, after its `k`-th judged program (0: none of them); `said` pinned when given. */
  | { red: string; k: number; said?: string };

export type Way = { how: string; made?: Made; script: Script; expected: Expected };

/** What each judged program of the model prints last on a green run — `<nn>.<k>` — written out (§9.1 item 15). */
const GREEN_LAST_LINE: Readonly<Record<string, string>> = {
  "02.1": "INSTANCE_UP sysid=7700000000000000001 db=127.0.0.1:54522 seconds=1.5",
  "04.1": "CHAIN_GREEN applied=7 standing=7 functions=2 reference=0",
  "05.1": "SNAPSHOT_EQUAL lines=656",
  "06.1": "OUTSIDE_EQUAL lines=24",
  "07.1": "SEPARATION_EQUAL lines=234",
  "09.2": "AUDITOR_SET role=dxb_bench_auditor sysid=7700000000000000001",
  "13.1": "ROWS_KEPT rows=4 sequences=0",
  "14.1": "INSTANCE_DOWN",
  "16.1": "INSTANCE_UP sysid=7700000000000000002 db=127.0.0.1:54522 seconds=1.5",
  "18.1": "CHAIN_GREEN applied=7 standing=7 functions=2 reference=0",
  "20.1": "CHAIN_GREEN applied=7 standing=7 functions=2 reference=0",
  "21.1": "SNAPSHOT_EQUAL lines=656",
  "22.1": "ROWS_KEPT rows=4 sequences=0",
  "23.1": "OUTSIDE_EQUAL lines=24",
  "24.1": "SEPARATION_EQUAL lines=234",
  "25.1": "INSTANCE_DOWN",
  "26.1": "Tests 900 passed (900)",
  "27.1": "LOCKS_GREEN pieces=12",
};

/** The judged programs whose text is kept, `<nn>.<k>`: with the wrong exit they say `exit=1`, no line of the text (§9.1 item 10). */
const KEEPS_ITS_TEXT: ReadonlySet<string> = new Set(["03.1", "08.1", "09.1", "10.1", "11.1", "11.2", "12.1", "17.1", "19.1", "19.2"]);

/** What a program of the model, green, says with exit 1 instead: its last line written out — or, when its text is kept, `exit=1`. */
const saidWithExitOne = (nn: string, k: number): string => {
  if (KEEPS_ITS_TEXT.has(`${nn}.${k}`)) return "exit=1";
  const line = GREEN_LAST_LINE[`${nn}.${k}`];
  if (line === undefined) throw new Error(`no written-out last line of step ${nn}'s program ${k}`);
  return line;
};

/** The judged program `k` of step `nn` answered as the model answers it, but with exit 1. */
const withExitOne = (nn: string, k: number): Script => at(nn, k, (call, model) => ({ ...theModels(call, model), code: 1 }));

/** A text with its last line changed: the right exit, a wrong last line. */
const lastLineChanged = (text: string): string => {
  const lines = text.split("\n");
  lines.splice(-2, 1, `${lines.at(-2) ?? ""} changed`);
  return lines.join("\n");
};

/** An inventory's text that is short and of the form: what an inventory program prints, with the wrong exit. */
const A_SHORT_INVENTORY = "inventory-format 1\nleft-out pg_statistic\n";

/** The psql giving answered "done", exit 0 — and nothing given. */
export const aGivingThatChangesNothing: Script = (call) => (call.kind === "docker" && call.words.includes("psql") ? answering([], 0) : undefined);

/** Step 15's chain-at answered so (§9.1 item 4). */
export const theChainAt =
  (answer: () => ReturnType<typeof answering> | ReturnType<typeof notEnding>): Script =>
  (call: Call) =>
    call.kind === "chain-at" ? answer() : undefined;

/** The three ways of each step (§8.7 A.3). */
export function waysOf(step: Step): Way[] {
  const { nn, name } = step;
  const red = (k: number, said?: string): Expected => ({ red: nn, k, said });
  const wrongLine = (line: string, k = 1): Way => ({ how: `the right exit with a wrong last line from its program ${k}: "${line}", exit 0 → BENCH_RED step=${name} said=${line}`, script: at(nn, k, () => answering([line], 0)), expected: red(k, line) });
  const wrongExit = (k = 1): Way => {
    const said = saidWithExitOne(nn, k);
    return { how: `the right last line with a wrong exit from its program ${k}: what it prints when green, exit 1 → BENCH_RED step=${name} said=${said}`, script: withExitOne(nn, k), expected: red(k, said) };
  };
  const notEnded = (k = 1): Way => ({ how: `its program ${k} did not end: stopped at its bound → BENCH_RED step=${name} said=did-not-end`, script: at(nn, k, notEnding), expected: red(k, "did-not-end") });
  const okThen = (how: string, script: Script, expected: Expected): Way => ({ how, script, expected });

  switch (nn) {
    case "01":
      return [
        okThen(
          "the right exit with a wrong last line: a typecheck error printed, exit 0 → 01 is judged by its exit alone: ok, said as it printed it, and the whole green",
          at(nn, 1, () => answering(["src/a.ts(1,1): error TS2304: Cannot find name 'a'."], 0)),
          { green: true, pinned: { "01": "src/a.ts(1,1): error TS2304: Cannot find name 'a'." } },
        ),
        { how: "the right last line (none) with a wrong exit: nothing printed, exit 2 → BENCH_RED step=typecheck said=exit=2", script: at(nn, 1, () => answering([], 2)), expected: red(1, "exit=2") },
        notEnded(),
      ];
    case "03":
    case "17":
      return [
        { how: `the right exit with a wrong last line: a text that is no inventory, exit 0 → BENCH_RED step=${name} said=no-inventory`, script: at(nn, 1, () => answering(["not an inventory"], 0)), expected: red(1, "no-inventory") },
        { how: `the right last line with a wrong exit: an inventory's text, exit 1 → BENCH_RED step=${name} said=exit=1 — no line of the text kept`, script: at(nn, 1, () => printing(A_SHORT_INVENTORY, 1)), expected: red(1, "exit=1") },
        notEnded(),
      ];
    case "08":
      return [
        okThen(
          "the right exit with a wrong last line: the rows text with its last line changed, exit 0 → 08 is judged by its exit alone: ok; its kept text is no rows' text, refused by rows --kept as the real command refuses it: BENCH_RED step=look-rows said=ROWS_REFUSED before-malformed",
          at(nn, 1, () => printing(lastLineChanged(CLEAN_ROWS))),
          { red: "13", k: 1, said: "ROWS_REFUSED before-malformed" },
        ),
        wrongExit(),
        notEnded(),
      ];
    case "09":
      return [
        { how: "its inventory (§9.1 item 8): a text that is no inventory, exit 0 → BENCH_RED step=auditor said=no-inventory; the auditor not started", script: at(nn, 1, () => answering(["not an inventory"], 0)), expected: red(1, "no-inventory") },
        { how: "its inventory: an inventory's text, exit 1 → BENCH_RED step=auditor said=exit=1 — no line of the text kept", script: at(nn, 1, () => printing(A_SHORT_INVENTORY, 1)), expected: red(1, "exit=1") },
        notEnded(1),
        wrongLine("AUDITOR_REFUSED no-chain", 2),
        wrongExit(2),
        notEnded(2),
      ];
    case "10":
      return [
        okThen(
          "the right exit with a wrong last line: the look with its last line changed, exit 0 → 10 is judged by its exit alone: ok; the looks are not explained: BENCH_RED step=look-separation said=unexplained=2",
          at(nn, 1, () => printing(lastLineChanged(AUDITED().snapshot))),
          { red: "12", k: 1, said: "unexplained=2" },
        ),
        wrongExit(),
        notEnded(),
      ];
    case "11":
      return [
        okThen(
          "its first program, the right exit with a wrong last line: the outside look with its last line changed, exit 0 → ok; the looks are not explained: BENCH_RED step=look-separation said=unexplained=2",
          at(nn, 1, () => printing(lastLineChanged(AUDITED().outside))),
          { red: "12", k: 1, said: "unexplained=2" },
        ),
        okThen(
          "its second program (§9.1 item 8), the right exit with a third line since the auditor's inventory, exit 0 → ok; the looks are not explained: BENCH_RED step=look-separation said=unexplained=1",
          at(nn, 2, () => printing(withLine(OUTSIDE_SINCE_THE_AUDITOR, "added row pg_authid role os_stranger"))),
          { red: "12", k: 1, said: "unexplained=1" },
        ),
        wrongExit(1),
        wrongExit(2),
        notEnded(1),
        notEnded(2),
      ];
    case "12":
      return [
        { how: "the right exit with a wrong last line: the separation's look with its last line changed, exit 0 → the looks not explained: BENCH_RED step=look-separation said=unexplained=2", script: at(nn, 1, () => printing(lastLineChanged(AUDITED().separation))), expected: red(1, "unexplained=2") },
        wrongExit(),
        notEnded(),
      ];
    case "14":
    case "25":
      return [wrongLine("INSTANCE_ABSENT"), wrongExit(), notEnded()];
    case "15":
      return [
        { how: "its chain-at, the right exit with a wrong last line: CHAIN_AT_REFUSED into-not-empty, exit 0 → BENCH_RED step=upgrade-from said=CHAIN_AT_REFUSED into-not-empty", script: theChainAt(() => answering(["CHAIN_AT_REFUSED into-not-empty"], 0)), expected: red(0, "CHAIN_AT_REFUSED into-not-empty") },
        { how: "its chain-at, the right last line with a wrong exit: CHAIN_AT files=3, exit 1 → BENCH_RED step=upgrade-from said=CHAIN_AT files=3", script: theChainAt(() => answering(["CHAIN_AT files=3"], 1)), expected: red(0, "CHAIN_AT files=3") },
        { how: "its chain-at did not end → BENCH_RED step=upgrade-from said=did-not-end", script: theChainAt(notEnding), expected: red(0, "did-not-end") },
      ];
    case "19":
      return [
        { how: "the right exit with a wrong effect: psql answering done, exit 0, and the rows not given → BENCH_RED step=upgrade-rows-given said=rows-not-seen-given", script: aGivingThatChangesNothing, expected: red(2, "rows-not-seen-given") },
        wrongExit(),
        notEnded(),
      ];
    case "26":
      return [
        okThen("the right exit with a wrong last line: a failing count printed, exit 0 → 26 is judged by its exit alone: ok, said as it printed it, and the whole green", at(nn, 1, () => answering(["Tests 1 failed (900)"], 0)), { green: true, pinned: { "26": "Tests 1 failed (900)" } }),
        wrongExit(),
        notEnded(),
      ];
    default: {
      // An up's wrong line is neither INSTANCE_STANDS nor LOCK_REFUSED: either answer says the up made nothing, and the
      // run then owns no instance (§9.1 item 2, piece 14's §6.4 item 1) — the-removal.test.ts's. It is the make's own
      // refusal, as the bench says a refusal its table does not name (bench/src/decisions.ts, answerOf).
      const AN_UP_REFUSED = "ExposureRefused: published beyond 127.0.0.1: supabase_db_DxB_Foundation 5432 -> every address:54522";
      const WRONG: Readonly<Record<string, string>> = {
        "02": AN_UP_REFUSED,
        "04": "CHAIN_REFUSED lock-held",
        "05": "SNAPSHOT_RED expected_only=1 database_only=1",
        "06": "OUTSIDE_RED expected_only=0 database_only=1",
        "07": "SEPARATION_RED expected_only=1 database_only=0",
        "13": "ROWS_RED lost=1 back=0",
        "16": AN_UP_REFUSED,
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

/**
 * A last line that begins as §8.4's word without its closing space: no verdict of the step (A.3, beyond its three
 * ways); and a last line that holds a word judged whole (§9.1 item 12) and more after it.
 */
export const nearMisses = (): { step: Step; k: number; line: string }[] => [
  ...STEPS.filter((step) => step.word !== undefined).map((step) => ({ step, k: 1, line: `${(step.word ?? "").trimEnd()}2 sysid=1` })),
  ...STEPS.flatMap((step) => (step.exact ?? []).map(([k, word]) => ({ step, k, line: `${word} and more` }))),
];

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
    { step: of("19"), way: { how: "its second rows exit 1 → BENCH_RED step=upgrade-rows-given said=exit=1 — no line of the text kept", script: withExitOne("19", 2), expected: { red: "19", k: 2, said: "exit=1" } } },
    { step: of("19"), way: { how: "its second rows not ending → BENCH_RED step=upgrade-rows-given said=did-not-end", script: at("19", 2, notEnding), expected: { red: "19", k: 2, said: "did-not-end" } } },
  ];
}

/** The lines of a text after its first — re-exported for the cases that edit the measured texts. */
export { linesAfterTheFirst };
