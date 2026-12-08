// What a run's directory keeps (piece 13's SPEC §8.3, §8.4, §8.9 item 3, §9.1 item 1), as the cases ask it of a run in a
// made World: each text the proof keeps under §8.4's name, and each started program's stdout and stderr under its
// place. Moved here as it stood from fixtures/the-run.ts — its section "What the run's directory keeps" — when piece 14
// took that file past 20,000 bytes; `named` is spelled here a second time, the one line both use.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import type { Outcome } from "./the-run.ts";
import { stepsOf } from "./the-steps.ts";
import type { Call } from "./the-world.ts";

const named = (call: Call): string => `${call.called.file} ${call.called.args.join(" ")}`;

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
 * Each started program's stdout and stderr (§8.3, §8.9 item 3), under its step's number and name: `<nn>-<name>.<k>.stdout`
 * and `.stderr`, `<k>` its place among every program the step started, auxiliary ones counted, from 1; the removal's
 * as `removal.<k>`, and the revision asked again as `revision.<k>` (§9.1 item 1).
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
  calls.filter((call) => call.phase === "revision").forEach((call, at) => kept(`revision.${at + 1}`, call));
}
