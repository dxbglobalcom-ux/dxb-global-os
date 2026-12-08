import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { DESTROY_MS } from "../roles/fixtures/the-run.ts";
import { aTemporaryDirectory, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { THE_CANDIDATE, aThrowawayOfTheCandidate } from "./fixtures/the-candidates-repository.ts";
import { expectExported, startClosed, theBenchCommand, theWitness, type Called, type Ran, type World } from "./fixtures/the-package.ts";
import { STEP_LINE, runOf } from "./fixtures/the-run.ts";

// Piece 14's SPEC §6.4 item 2, on a real instance: `theBenchCommand(world, "proof")` in the case's own process with the
// package's own starter and witness, `programs` the candidate, `repository` a throwaway one made from it (as B.1's) —
// its world's `start` the real one, but for one answer: step 16's `up` is made to name another cluster than the one it
// made (its sysid's last digit moved on). The guard step 19 gives psql first carries that sysid; the server answers its
// own; psql stops at the guard — nothing of rows.sql runs: the rows read just before the removal (the case's own
// `chain rows`, started through the same starter) are the text step 19 kept before the giving. That the guard passes on
// the run's own instance is B.1's green run (the-proof-on-a-real-instance.test.ts). One instance after another: about
// 110 s. The module ends by 13b's helper: whatever the proof left, it is removed and proved gone.

afterAll(async () => {
  try {
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  } finally {
    removeTheRepositories();
  }
}, DESTROY_MS + PROVED_GONE_MS);

const BENCH_CLI = join(THE_CANDIDATE, "foundation/bench/src/cli.ts");
const CHAIN_CLI = join(THE_CANDIDATE, "foundation/chain/src/cli.ts");

/** A sysid that is not `sysid`: its last digit moved on by one. */
const anotherThan = (sysid: string): string => `${sysid.slice(0, -1)}${(Number(sysid.at(-1)) + 1) % 10}`;

describe("piece 14 — the guard before the rows, on a real instance (SPEC §6.4 item 2)", () => {
  it("the names this file uses are exported: theBenchCommand, startClosed, theWitness", () => {
    expectExported(["theBenchCommand", "startClosed", "theWitness"]);
  });

  it("step 16's answer made to name another cluster: psql fed the guard carrying it, then rows.sql's bytes; the server answers its own cluster and psql stops at the guard's error → BENCH_RED step=upgrade-rows-given said=another-cluster, exit 1; the rows read before the removal are the rows before the giving; the instance removed; status INSTANCE_ABSENT", { timeout: 200_000 }, async () => {
    const run = theBenchCommand();
    const start = startClosed();
    const witness = theWitness();
    const before = await command("status", 30_000);
    expect(before.lastLine, `the bench is free before the proof: ${tail(before.output)}`).toBe("INSTANCE_ABSENT");

    const repository = aThrowawayOfTheCandidate();
    const real = start(THE_CANDIDATE);
    const answered: string[] = [];
    const planted: string[] = [];
    const inputs: (string | Buffer | undefined)[] = [];
    const rowsBeforeTheRemoval: string[] = [];
    const said: string[] = [];
    const world: World = {
      programs: THE_CANDIDATE,
      repository: repository.repo,
      runs: aTemporaryDirectory("dxb-foundation-bench-command-runs-"),
      start: async (called: Called): Promise<Ran> => {
        const call = called.file === process.execPath && called.args[0] === BENCH_CLI ? called.args[1] : undefined;
        if (called.file === "docker" && called.args.includes("psql")) inputs.push(called.input);
        // The second instance made, the next down is the removal's: what the rows hold now is read just before it.
        if (call === "down" && answered.length === 2) rowsBeforeTheRemoval.push((await real({ file: process.execPath, args: [CHAIN_CLI, "rows"], timeoutMs: 120_000 })).stdout);
        const ran = await real(called);
        if (call !== "up") return ran;
        const sysid = /^INSTANCE_UP sysid=(\d+) /m.exec(ran.stdout)?.[1] ?? "";
        answered.push(sysid);
        if (answered.length !== 2) return ran;
        // Step 16, this run's upgrade-up: made to name another cluster than the one it made.
        planted.push(anotherThan(sysid));
        return { ...ran, stdout: ran.stdout.replace(`INSTANCE_UP sysid=${sysid} `, `INSTANCE_UP sysid=${anotherThan(sysid)} `) };
      },
      witness: (logFile) => witness(logFile),
      say: (line) => said.push(line),
    };
    const ended = await run(world, "proof");
    const lines = said.join("\n");
    expect(ended, lines).toEqual({ line: "BENCH_RED step=upgrade-rows-given said=another-cluster", exit: 1 });
    const steps = said.filter((line) => line.startsWith("BENCH_STEP ")).map((line) => STEP_LINE.exec(line)?.slice(1, 4));
    expect(steps, lines).toEqual([
      ["02", "clean-up", "ok"],
      ["03", "clean-inventory", "ok"],
      ["04", "clean-chain", "ok"],
      ["05", "clean-snapshot", "ok"],
      ["06", "clean-outside", "ok"],
      ["07", "clean-separation", "ok"],
      ["08", "clean-rows", "ok"],
      ["09", "auditor", "ok"],
      ["10", "look-snapshot", "ok"],
      ["11", "look-outside", "ok"],
      ["12", "look-separation", "ok"],
      ["13", "look-rows", "ok"],
      ["14", "clean-down", "ok"],
      ["15", "upgrade-from", "ok"],
      ["16", "upgrade-up", "ok"],
      ["17", "upgrade-inventory", "ok"],
      ["18", "upgrade-chain-at-from", "ok"],
      ["19", "upgrade-rows-given", "red"],
    ]);
    expect(said.at(-2), lines).toBe("BENCH_INSTANCE removed=INSTANCE_DOWN status=INSTANCE_ABSENT");
    expect(answered.length, "two instances made, one after the other").toBe(2);
    expect(answered[0] !== answered[1] && planted[0] !== answered[1], `two clusters, and the planted sysid neither: ${answered.join(" ")} ${planted.join(" ")}`).toBe(true);

    // One input: the guard carrying the planted sysid, written out around it, then the candidate's rows.sql unchanged.
    const rows = readFileSync(join(THE_CANDIDATE, "foundation/tests/upgrade/real/rows.sql"));
    const guard =
      "do $guard$\n" +
      "begin\n" +
      `  if (select system_identifier::pg_catalog.text from pg_catalog.pg_control_system()) is distinct from '${planted[0] ?? ""}' then\n` +
      "    raise exception 'the rows refused: this cluster is not the instance the upgrade-up of this run made';\n" +
      "  end if;\n" +
      "end\n" +
      "$guard$;\n";
    expect(inputs.length, "psql started once").toBe(1);
    const [input] = inputs;
    const fed = input === undefined ? Buffer.alloc(0) : typeof input === "string" ? Buffer.from(input) : input;
    expect(fed.equals(Buffer.concat([Buffer.from(guard), rows])), "psql fed the guard, then rows.sql's bytes").toBe(true);

    const dir = runOf(said) ?? "";
    const kept = (name: string): string => readFileSync(join(dir, name), "utf8");
    // Step 19's programs: rows (1), docker ps (2), inspect (3), exec (4) — psql's own words, as measured (piece-14/evidence/14fix-C-guard.out).
    expect(kept("19-upgrade-rows-given.4.stderr")).toBe(
      "psql:<stdin>:7: ERROR:  the rows refused: this cluster is not the instance the upgrade-up of this run made\nCONTEXT:  PL/pgSQL function inline_code_block line 4 at RAISE\n",
    );
    expect(kept("19-upgrade-rows-given.4.stdout")).toBe("");
    expect(rowsBeforeTheRemoval, "the rows read just before the removal: what they held before the giving — nothing given").toEqual([kept("at-from.rows.txt")]);

    const after = await command("status", 30_000);
    expect({ line: after.lastLine, code: after.code }, tail(after.output)).toEqual({ line: "INSTANCE_ABSENT", code: 0 });
  });
});
