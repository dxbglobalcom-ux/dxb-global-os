import { spawn } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { PROVED_GONE_MS, benchContainers, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { DESTROY_MS } from "../roles/fixtures/the-run.ts";
import { aTemporaryDirectory, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { THE_CANDIDATE, aThrowawayOfTheCandidate } from "./fixtures/the-candidates-repository.ts";
import { expectExported, startClosed, theBenchCommand, theWitness, toldToStop } from "./fixtures/the-package.ts";

// Piece 13's SPEC §8.7 B.3, on a real instance: the proof in a child process of its own, as the CLI runs the command
// (fixtures/the-proof-run-by-itself.ts; started as bench/fixtures/a-module-run-by-itself.ts starts one — PATH and HOME
// alone), sent SIGTERM once `clean-up` has started — once a container of the project shows, as
// bench/fixtures/real-bench.ts's upSignalledOnceAContainerShows waits for one. It must stop the make, run the removal
// whole, say BENCH_STOPPED and exit 143, and leave nothing: `status` INSTANCE_ABSENT, no container with the project's
// label. About 45 s.
//
// And the real cli.ts (§9.1 items 7, 15) — its own signal handlers, its last line, its exit code — told SIGHUP. Its
// world judges a throwaway repository with history, its run's directory made under a temporary `runs`: a load hook
// imported before the CLI (fixtures/a-world-judging-a-throwaway.ts) replaces those two of what the real world answers —
// `programs` stays the candidate — because a lock's clean copy has no history, and a run of the command's own repository
// is never a locked test (§8.7). SIGHUP is sent once BENCH_RUN is said: the command says it and starts clean-up's `up` in one
// turn of its event loop, which its signal handler cannot enter, so the stop always finds `up` started and the removal
// owed — the one outcome, written out: exit 129, no step line, `up` stopped before it said INSTANCE_UP, the removal
// proved, BENCH_STOPPED signal=SIGHUP step=clean-up last, nothing left. The module ends by 13b's helper.

const BY_ITSELF = fileURLToPath(new URL("./fixtures/the-proof-run-by-itself.ts", import.meta.url));
const CLI = join(THE_CANDIDATE, "foundation/bench-command/src/cli.ts");

/** The hook's URL, naming the repository the CLI's world judges and the directory its run's directory is made under. */
function aWorldJudging(repository: string, runs: string): string {
  const hook = new URL("./fixtures/a-world-judging-a-throwaway.ts", import.meta.url);
  hook.search = new URLSearchParams({ repository, runs }).toString();
  return hook.href;
}

afterAll(async () => {
  try {
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  } finally {
    removeTheRepositories();
  }
}, DESTROY_MS + PROVED_GONE_MS);

describe("piece 13d — the proof told to stop, on a real instance (SPEC §8.7 B.3)", () => {
  it("the names this file uses are exported: theBenchCommand, toldToStop, startClosed, theWitness", () => {
    expectExported(["theBenchCommand", "toldToStop", "startClosed", "theWitness"]);
  });

  it("B.3 told to stop while the instance is being made (SIGTERM once a container of the project shows) → exit 143, last line BENCH_STOPPED signal=SIGTERM step=clean-up, the removal proved; status INSTANCE_ABSENT, no container carrying the project's label", { timeout: 200_000 }, async () => {
    theBenchCommand();
    toldToStop();
    startClosed();
    theWitness();
    const before = await command("status", 30_000);
    expect(before.lastLine, `the bench is free before the proof: ${tail(before.output)}`).toBe("INSTANCE_ABSENT");
    const repository = aThrowawayOfTheCandidate();
    const runs = aTemporaryDirectory("dxb-foundation-bench-command-runs-");
    const child = spawn(process.execPath, [BY_ITSELF, repository.repo, runs], { cwd: THE_CANDIDATE, env: { PATH: process.env.PATH, HOME: userInfo().homedir }, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += String(chunk)));
    child.stderr.on("data", (chunk) => (stderr += String(chunk)));
    let ending: { code: number | null; signal: NodeJS.Signals | null } | undefined;
    const ended = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve) => {
      child.on("exit", (code, signal) => resolve((ending = { code, signal })));
    });
    try {
      const deadline = Date.now() + 120_000;
      while ((await benchContainers()).length === 0) {
        if (ending !== undefined) throw new Error(`the proof ended (${ending.code ?? ending.signal}) before a container showed:\n${stdout}\n${tail(stderr)}`);
        if (Date.now() > deadline) throw new Error(`no container of the project showed within 120 s:\n${stdout}`);
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      expect(stdout, "clean-up had not ended when the container showed").not.toMatch(/^BENCH_STEP 02 /m);
      child.kill("SIGTERM");
      const bound = new Promise<never>((_resolve, reject) => setTimeout(() => reject(new Error(`the proof did not end within 120 s of SIGTERM:\n${stdout}`)), 120_000).unref());
      const { code, signal } = await Promise.race([ended, bound]);
      const lines = stdout.split("\n").filter((line) => line !== "");
      expect({ code, signal }, `${stdout}\n${tail(stderr)}`).toEqual({ code: 143, signal: null });
      expect(lines.at(-1)).toBe("BENCH_STOPPED signal=SIGTERM step=clean-up");
      expect(lines.at(-2)).toMatch(/^BENCH_INSTANCE removed=(INSTANCE_DOWN|INSTANCE_ABSENT) status=INSTANCE_ABSENT$/);
      expect(lines.at(-3)).toMatch(/^BENCH_WITNESS answered=\d+ slowest_ms=\d+ timeouts=\d+ lag_max_ms=-?\d+$/);
      const status = await command("status", 30_000);
      expect({ line: status.lastLine, code: status.code }, tail(status.output)).toEqual({ line: "INSTANCE_ABSENT", code: 0 });
      expect(await benchContainers(), "containers carrying the project's label").toEqual([]);
    } finally {
      if (ending === undefined) child.kill("SIGKILL");
    }
  });

  it("§9.1 items 7, 15: the real cli.ts --only proof — a load hook imported before it giving its real world a throwaway repository with history to judge and a temporary runs, programs the candidate — told SIGHUP once BENCH_RUN is said, clean-up's up started in the same turn → exit 129; its lines exactly BENCH_ON, BENCH_REV rev=<the throwaway's HEAD> tree=clean, BENCH_RUN dir=<the one run's directory under runs>, no step line, BENCH_WITNESS, BENCH_INSTANCE removed=INSTANCE_DOWN|INSTANCE_ABSENT status=INSTANCE_ABSENT, last BENCH_STOPPED signal=SIGHUP step=clean-up, lines.txt the same; up stopped before it said INSTANCE_UP; status INSTANCE_ABSENT, no container carrying the project's label", { timeout: 200_000 }, async () => {
    const before = await command("status", 30_000);
    expect(before.lastLine, `the bench is free before the proof: ${tail(before.output)}`).toBe("INSTANCE_ABSENT");
    const repository = aThrowawayOfTheCandidate();
    const runs = aTemporaryDirectory("dxb-foundation-bench-command-runs-");
    const words = ["--import", aWorldJudging(repository.repo, runs), CLI, "--only", "proof"];
    const child = spawn(process.execPath, words, { cwd: THE_CANDIDATE, env: { PATH: process.env.PATH, HOME: userInfo().homedir }, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += String(chunk)));
    child.stderr.on("data", (chunk) => (stderr += String(chunk)));
    let ending: { code: number | null; signal: NodeJS.Signals | null } | undefined;
    const ended = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve) => {
      child.on("exit", (code, signal) => resolve((ending = { code, signal })));
    });
    try {
      const deadline = Date.now() + 30_000;
      while (!/^BENCH_RUN /m.test(stdout)) {
        if (ending !== undefined) throw new Error(`the CLI ended (${ending.code ?? ending.signal}) before BENCH_RUN:\n${stdout}\n${tail(stderr)}`);
        if (Date.now() > deadline) throw new Error(`no BENCH_RUN within 30 s:\n${stdout}\n${tail(stderr)}`);
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      child.kill("SIGHUP");
      const bound = new Promise<never>((_resolve, reject) => setTimeout(() => reject(new Error(`the CLI did not end within 150 s of SIGHUP:\n${stdout}`)), 150_000).unref());
      const { code, signal } = await Promise.race([ended, bound]);
      expect({ code, signal }, `${stdout}\n${tail(stderr)}`).toEqual({ code: 129, signal: null });
      const made = readdirSync(runs);
      expect(made, `the one run's directory, under the runs the hook named, for the throwaway's HEAD:\n${stdout}`).toEqual([expect.stringMatching(new RegExp(`^\\d{8}-\\d{6}-${repository.head.slice(0, 12)}$`))]);
      const directory = join(runs, made[0] ?? "");
      expect(stdout.split("\n").filter((line) => line !== ""), tail(stderr)).toEqual([
        expect.stringMatching(new RegExp(`^BENCH_ON git=\\S+ node=${process.version.replaceAll(".", "\\.")} pnpm=\\S+$`)),
        `BENCH_REV rev=${repository.head} tree=clean`,
        `BENCH_RUN dir=${directory}`,
        expect.stringMatching(/^BENCH_WITNESS answered=\d+ slowest_ms=\d+ timeouts=\d+ lag_max_ms=-?\d+$/),
        expect.stringMatching(/^BENCH_INSTANCE removed=(INSTANCE_DOWN|INSTANCE_ABSENT) status=INSTANCE_ABSENT$/),
        "BENCH_STOPPED signal=SIGHUP step=clean-up",
      ]);
      expect(readFileSync(join(directory, "lines.txt"), "utf8"), "lines.txt: every line said, the verdict last").toBe(stdout);
      // clean-up's up was started — what it printed stands — and was stopped before it made the instance.
      expect(readFileSync(join(directory, "02-clean-up.1.stdout"), "utf8"), "clean-up's up never said INSTANCE_UP").not.toMatch(/^INSTANCE_UP /m);
      const status = await command("status", 30_000);
      expect({ line: status.lastLine, code: status.code }, tail(status.output)).toEqual({ line: "INSTANCE_ABSENT", code: 0 });
      expect(await benchContainers(), "containers carrying the project's label").toEqual([]);
    } finally {
      if (ending === undefined) child.kill("SIGKILL");
    }
  });
});
