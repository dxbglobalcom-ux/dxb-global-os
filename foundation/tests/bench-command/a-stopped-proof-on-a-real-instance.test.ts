import { spawn } from "node:child_process";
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
// label. About 45 s. And the real cli.ts (§9.1 items 7, 15), its own repository's proof, told SIGHUP once it has said
// BENCH_ON — in its opening, or at the latest as clean-up starts — exit 129, BENCH_STOPPED signal=SIGHUP step=clean-up,
// nothing left. The module ends by 13b's helper.

const BY_ITSELF = fileURLToPath(new URL("./fixtures/the-proof-run-by-itself.ts", import.meta.url));
const CLI = join(THE_CANDIDATE, "foundation/bench-command/src/cli.ts");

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

  it("§9.1 items 7, 15: the real cli.ts --only proof told SIGHUP once BENCH_ON is said → exit 129, last line BENCH_STOPPED signal=SIGHUP step=clean-up; whatever it made removed and proved — status INSTANCE_ABSENT, no container carrying the project's label", { timeout: 200_000 }, async () => {
    const before = await command("status", 30_000);
    expect(before.lastLine, `the bench is free before the proof: ${tail(before.output)}`).toBe("INSTANCE_ABSENT");
    const child = spawn(process.execPath, [CLI, "--only", "proof"], { cwd: THE_CANDIDATE, env: { PATH: process.env.PATH, HOME: userInfo().homedir }, stdio: ["ignore", "pipe", "pipe"] });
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
      while (!/^BENCH_ON /m.test(stdout)) {
        if (ending !== undefined) throw new Error(`the CLI ended (${ending.code ?? ending.signal}) before BENCH_ON:\n${stdout}\n${tail(stderr)}`);
        if (Date.now() > deadline) throw new Error(`no BENCH_ON within 30 s:\n${stdout}`);
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      child.kill("SIGHUP");
      const bound = new Promise<never>((_resolve, reject) => setTimeout(() => reject(new Error(`the CLI did not end within 150 s of SIGHUP:\n${stdout}`)), 150_000).unref());
      const { code, signal } = await Promise.race([ended, bound]);
      const lines = stdout.split("\n").filter((line) => line !== "");
      expect({ code, signal }, `${stdout}\n${tail(stderr)}`).toEqual({ code: 129, signal: null });
      expect(lines.at(-1)).toBe("BENCH_STOPPED signal=SIGHUP step=clean-up");
      // Told in its opening, it made nothing and says no instance line; told as clean-up started, it removed what it made.
      if (lines.some((line) => line.startsWith("BENCH_RUN "))) expect(lines.at(-2)).toMatch(/^BENCH_INSTANCE removed=(INSTANCE_DOWN|INSTANCE_ABSENT) status=INSTANCE_ABSENT$/);
      else expect(lines.filter((line) => /^BENCH_(STEP|WITNESS|INSTANCE) /.test(line))).toEqual([]);
      const status = await command("status", 30_000);
      expect({ line: status.lastLine, code: status.code }, tail(status.output)).toEqual({ line: "INSTANCE_ABSENT", code: 0 });
      expect(await benchContainers(), "containers carrying the project's label").toEqual([]);
    } finally {
      if (ending === undefined) child.kill("SIGKILL");
    }
  });
});
