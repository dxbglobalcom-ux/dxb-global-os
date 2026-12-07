// A run of the command in a made World (SPEC §8.7 A), and what the cases ask of it. `runTheCommand` asks, of every
// path of every case, what §8.2 and §8.3 say of every path: the verdict is the last line said and is said once, with
// its exit code beside it (A.10); the first line is BENCH_ON; no line holds a newline or a control character; `--only
// proof` never says BENCH_GREEN; a witness started is stopped; the run's lines.txt holds the lines said; no two judged
// programs run at once; git is given `--no-replace-objects` and the chain's own git variables, and no other program a
// variable; pnpm is asked its version and nothing else. The rest is asked by the cases, through the helpers below.
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { expect } from "vitest";
import { theBenchCommand, type Ended, type WitnessSummary } from "./the-package.ts";
import { SUMMARY } from "./the-model.ts";
import { BOUND, bench, judgedCalls, stepsOf, theStep, type At, type Program } from "./the-steps.ts";
import { lastLineOf } from "./the-texts.ts";
import type { Call, MadeWorld } from "./the-world.ts";

export type Outcome = { ended: Ended; made: MadeWorld; said: string[]; at: At; began: number; finished: number };

/** The variables the chain's own git is given (foundation/chain/src/revision.ts), and git alone (§8.3). */
export const GIT_ENV: Readonly<Record<string, string>> = { GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", GIT_OPTIONAL_LOCKS: "0", GIT_NO_LAZY_FETCH: "1", LC_ALL: "C" };

/** The git this machine runs, as `git --version` says it: `git version 2.53.0` → `2.53.0`. */
export const GIT_VERSION = execFileSync("git", ["--version"], { encoding: "utf8", env: { PATH: process.env.PATH ?? "" } }).trim().split(" ")[2] ?? "";

const VERDICT = /^(BENCH_GREEN|BENCH_PROOF_GREEN|BENCH_RED|BENCH_REFUSED|BENCH_STOPPED) /;
export const STEP_LINE = /^BENCH_STEP (\d\d) (\S+) (ok|red) seconds=(\d+\.\d) said=(.+)$/;
/** BENCH_WITNESS as it must read for a witness whose `stop` answered `summary` (§8.2). */
export const witnessLineOf = (summary: WitnessSummary): string =>
  `BENCH_WITNESS answered=${summary.answered} slowest_ms=${summary.slowestMs} timeouts=${summary.timeouts} lag_max_ms=${summary.lagMaxMs}`;
/** BENCH_WITNESS for the made witness's own summary. */
export const WITNESS_LINE = witnessLineOf(SUMMARY);

/** §8.2's table: the exit code beside each verdict. */
export function exitOf(line: string): number | undefined {
  if (/^BENCH_(PROOF_)?GREEN /.test(line)) return 0;
  if (line.startsWith("BENCH_RED ")) return 1;
  if (line.startsWith("BENCH_REFUSED ")) return 2;
  if (line.startsWith("BENCH_STOPPED signal=SIGINT ")) return 130;
  if (line.startsWith("BENCH_STOPPED signal=SIGTERM ")) return 143;
  return undefined;
}

const named = (call: Call): string => `${call.called.file} ${call.called.args.join(" ")}`;

/** The run's directory, as BENCH_RUN said it — none when it was not said. */
export const runOf = (said: readonly string[]): string | undefined => said.find((line) => line.startsWith("BENCH_RUN dir="))?.slice("BENCH_RUN dir=".length);

/** `theBenchCommand(world)` — or `(world, "proof")` — in the case's own process, and what every path holds. */
export async function runTheCommand(made: MadeWorld): Promise<Outcome> {
  const command = theBenchCommand();
  const began = Date.now();
  const ended = made.mode === "proof" ? await command(made.world, "proof") : await command(made.world);
  const outcome = { ended, made, said: [...made.said], at: made.at(), began, finished: Date.now() };
  expectWhatEveryPathHolds(outcome);
  return outcome;
}

export function expectWhatEveryPathHolds({ ended, made, said }: Outcome): void {
  expect(said.at(-1), "A.10: the last line said is the verdict the command answers").toBe(ended.line);
  expect(said.filter((line) => VERDICT.test(line)), "one verdict, said once").toEqual([ended.line]);
  expect(ended.exit, `the exit code beside ${ended.line} (§8.2)`).toBe(exitOf(ended.line));
  expect(said[0], "the first line said").toMatch(/^BENCH_ON /);
  expect(said.filter((line) => /[\u0000-\u001f\u007f]/.test(line)), "lines that hold a newline or a control character").toEqual([]);
  if (made.mode === "proof") expect(said.filter((line) => line.startsWith("BENCH_GREEN")), "--only proof never says BENCH_GREEN (§8.2)").toEqual([]);
  const witnesses = made.events.filter((event) => event.kind === "witness-start").length;
  expect(made.events.filter((event) => event.kind === "witness-stop").length, "every witness started is stopped").toBe(witnesses);
  expect(witnesses, "one witness at most").toBeLessThanOrEqual(1);
  const run = runOf(said);
  if (run !== undefined) expect(readFileSync(join(run, "lines.txt"), "utf8"), "lines.txt holds the command's own lines").toBe(said.map((line) => `${line}\n`).join(""));
  expect(made.overlapped, "judged programs started while another ran").toEqual([]);
  for (const call of made.calls) {
    if (call.kind === "git") {
      expect(call.called.args, `git given --no-replace-objects: ${named(call)}`).toContain("--no-replace-objects");
      expect(call.called.env, `git given the chain's own git variables, and no other: ${named(call)}`).toEqual(GIT_ENV);
      expect(call.called.timeoutMs, `git bounded at 60 s: ${named(call)}`).toBe(BOUND.git);
    } else {
      expect(Object.keys(call.called.env ?? {}), `a program but git given a variable: ${named(call)}`).toEqual([]);
    }
    if (call.kind === "pnpm") expect(call.called.args, "pnpm is asked its version alone — nothing is started through pnpm").toEqual(["--version"]);
  }
  const others = made.calls.filter((call) => call.kind === "other" || (call.kind === "node" && !(call.words.length === 1 && (call.words[0] === "--version" || call.words[0] === "-v"))));
  expect(others.map(named), "programs started that no step and no line of §8.2 names").toEqual([]);
}

// ——— The judged programs ———

export const judgedOf = (outcome: Outcome): Program[] =>
  outcome.made.calls.filter((call) => call.judged).map((call) => ({ file: call.called.file, args: [...call.called.args], timeoutMs: call.called.timeoutMs }));

/** No judged program was given an input or a variable. */
export function expectNothingGivenToTheJudged(outcome: Outcome): void {
  const given = outcome.made.calls.filter((call) => call.judged && (call.called.input !== undefined || Object.keys(call.called.env ?? {}).length > 0));
  expect(given.map(named), "judged programs given an input or a variable").toEqual([]);
}

// ——— The lines ———

/** BENCH_ON, BENCH_REV and BENCH_RUN, in this order, first (§8.2); the run's directory (§8.3) made under `runs`, mode 700. */
export function expectTheOpening(outcome: Outcome, rev: string, tree: "clean" | "differs", pnpm = "11.10.0"): string {
  const [on, revision, runLine] = outcome.said;
  const dotted = (version: string): string => version.replaceAll(".", "\\.");
  expect(on).toMatch(new RegExp(`^BENCH_ON git=${dotted(GIT_VERSION)} node=v?${dotted(process.versions.node)} pnpm=${dotted(pnpm)}$`));
  expect(revision).toBe(`BENCH_REV rev=${rev} tree=${tree}`);
  expect(runLine).toMatch(/^BENCH_RUN dir=/);
  const run = runOf(outcome.said) ?? "";
  expect(dirname(run), "the run's directory is made under runs").toBe(outcome.made.world.runs);
  const name = /^(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d)-([0-9a-f]{12})$/.exec(basename(run));
  expect(name, `<UTC yyyymmdd-hhmmss>-<the first 12 of rev>: ${basename(run)}`).not.toBeNull();
  const [, year, month, day, hour, minute, second, short] = (name ?? []).map(String);
  expect(short).toBe(rev.slice(0, 12));
  const at = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
  expect(at, "the run's time, in UTC, within the run").toBeGreaterThanOrEqual(Math.floor(outcome.began / 1_000) * 1_000 - 1_000);
  expect(at).toBeLessThanOrEqual(outcome.finished + 1_000);
  expect((statSync(run).mode & 0o777).toString(8), "the run's directory, mode 700, standing after the run").toBe("700");
  return run;
}

export type StepSaid = [nn: string, state: "ok" | "red", said?: string];

/** After the opening: one BENCH_STEP line for each of `steps`, in order — its said pinned where given — then BENCH_WITNESS, BENCH_INSTANCE and the verdict. */
export function expectTheLines(outcome: Outcome, steps: readonly StepSaid[], instance: string, verdict: string | RegExp): void {
  const { said } = outcome;
  expect(said.length, `three opening lines, ${steps.length} step lines, three closing lines:\n${said.join("\n")}`).toBe(3 + steps.length + 3);
  steps.forEach(([nn, state, words], at) => {
    const line = said[3 + at] ?? "";
    const parts = STEP_LINE.exec(line);
    expect(parts, `the line of step ${nn}: ${line}`).not.toBeNull();
    expect([parts?.[1], parts?.[2], parts?.[3]]).toEqual([nn, theStep(nn).name, state]);
    if (words !== undefined) expect(parts?.[5], `what judged step ${nn}`).toBe(words);
  });
  expect(said.at(-3)).toBe(witnessLineOf(outcome.made.witnessSays));
  expect(said.at(-2)).toBe(instance);
  if (typeof verdict === "string") expect(said.at(-1)).toBe(verdict);
  else expect(said.at(-1)).toMatch(verdict);
}

/** The removal (§8.4): the last two judged programs, `down` then `status`; answers BENCH_INSTANCE's line as it must read. */
export function expectTheRemoval(outcome: Outcome): string {
  const removal = outcome.made.calls.filter((call) => call.judged && call.phase === "removal");
  expect(removal.map((call) => call.words.join(" ")), "the removal's programs").toEqual(["down", "status"]);
  expect(removal.map((call) => ({ file: call.called.file, args: call.called.args, timeoutMs: call.called.timeoutMs }))).toEqual([bench(outcome.at, "down"), bench(outcome.at, "status")]);
  const down = lastLineOf(removal[0]?.ran?.stdout ?? "");
  expect(["INSTANCE_DOWN", "INSTANCE_ABSENT"]).toContain(down);
  expect(lastLineOf(removal[1]?.ran?.stdout ?? "")).toBe("INSTANCE_ABSENT");
  return `BENCH_INSTANCE removed=${down} status=INSTANCE_ABSENT`;
}

/** The witness (§8.3): one, given <run>/witness.log, started before the first step's first program, stopped after the removal's last and before its line. */
export function expectTheWitnessAround(outcome: Outcome): void {
  const { events, calls } = outcome.made;
  const starts = events.filter((event) => event.kind === "witness-start");
  const stops = events.filter((event) => event.kind === "witness-stop");
  expect([starts.length, stops.length], "one witness started and stopped").toEqual([1, 1]);
  const [start] = starts;
  const [stop] = stops;
  if (start?.kind !== "witness-start" || stop === undefined) return;
  expect(start.logFile).toBe(join(outcome.at.run, "witness.log"));
  const firstOfTheSteps = calls.find((call) => call.judged && call.phase !== "start");
  expect(start.seq, "the witness started before the first step's first program").toBeLessThan(firstOfTheSteps?.started ?? 0);
  const lastOfTheRemoval = Math.max(...calls.filter((call) => call.phase === "removal").map((call) => call.ended ?? Number.POSITIVE_INFINITY));
  expect(stop.seq, "the witness stopped after the removal's last program ended").toBeGreaterThan(lastOfTheRemoval);
  const line = events.find((event) => event.kind === "said" && event.line.startsWith("BENCH_WITNESS "));
  expect(stop.seq, "the witness stopped before its line was said").toBeLessThan(line?.seq ?? 0);
}

// ——— What the run's directory keeps ———

/** Each text the proof keeps, under §8.4's name, holding the bytes its program printed — and the file a later step is given, the same bytes when that step started. */
export function expectTheKeptTexts(outcome: Outcome): void {
  const { calls, mode } = outcome.made;
  for (const step of stepsOf(mode)) {
    for (const [k, name] of step.keeps ?? []) {
      const call = calls.find((one) => one.judged && one.nn === step.nn && one.k === k);
      if (call?.ran === undefined) continue;
      expect(readFileSync(join(outcome.at.run, name), "utf8"), `${name}: what step ${step.nn}'s program ${k} printed`).toBe(call.ran.stdout);
      const usedBy = calls.filter((one) => one.judged && one.called.args.includes(join(outcome.at.run, name)));
      for (const later of usedBy) expect(later.fileBytes?.toString("utf8"), `${name} as ${named(later)} was given it`).toBe(call.ran.stdout);
    }
  }
}

/**
 * Each started program's stdout and stderr (§8.3), under its step's number and name: `<nn>-<name>.<k>.stdout` and
 * `.stderr`, `<k>` its place among every program the step started, auxiliary ones counted, from 1; the removal's as
 * `removal.<k>.stdout` and `.stderr` (this test hand's naming: §8.3 says "under its step's number and name").
 */
export function expectTheProgramsOutputs(outcome: Outcome): void {
  const { calls, mode } = outcome.made;
  const kept = (base: string, call: Call): void => {
    if (call.ran === undefined) return;
    expect(readFileSync(join(outcome.at.run, `${base}.stdout`), "utf8"), `${base}.stdout: ${named(call)}`).toBe(call.ran.stdout);
    expect(readFileSync(join(outcome.at.run, `${base}.stderr`), "utf8"), `${base}.stderr: ${named(call)}`).toBe(call.ran.stderr);
  };
  for (const step of stepsOf(mode)) {
    calls.filter((call) => call.nn === step.nn).forEach((call, at) => kept(`${step.nn}-${step.name}.${at + 1}`, call));
  }
  calls.filter((call) => call.phase === "removal").forEach((call, at) => kept(`removal.${at + 1}`, call));
}

/** The said of each green step this contract fixes (§8.7): a judged program's own last stdout line, `exit=0` for one that printed none. */
export function greenSaids(outcome: Outcome, fromSaid: string): StepSaid[] {
  const { calls, mode } = outcome.made;
  const oneJudgedProgram = new Set(["01", "02", "04", "05", "06", "07", "09", "13", "16", "18", "20", "21", "22", "23", "24", "26", "27"]);
  return stepsOf(mode).map((step) => {
    if (step.nn === "15") return [step.nn, "ok", fromSaid];
    const ran = calls.find((one) => one.judged && one.nn === step.nn && one.k === 1)?.ran;
    return [step.nn, "ok", oneJudgedProgram.has(step.nn) && ran !== undefined ? lastLineOf(ran.stdout) || `exit=${ran.code}` : undefined];
  });
}

/** A green run of `mode` (A.1, A.2): every judged program in order, every step `ok`, the removal proved, the verdict, the run's files. */
export type Green = { rev: string; tree?: "clean" | "differs"; fromSaid: string; pnpm?: string; pinned?: Readonly<Record<string, string>> };

export function expectGreen(outcome: Outcome, { rev, tree = "clean", fromSaid, pnpm, pinned = {} }: Green): void {
  const { mode } = outcome.made;
  expectTheOpening(outcome, rev, tree, pnpm);
  expect(judgedOf(outcome)).toEqual(judgedCalls(outcome.at, mode));
  expectNothingGivenToTheJudged(outcome);
  const instance = expectTheRemoval(outcome);
  const steps = mode === "whole" ? 27 : 24;
  const verdict = mode === "whole" ? new RegExp(`^BENCH_GREEN rev=${rev} steps=27 seconds=\\d+$`) : new RegExp(`^BENCH_PROOF_GREEN rev=${rev} tree=${tree} steps=24 seconds=\\d+$`);
  const saids = greenSaids(outcome, fromSaid).map(([nn, state, said]): StepSaid => [nn, state, pinned[nn] ?? said]);
  expectTheLines(outcome, saids, instance, verdict);
  expect(outcome.ended.exit).toBe(0);
  expect(Number(/seconds=(\d+)$/.exec(outcome.ended.line)?.[1]), "the run's seconds").toBeLessThanOrEqual(Math.ceil((outcome.finished - outcome.began) / 1_000) + 1);
  expect(steps).toBe(stepsOf(mode).length);
  expectTheWitnessAround(outcome);
  expectTheKeptTexts(outcome);
  expectTheProgramsOutputs(outcome);
}

/**
 * A run red at step `nn` (A.3): its verdict `BENCH_RED step=<name> said=<…>` — the same said as its step's line, and
 * `said` when the case pins one — exit 1; the judged programs in order through the step's `k`-th and then the
 * removal's alone; every step before it `ok`; the removal proved; the witness around it all.
 */
export function expectRedAt(outcome: Outcome, nn: string, k: number, said?: string): void {
  const { mode } = outcome.made;
  const step = theStep(nn);
  expect(outcome.ended.line).toMatch(new RegExp(`^BENCH_RED step=${step.name} said=.+$`));
  if (said !== undefined) expect(outcome.ended.line).toBe(`BENCH_RED step=${step.name} said=${said}`);
  expect(outcome.ended.exit).toBe(1);
  expect(judgedOf(outcome), "the judged programs: through the red one, then the removal's alone").toEqual(judgedCalls(outcome.at, mode, { nn, k }));
  const before = stepsOf(mode).filter((one) => one.nn < nn);
  const redLine = outcome.said.find((line) => line.startsWith(`BENCH_STEP ${nn} `)) ?? "";
  expect(STEP_LINE.exec(redLine)?.[5], "the verdict's said is its step's").toBe(outcome.ended.line.slice(`BENCH_RED step=${step.name} said=`.length));
  expectTheLines(outcome, [...before.map((one): StepSaid => [one.nn, "ok"]), [nn, "red", said]], expectTheRemoval(outcome), outcome.ended.line);
  expectTheWitnessAround(outcome);
}
