import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { asTheyStand, withThePlanted } from "./fixtures/the-callers-variables.ts";
import { filesUnder } from "./fixtures/the-model.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { expectGreen, expectRedAt, judgedOf, runTheCommand, type Outcome } from "./fixtures/the-run.ts";
import { committed } from "./fixtures/the-steps.ts";
import { withLineReplaced } from "./fixtures/the-texts.ts";
import { FROM_CHAIN, aThrowaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, answering, at, type Script } from "./fixtures/the-world.ts";

// Piece 13's SPEC §8.7 A.1 and A.5, in a made World (fixtures/the-world.ts): the whole, green — every program it
// starts, in order, with its exact arguments and bounds, written out below from §8.4's table and §8.3's bounds as §9.1
// changes them (items 1, 4, 6, 8, 11); the lines of §8.2 in their order; BENCH_GREEN with the repository's HEAD; the
// kept texts in the run's directory — and the verdict on a database is the snapshot's. Every run is also asked what
// every path holds (A.10, fixtures/the-run.ts).

afterAll(() => removeTheRepositories());

const N = process.execPath;

/** A delivery `chain up` — no `--root` — is followed by its snapshot check before any `down` (§8.4, PLAN §12 "Left by 6c, 8"). */
function expectEveryDeliveryChainUpCheckedBeforeADown(outcome: Outcome): void {
  const judged = outcome.made.calls.filter((call) => call.judged);
  const deliveries = judged.flatMap((call, index) => (call.kind === "chain" && call.words.join(" ") === "up" ? [index] : []));
  expect(deliveries.length, "the delivery chain up, once on each leg").toBe(2);
  for (const index of deliveries) {
    const next = judged.slice(index + 1).find((call) => (call.kind === "chain" && call.words[0] === "snapshot" && call.words[1] === "--check") || (call.kind === "bench" && call.words[0] === "down"));
    expect(next?.words, "what follows a delivery chain up, before any down").toEqual(["snapshot", "--check", committed(outcome.at, "snapshot")]);
  }
}

describe("piece 13d — the whole, green, in a made World (SPEC §8.7 A.1, A.5)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  it("A.1 the whole: status first, then every program of steps 01–27 in order with its exact arguments and bound, then the removal; the lines of §8.2 in order; BENCH_GREEN rev=<HEAD> steps=27, exit 0; the texts kept under §8.4's names; git asked the tree's state, from's commit and ancestry as §8.2, §8.4 and §9.1 say", async () => {
    const repository = aThrowaway();
    const made = aMadeWorld({ repository: repository.repo, mode: "whole" });
    const outcome = await runTheCommand(made);
    const P = made.world.programs;
    const R = repository.repo;
    const run = outcome.at.run;
    const bench = join(P, "foundation/bench/src/cli.ts");
    const chain = join(P, "foundation/chain/src/cli.ts");
    const T = join(R, "foundation/tests");
    expect(judgedOf(outcome)).toEqual([
      { file: N, args: [bench, "status"], timeoutMs: 120_000 },
      { file: N, args: [join(P, "node_modules/typescript/bin/tsc"), "-p", "foundation/tsconfig.json"], timeoutMs: 300_000 },
      { file: N, args: [bench, "up"], timeoutMs: 240_000 },
      { file: N, args: [chain, "inventory"], timeoutMs: 120_000 },
      { file: N, args: [chain, "up"], timeoutMs: 120_000 },
      { file: N, args: [chain, "snapshot", "--check", `${T}/snapshot/expected/real.snapshot.txt`], timeoutMs: 120_000 },
      { file: N, args: [chain, "outside", "--before", `${run}/clean.fresh.inventory.txt`, "--check", `${T}/outside/expected/real.outside.txt`], timeoutMs: 120_000 },
      { file: N, args: [chain, "separation", "--check", `${T}/separation/expected/real.separation.txt`], timeoutMs: 120_000 },
      { file: N, args: [chain, "rows"], timeoutMs: 120_000 },
      { file: N, args: [chain, "inventory"], timeoutMs: 120_000 },
      { file: N, args: [bench, "auditor"], timeoutMs: 120_000 },
      { file: N, args: [chain, "snapshot"], timeoutMs: 120_000 },
      { file: N, args: [chain, "outside", "--before", `${run}/clean.fresh.inventory.txt`], timeoutMs: 120_000 },
      { file: N, args: [chain, "outside", "--before", `${run}/before-auditor.inventory.txt`], timeoutMs: 120_000 },
      { file: N, args: [chain, "separation"], timeoutMs: 120_000 },
      { file: N, args: [chain, "rows", "--kept", `${run}/clean.rows.txt`], timeoutMs: 120_000 },
      { file: N, args: [bench, "down"], timeoutMs: 120_000 },
      { file: N, args: [bench, "status"], timeoutMs: 120_000 },
      { file: N, args: [bench, "up"], timeoutMs: 240_000 },
      { file: N, args: [chain, "inventory"], timeoutMs: 120_000 },
      { file: N, args: [chain, "up", "--root", `${run}/from`], timeoutMs: 120_000 },
      { file: N, args: [chain, "rows"], timeoutMs: 120_000 },
      { file: N, args: [chain, "rows"], timeoutMs: 120_000 },
      { file: N, args: [chain, "up"], timeoutMs: 120_000 },
      { file: N, args: [chain, "snapshot", "--check", `${T}/snapshot/expected/real.snapshot.txt`], timeoutMs: 120_000 },
      { file: N, args: [chain, "rows", "--kept", `${run}/before.rows.txt`], timeoutMs: 120_000 },
      { file: N, args: [chain, "outside", "--before", `${run}/upgrade.fresh.inventory.txt`, "--check", `${T}/outside/expected/real.outside.txt`], timeoutMs: 120_000 },
      { file: N, args: [chain, "separation", "--check", `${T}/separation/expected/real.separation.txt`], timeoutMs: 120_000 },
      { file: N, args: [bench, "down"], timeoutMs: 120_000 },
      { file: N, args: [bench, "status"], timeoutMs: 120_000 },
      { file: N, args: [join(P, "foundation/tests/node_modules/vitest/vitest.mjs"), "run", "--config", "foundation/tests/vitest.config.ts", "--allowOnly=false", "--retry=0", "--expect.requireAssertions"], timeoutMs: 5_400_000 },
      { file: N, args: [join(P, "foundation/lock/src/cli.ts"), "verify", "--all", "--rev", repository.head], timeoutMs: 5_400_000 },
      { file: N, args: [bench, "down"], timeoutMs: 320_000 },
      { file: N, args: [bench, "status"], timeoutMs: 120_000 },
    ]);
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });

    // The tree's state is asked by §8.2's own call, and asked again after the removal (§9.1 item 1).
    const gitCalls = made.calls.filter((call) => call.kind === "git").map((call) => call.called.args);
    const statusCalls = gitCalls.filter((args) => args.includes("status"));
    expect(statusCalls.length, "git status asked at the opening and again after the removal").toBe(2);
    for (const args of statusCalls) {
      expect(args).toEqual(["--no-replace-objects", "-C", R, "status", "--porcelain", "--untracked-files=all", "--", "foundation", "db", "package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml"]);
    }
    // §9.1 item 4: from's commit asked as git spells it, then its ancestry, then the chain at it by chain-at.
    const fromsCommit = gitCalls.filter((args) => args.includes(`${repository.from}^{commit}`));
    expect(fromsCommit).toEqual([["--no-replace-objects", "-C", R, "rev-parse", "-q", "--verify", `${repository.from}^{commit}`]]);
    const ancestry = gitCalls.filter((args) => args.includes("merge-base"));
    expect(ancestry).toEqual([["--no-replace-objects", "-C", R, "merge-base", "--is-ancestor", repository.from, repository.head]]);
    const chainAt = made.calls.filter((call) => call.kind === "chain-at");
    expect(chainAt.map((call) => ({ file: call.called.file, args: call.called.args, timeoutMs: call.called.timeoutMs, env: call.called.env, nn: call.nn }))).toEqual([
      { file: N, args: [join(P, "foundation/bench-command/src/chain-at.ts"), R, repository.from, `${run}/from`], timeoutMs: 60_000, env: undefined, nn: "15" },
    ]);

    // The chain at `from`, as chain-at wrote it under <run>/from: the first commit's files — not HEAD's, not the working tree's.
    const expected = Object.fromEntries(Object.entries(FROM_CHAIN).map(([path, text]) => [path, Buffer.from(text)]));
    expect(filesUnder(join(run, "from"))).toEqual(expected);
    expect(made.calls.find((call) => call.words[0] === "up" && call.words[1] === "--root")?.rootFiles).toEqual(expected);
    expectEveryDeliveryChainUpCheckedBeforeADown(outcome);
  });

  it("A.1 with pnpm not there (pnpm --version could not be started): BENCH_ON says pnpm=absent, and the whole runs green as before", async () => {
    const repository = aThrowaway();
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", model: { pnpm: undefined } }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3`, pnpm: "absent" });
  });

  it("§8.9 item 7: pnpm --version ending non-zero — a version printed all the same, exit 1 — is pnpm=absent, and the whole runs green", async () => {
    const repository = aThrowaway();
    const failing: Script = (call) => (call.kind === "pnpm" ? answering(["11.10.0"], 1) : undefined);
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: failing }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3`, pnpm: "absent" });
  });

  it("§8.2 no environment variable changes a step, a path, a bound or a verdict: with variables planted in the case's own process (HOME, PG…, GIT_…, the bench's lock wait, others) the whole starts the same programs with the same bounds and is green alike — every variable put back", async () => {
    const repository = aThrowaway();
    const planted: Record<string, string> = {
      HOME: "/nonexistent/planted-home",
      PGHOST: "planted.invalid",
      PGPORT: "1",
      PGOPTIONS: "-c dxb_planted=on",
      GIT_DIR: "/nonexistent/planted.git",
      GIT_WORK_TREE: "/nonexistent",
      GIT_INDEX_FILE: "/nonexistent/index",
      DXB_FOUNDATION_LOCK_WAIT: "7",
      DXB_BENCH_ONLY: "proof",
      CI: "1",
      NODE_ENV: "planted",
    };
    const before = asTheyStand(planted);
    const made = aMadeWorld({ repository: repository.repo, mode: "whole" });
    const outcome = await withThePlanted(planted, () => runTheCommand(made));
    expect(asTheyStand(planted)).toEqual(before);
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
  });

  it("§8.3 the witness judges nothing: a summary of every try timed out and none answered is a line of the run — BENCH_WITNESS says it as it is — never its verdict: the whole is green", async () => {
    const repository = aThrowaway();
    const witnessSays = { answered: 0, slowestMs: 0, timeouts: 9, lagMaxMs: 10_041, notKept: 0 };
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", witnessSays }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
    expect(outcome.said.at(-3)).toBe("BENCH_WITNESS answered=0 slowest_ms=0 timeouts=9 lag_max_ms=10041");
  });

  it("A.5 PLAN §12's second case, on the clean leg: chain up green, then its snapshot red against a committed text with one line changed → BENCH_RED step=clean-snapshot said=SNAPSHOT_RED expected_only=1 database_only=1, exit 1; the removal after it", async () => {
    const line = "database postgres owner postgres encoding UTF8 collate en_US.UTF-8 ctype en_US.UTF-8 connlimit -1";
    const repository = aThrowaway({ snapshot: (text) => withLineReplaced(text, line, line.replace("connlimit -1", "connlimit 5")) });
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole" }));
    expect(outcome.made.calls.find((call) => call.judged && call.nn === "04")?.ran?.stdout).toBe("CHAIN_GREEN applied=7 standing=7 functions=2 reference=0\n");
    expectRedAt(outcome, "05", 1, "SNAPSHOT_RED expected_only=1 database_only=1");
  });

  it("A.5 on the upgrade's leg: the delivery chain up green and its snapshot red → BENCH_RED step=upgrade-snapshot, exit 1; the removal after it", async () => {
    const repository = aThrowaway();
    const red = at("21", 1, () => answering(["- database postgres owner postgres", "+ database postgres owner os_owner", "SNAPSHOT_RED expected_only=1 database_only=1"], 1));
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: red }));
    expect(outcome.made.calls.find((call) => call.judged && call.nn === "20")?.ran?.stdout).toBe("CHAIN_GREEN applied=7 standing=7 functions=2 reference=0\n");
    expectRedAt(outcome, "21", 1, "SNAPSHOT_RED expected_only=1 database_only=1");
  });

  it("A.5 on a green run of --only proof too, every delivery chain up is followed by its snapshot check before a down", async () => {
    const repository = aThrowaway();
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof" }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
    expectEveryDeliveryChainUpCheckedBeforeADown(outcome);
  });
});
