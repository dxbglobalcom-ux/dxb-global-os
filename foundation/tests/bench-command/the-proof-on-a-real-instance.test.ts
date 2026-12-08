import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { auditorFilePath, passwordIfReadable } from "../auditor/fixtures/the-auditor.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { THE_FOUR } from "../roles/fixtures/catalogue.ts";
import { passwordsIfReadable } from "../roles/fixtures/the-logins-file.ts";
import { DESTROY_MS } from "../roles/fixtures/the-run.ts";
import { aTemporaryDirectory, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { THE_CANDIDATE, aThrowawayOfTheCandidate } from "./fixtures/the-candidates-repository.ts";
import { expectExported, startClosed, theBenchCommand, theWitness, type World } from "./fixtures/the-package.ts";
import { STEP_LINE, runOf } from "./fixtures/the-run.ts";
import { OUTSIDE_SINCE_THE_AUDITOR } from "./fixtures/the-texts.ts";

// Piece 13's SPEC §8.7 B.1, on a real instance: `theBenchCommand(world, "proof")` in the case's own process, with the
// package's own starter and witness, `programs` the candidate (this tree), `repository` a throwaway one made from it
// (fixtures/the-candidates-repository.ts: its chain and committed texts at a first commit, from.txt naming it and its
// rows.sql at a second) — so the upgrade's leg is real and thin. Two instances, one after the other: about 80 s,
// measured 2026-12-08. The module ends by 13b's helper: whatever the proof left, it is removed and proved gone. The case
// judges by its own values, written out — never asked of the product's step table, its look or its counter (piece 14's
// SPEC §6.4 item 3): the proof's steps in order; what judged the steps whose words stand still as the chain grows — the
// fresh inventories' `in-lines=0`, the look's `explained`, the rows `rows=given` after the guard (§6.4 item 2); the
// looks' own lines of the auditor (§8.5 items 2–3, as measured 2026-12-07) and the outside text since step 09's
// inventory (§9.1 items 8, 15); and no line marked `in` in a fresh inventory, read by the form's own words.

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

/** The proof's steps, in order (§8.4, §8.2: steps 02 to 25), written out. */
const THE_PROOFS_STEPS: readonly [string, string][] = [
  ["02", "clean-up"],
  ["03", "clean-inventory"],
  ["04", "clean-chain"],
  ["05", "clean-snapshot"],
  ["06", "clean-outside"],
  ["07", "clean-separation"],
  ["08", "clean-rows"],
  ["09", "auditor"],
  ["10", "look-snapshot"],
  ["11", "look-outside"],
  ["12", "look-separation"],
  ["13", "look-rows"],
  ["14", "clean-down"],
  ["15", "upgrade-from"],
  ["16", "upgrade-up"],
  ["17", "upgrade-inventory"],
  ["18", "upgrade-chain-at-from"],
  ["19", "upgrade-rows-given"],
  ["20", "upgrade-chain"],
  ["21", "upgrade-snapshot"],
  ["22", "upgrade-rows-kept"],
  ["23", "upgrade-outside"],
  ["24", "upgrade-separation"],
  ["25", "upgrade-down"],
];

/** The auditor's USAGE on each of the three schemas, by its owner (§8.5 item 2), as the snapshot's and the separation's looks hold it — measured 2026-12-07. */
const ITS_SCHEMA_GRANTS = [
  "grant schema os to dxb_bench_auditor USAGE option f by os_owner stored",
  "grant schema os_chain to dxb_bench_auditor USAGE option f by postgres stored",
  "grant schema os_clock to dxb_bench_auditor USAGE option f by os_owner stored",
];

/** The auditor's role, its membership and its power (§8.5 item 3), as the separation's look holds them — measured 2026-12-07. */
const ITS_ROLE_LINES = [
  "member dxb_bench_auditor has postgres admin t inherit f set f by supabase_admin",
  "power dxb_bench_auditor passes-row-security by attribute",
  "role dxb_bench_auditor super f inherit t createrole f createdb f login t replication f bypassrls t connlimit -1 validuntil -",
];

/** The lines of an inventory marked `in`, read by the form's own words (piece 6c §4.2): a `row`, an `owner` or an `acl` line whose mark is `in`. */
const markedIn = (inventory: string): string[] => inventory.split("\n").filter((line) => /^(?:row|owner|acl) in /.test(line));

describe("piece 13d — the proof on a real instance, green (SPEC §8.7 B.1)", () => {
  it("the names this file uses are exported: theBenchCommand, startClosed, theWitness", () => {
    expectExported(["theBenchCommand", "startClosed", "theWitness"]);
  });

  it("B.1 BENCH_PROOF_GREEN, exit 0: every step ok, from= the first commit, the removal proved; steps 03 and 17 said in-lines=0, 12 explained, 19 rows=given; the looks hold the auditor's own lines, written out; the fresh inventories hold no line marked in; witness.log holds answered tries, as many as BENCH_WITNESS says; nothing in the run's directory is a password; status after it INSTANCE_ABSENT", { timeout: 200_000 }, async () => {
    const run = theBenchCommand();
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
    expect(steps.map((line) => line?.slice(1, 4)), lines).toEqual(THE_PROOFS_STEPS.map(([nn, name]) => [nn, name, "ok"]));
    const judgedBy = (nn: string): string | undefined => steps.find((line) => line?.[1] === nn)?.[5];
    expect(judgedBy("15")).toBe(`from=${repository.from} files=${repository.files}`);
    expect({ "03": judgedBy("03"), "12": judgedBy("12"), "17": judgedBy("17"), "19": judgedBy("19") }, lines).toEqual({ "03": "in-lines=0", "12": "explained", "17": "in-lines=0", "19": "rows=given" });
    expect(said.at(-2)).toBe("BENCH_INSTANCE removed=INSTANCE_ABSENT status=INSTANCE_ABSENT");

    const dir = runOf(said) ?? "";
    const kept = (name: string): string => readFileSync(join(dir, name), "utf8");
    expect(existsSync(join(dir, "look.unexplained.txt")), "no line of the looks left unexplained").toBe(false);
    const looked = { snapshot: kept("look.snapshot.txt").split("\n"), separation: kept("look.separation.txt").split("\n") };
    expect(ITS_SCHEMA_GRANTS.filter((line) => !looked.snapshot.includes(line)), "the auditor's schema grants the snapshot's look lacks").toEqual([]);
    expect([...ITS_SCHEMA_GRANTS, ...ITS_ROLE_LINES].filter((line) => !looked.separation.includes(line)), "the auditor's lines the separation's look lacks").toEqual([]);
    expect([markedIn(kept("clean.fresh.inventory.txt")), markedIn(kept("upgrade.fresh.inventory.txt"))], "lines marked in, in a fresh inventory").toEqual([[], []]);
    expect(kept("at-from.rows.txt") === kept("before.rows.txt"), "the rows seen given").toBe(false);
    // §9.1 item 15: what the auditor's call itself changed outside, since step 09's inventory, written out as measured
    // on 2026-12-08 (13-fix-measure.out).
    expect(kept("look.outside-since.txt")).toBe(OUTSIDE_SINCE_THE_AUDITOR);
    // Step 09's inventory, taken after the chain is up, holds lines marked in — the chain's own schema os among them —
    // and was not judged by them.
    expect(kept("before-auditor.inventory.txt")).toMatch(/^row in pg_namespace [0-9a-f]{64} schema os$/m);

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
