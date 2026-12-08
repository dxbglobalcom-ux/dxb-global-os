import { chmodSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { STEP_LINE, judgedOf, runOf, runTheCommand, type Outcome } from "./fixtures/the-run.ts";
import { bench, stepsOf, type Mode } from "./fixtures/the-steps.ts";
import { aThrowaway, type Throwaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, answering, at, together, type MadeWorld, type Script } from "./fixtures/the-world.ts";

// Piece 13's SPEC §9.1 item 14 and §8.9 item 7, in a made World. A record that could not be written — a program's output
// file, a line of lines.txt, a line of witness.log — is counted, never thrown: the run goes on, and a run otherwise green
// with one lost is `BENCH_RED step=records said=not-kept=<n>`, exit 1; a run already red keeps its red. The verdict's own
// copy in lines.txt cannot count itself and is not counted. And the run's directory: made exclusively, a name that
// stands already gets `-2`, `-3`, …, tried up to `-100`; the 100th name taken is `BENCH_REFUSED no-run-directory`.

afterAll(() => removeTheRepositories());

/** Every step of the mode ok, the removal proved, and the verdict red at the records. */
function expectNotKept(outcome: Outcome, n: number): void {
  const { mode } = outcome.made;
  expect(outcome.ended).toEqual({ line: `BENCH_RED step=records said=not-kept=${n}`, exit: 1 });
  expect(outcome.said.slice(3, -3).map((line) => STEP_LINE.exec(line)?.slice(1, 4))).toEqual(stepsOf(mode).map((step) => [step.nn, step.name, "ok"]));
  expect(outcome.said.at(-2)).toMatch(/^BENCH_INSTANCE removed=INSTANCE_(DOWN|ABSENT) status=INSTANCE_ABSENT$/);
}

/** At step `nn`'s first judged program, before the model answers it: `act` on the run's directory. */
const inTheRun =
  (made: () => MadeWorld, nn: string, act: (run: string) => void): Script =>
  (call) => {
    if (call.judged && call.nn === nn && call.k === 1) act(made().at().run);
    return undefined;
  };

describe("piece 13d — the records (SPEC §9.1 item 14) and the run's directory (§8.9 item 7)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  for (const mode of ["whole", "proof"] as Mode[]) {
    it(`${mode === "whole" ? "the whole" : "--only proof"}: one program's output that could not be written — a directory stands where step 05's stdout goes — is counted: every step ok, BENCH_RED step=records said=not-kept=1; its stderr kept beside it`, async () => {
      const repository = aThrowaway();
      const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode, script: inTheRun(() => made, "05", (run) => mkdirSync(join(run, "05-clean-snapshot.1.stdout"))) });
      const outcome = await runTheCommand(made);
      expectNotKept(outcome, 1);
      expect(statSync(join(outcome.at.run, "05-clean-snapshot.1.stdout")).isDirectory()).toBe(true);
      expect(readFileSync(join(outcome.at.run, "05-clean-snapshot.1.stderr"), "utf8")).toBe("");
    });
  }

  it("lines.txt that can no longer be written from step 10 on (made read-only while step 10's program runs): the 18 step lines 10–27, BENCH_WITNESS and BENCH_INSTANCE are lost — not-kept=20; every line still said; the verdict's own copy not counted", async () => {
    const repository = aThrowaway();
    const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", script: inTheRun(() => made, "10", (run) => chmodSync(join(run, "lines.txt"), 0o444)) });
    const outcome = await runTheCommand(made, { linesKept: false });
    expectNotKept(outcome, 20);
    const kept = readFileSync(join(outcome.at.run, "lines.txt"), "utf8");
    expect(kept, "lines.txt holds the lines said until it could not be written").toBe(outcome.said.slice(0, 3 + 9).map((line) => `${line}\n`).join(""));
  });

  it("witness.log lines the witness could not write (its summary says notKept=2) are counted: BENCH_RED step=records said=not-kept=2; BENCH_WITNESS says what it says", async () => {
    const repository = aThrowaway();
    const witnessSays = { answered: 7, slowestMs: 3, timeouts: 0, lagMaxMs: 2, notKept: 2 };
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof", witnessSays }));
    expectNotKept(outcome, 2);
    expect(outcome.said.at(-3)).toBe("BENCH_WITNESS answered=7 slowest_ms=3 timeouts=0 lag_max_ms=2");
  });

  it("every kind together — an output file and three witness.log lines: not-kept=4", async () => {
    const repository = aThrowaway();
    const witnessSays = { answered: 7, slowestMs: 3, timeouts: 0, lagMaxMs: 2, notKept: 3 };
    const made: MadeWorld = aMadeWorld({ repository: repository.repo, mode: "whole", witnessSays, script: inTheRun(() => made, "20", (run) => mkdirSync(join(run, "20-upgrade-chain.1.stderr"))) });
    const outcome = await runTheCommand(made);
    expectNotKept(outcome, 4);
  });

  it("a run already red keeps its red: red at 05, two witness.log lines lost → BENCH_RED step=clean-snapshot", async () => {
    const repository = aThrowaway();
    const witnessSays = { answered: 7, slowestMs: 3, timeouts: 0, lagMaxMs: 2, notKept: 2 };
    const red = at("05", 1, () => answering(["SNAPSHOT_RED expected_only=1 database_only=1"], 1));
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", witnessSays, script: together(red) }));
    expect(outcome.ended).toEqual({ line: "BENCH_RED step=clean-snapshot said=SNAPSHOT_RED expected_only=1 database_only=1", exit: 1 });
  });

  describe("the run's directory: made exclusively under runs, `<UTC yyyymmdd-hhmmss>-<the first 12 of rev>`, a name that stands getting -2, -3, …, tried up to -100", () => {
    /** The names `<stamp>-<rev12>` and its `-2` … `-<last>` standing in `runs` for every second from a second before now to `ahead` seconds after it. */
    function standing(runs: string, repository: Throwaway, last: number, ahead = 20): void {
      const now = Math.floor(Date.now() / 1_000);
      for (let second = now - 1; second <= now + ahead; second += 1) {
        const stamp = new Date(second * 1_000).toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
        const base = `${stamp}-${repository.head.slice(0, 12)}`;
        mkdirSync(join(runs, base));
        for (let n = 2; n <= last; n += 1) mkdirSync(join(runs, `${base}-${n}`));
      }
    }

    it("the name standing already: the run's directory is `<name>-2`, mode 700, and the run green", async () => {
      const repository = aThrowaway();
      const made = aMadeWorld({ repository: repository.repo, mode: "proof" });
      standing(made.world.runs, repository, 1);
      const outcome = await runTheCommand(made);
      expect(outcome.ended.line).toMatch(/^BENCH_PROOF_GREEN /);
      const run = runOf(outcome.said) ?? "";
      expect(basename(run)).toMatch(new RegExp(`^\\d{8}-\\d{6}-${repository.head.slice(0, 12)}-2$`));
      expect((statSync(run).mode & 0o777).toString(8)).toBe("700");
    });

    it("the name and -2 … -99 standing: the run's directory is `<name>-100`, the 100th name, and the run green", async () => {
      const repository = aThrowaway();
      const made = aMadeWorld({ repository: repository.repo, mode: "proof" });
      standing(made.world.runs, repository, 99);
      const outcome = await runTheCommand(made);
      expect(outcome.ended.line).toMatch(/^BENCH_PROOF_GREEN /);
      expect(basename(runOf(outcome.said) ?? "")).toMatch(new RegExp(`^\\d{8}-\\d{6}-${repository.head.slice(0, 12)}-100$`));
    });

    it("the name and -2 … -100 standing — the 100th name taken too → BENCH_REFUSED no-run-directory, exit 2: no BENCH_RUN, no step, nothing made or removed", async () => {
      const repository = aThrowaway();
      const made = aMadeWorld({ repository: repository.repo, mode: "whole" });
      standing(made.world.runs, repository, 100);
      const outcome = await runTheCommand(made);
      expect(outcome.ended).toEqual({ line: "BENCH_REFUSED no-run-directory", exit: 2 });
      expect(outcome.said.map((line) => line.split(" ")[0])).toEqual(["BENCH_ON", "BENCH_REV", "BENCH_REFUSED"]);
      expect(judgedOf(outcome)).toEqual([bench(outcome.at, "status")]);
    });
  });
});
