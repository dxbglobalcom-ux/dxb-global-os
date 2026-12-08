import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { auditorFilePath, passwordIfReadable } from "../auditor/fixtures/the-auditor.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { THE_FOUR } from "../roles/fixtures/catalogue.ts";
import { passwordsIfReadable } from "../roles/fixtures/the-logins-file.ts";
import { DESTROY_MS } from "../roles/fixtures/the-run.ts";
import { aTemporaryDirectory, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { THE_CANDIDATE, aThrowawayOfTheCandidate, theCandidatesText } from "./fixtures/the-candidates-repository.ts";
import { AUDITOR, expectExported, inLinesOf, startClosed, theBenchCommand, theLook, theWitness, type World } from "./fixtures/the-package.ts";
import { STEP_LINE, runOf } from "./fixtures/the-run.ts";
import { stepsOf } from "./fixtures/the-steps.ts";
import { OUTSIDE_SINCE_THE_AUDITOR } from "./fixtures/the-texts.ts";

// Piece 13's SPEC §8.7 B.1, on a real instance: `theBenchCommand(world, "proof")` in the case's own process, with the
// package's own starter and witness, `programs` the candidate (this tree), `repository` a throwaway one made from it
// (fixtures/the-candidates-repository.ts: its chain and committed texts at a first commit, from.txt naming it and its
// rows.sql at a second) — so the upgrade's leg is real and thin. Two instances, one after the other: about 130 s,
// measured 2026-12-07. The module ends by 13b's helper: whatever the proof left, it is removed and proved gone. One
// expectation is written out rather than computed by the product: the outside text since step 09's inventory (§9.1
// items 8, 15).

afterAll(async () => {
  try {
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  } finally {
    removeTheRepositories();
  }
}, DESTROY_MS + PROVED_GONE_MS);

/** Every file under `directory`, its path and its text. */
function filesOf(directory: string, prefix = ""): [string, string][] {
  return readdirSync(join(directory, prefix), { withFileTypes: true }).flatMap((entry): [string, string][] => {
    const path = prefix === "" ? entry.name : `${prefix}/${entry.name}`;
    return entry.isDirectory() ? filesOf(directory, path) : [[path, readFileSync(join(directory, path), "utf8")]];
  });
}

describe("piece 13d — the proof on a real instance, green (SPEC §8.7 B.1)", () => {
  it("the names this file uses are exported: theBenchCommand, startClosed, theWitness, theLook, and the chain's inLinesOf", () => {
    expectExported(["theBenchCommand", "startClosed", "theWitness", "theLook", "inLinesOf"]);
  });

  it("B.1 BENCH_PROOF_GREEN, exit 0: every step ok, from= the first commit, the removal proved; the three looks stand in the run's directory and theLook explains them against the live committed texts; the fresh inventories hold no line marked in; witness.log holds answered tries, as many as BENCH_WITNESS says; nothing in the run's directory is a password; status after it INSTANCE_ABSENT", { timeout: 200_000 }, async () => {
    const run = theBenchCommand();
    const look = theLook();
    const count = inLinesOf();
    const start = startClosed();
    const witness = theWitness();
    const before = await command("status", 30_000);
    expect(before.lastLine, `the bench is free before the proof: ${tail(before.output)}`).toBe("INSTANCE_ABSENT");

    const repository = aThrowawayOfTheCandidate();
    const said: string[] = [];
    const world: World = {
      programs: THE_CANDIDATE,
      repository: repository.repo,
      runs: aTemporaryDirectory("dxb-foundation-bench-command-runs-"),
      start: start(THE_CANDIDATE),
      witness: (logFile) => witness(logFile),
      say: (line) => said.push(line),
    };
    const ended = await run(world, "proof");
    const lines = said.join("\n");
    expect(ended.line, lines).toMatch(new RegExp(`^BENCH_PROOF_GREEN rev=${repository.head} tree=clean steps=24 seconds=\\d+$`));
    expect(ended.exit).toBe(0);
    expect(said.at(-1)).toBe(ended.line);
    const steps = said.filter((line) => line.startsWith("BENCH_STEP ")).map((line) => STEP_LINE.exec(line));
    expect(steps.map((line) => line?.slice(1, 4)), lines).toEqual(stepsOf("proof").map((step) => [step.nn, step.name, "ok"]));
    expect(steps.find((line) => line?.[1] === "15")?.[5]).toBe(`from=${repository.from} files=${repository.files}`);
    expect(said.at(-2)).toBe("BENCH_INSTANCE removed=INSTANCE_ABSENT status=INSTANCE_ABSENT");

    const dir = runOf(said) ?? "";
    const kept = (name: string): string => readFileSync(join(dir, name), "utf8");
    const looked = { snapshot: kept("look.snapshot.txt"), outside: kept("look.outside.txt"), separation: kept("look.separation.txt"), outsideSince: kept("look.outside-since.txt") };
    const committed = { snapshot: theCandidatesText("snapshot"), outside: theCandidatesText("outside"), separation: theCandidatesText("separation") };
    expect(look(committed, looked, AUDITOR)).toEqual([]);
    expect([count(kept("clean.fresh.inventory.txt")), count(kept("upgrade.fresh.inventory.txt"))]).toEqual([0, 0]);
    expect(kept("at-from.rows.txt") === kept("before.rows.txt"), "the rows seen given").toBe(false);
    // §9.1 item 15: one expectation the product's own functions do not compute — what the auditor's call itself changed
    // outside, since step 09's inventory, written out as measured on 2026-12-08 (13-fix-measure.out).
    expect(kept("look.outside-since.txt")).toBe(OUTSIDE_SINCE_THE_AUDITOR);
    expect(count(kept("before-auditor.inventory.txt")), "step 09's inventory, taken after the chain is up, holds lines marked in — and was not judged by them").toBeGreaterThan(0);

    const tries = kept("witness.log").split("\n").filter((line) => line !== "");
    const answered = tries.filter((line) => / ANSWERED tcp=\d+ /.test(line)).length;
    expect(answered, "witness.log holds answered tries").toBeGreaterThan(0);
    expect(said.at(-3)).toMatch(new RegExp(`^BENCH_WITNESS answered=${answered} slowest_ms=\\d+ timeouts=\\d+ lag_max_ms=-?\\d+$`));

    // §8.3: nothing in the run's directory is a secret; logins.json and auditor.json are not removed.
    const secrets = [...passwordIfReadable(), ...passwordsIfReadable(THE_FOUR)];
    expect(secrets.length, "the auditor's password stands to be looked for").toBeGreaterThan(0);
    const holding = filesOf(dir).filter(([, text]) => secrets.some((secret) => text.includes(secret))).map(([path]) => path);
    expect(holding, "files of the run's directory that hold a password").toEqual([]);
    expect(existsSync(auditorFilePath()), "auditor.json is not removed").toBe(true);

    const after = await command("status", 30_000);
    expect({ line: after.lastLine, code: after.code }, tail(after.output)).toEqual({ line: "INSTANCE_ABSENT", code: 0 });
  });
});
