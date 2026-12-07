// A module of the tests run by a vitest of its own, the way the lock's judge runs the battery
// (foundation/lock/src/runner.ts): the judge's own reporter and flags, and a result file named by a nonce of this run
// alone — written outside foundation/tests, where the judge's copy check finds nothing added. A case reads of the
// module what the judge would read of it (SPEC 13b §6.3.1). The modules are those of fixtures/modules/, which the
// battery's own run never takes: its config takes `*.test.ts` alone.
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { CaseResult, RunResult } from "@dxb-foundation/lock";
import { repositoryRoot } from "./real-bench.ts";

const testsRoot = fileURLToPath(new URL("../../", import.meta.url));
const RUNNER = join(testsRoot, "node_modules/vitest/vitest.mjs");
const CONFIG = fileURLToPath(new URL("./modules/vitest.config.ts", import.meta.url));
const THE_JUDGES_REPORTER = join(repositoryRoot, "foundation/lock/src/reporter.mjs");

/** The judge's reporter's result: SPEC §6's, and beside each case the messages of the errors on it and on its suites. */
export type Reported = Omit<RunResult, "cases"> & { cases: (CaseResult & { errorMessages: string[] })[] };

/** How the run ended: its module's path as the result spells it, the run's nonce, its exit code, the result, and what it printed. */
export type ModuleRun = { file: string; nonce: string; exitCode: number; result: Reported; output: string };

/** `fixtures/modules/<module>` run by itself; PATH and HOME alone in its environment, as the judge gives a run. */
export async function aModuleRunByItself(module: string, timeoutMs: number): Promise<ModuleRun> {
  const file = fileURLToPath(new URL(`./modules/${module}`, import.meta.url));
  const work = mkdtempSync(join(tmpdir(), "dxb-foundation-a-module-"));
  try {
    const nonce = randomBytes(16).toString("hex");
    mkdirSync(join(work, "result"));
    const resultPath = join(work, "result", `${nonce}.json`);
    const args = [
      RUNNER,
      "run",
      "--config",
      CONFIG,
      file,
      "--reporter=default",
      `--reporter=${THE_JUDGES_REPORTER}`,
      `--outputFile=${resultPath}`,
      "--retry=0",
      "--expect.requireAssertions",
      "--allowOnly=false",
      "--passWithNoTests=false",
    ];
    const env = { PATH: process.env.PATH, HOME: process.env.HOME, NO_COLOR: "1" };
    const ended = await new Promise<{ exitCode: number; output: string }>((resolve, reject) => {
      execFile(process.execPath, args, { cwd: testsRoot, timeout: timeoutMs, env, maxBuffer: 64 * 1024 * 1024 }, (error, stdout, stderr) => {
        const output = `${stdout}\n${stderr}`;
        if (error === null) resolve({ exitCode: 0, output });
        else if (typeof error.code === "number") resolve({ exitCode: error.code, output });
        else reject(new Error(`the module ${module} did not end by itself within ${timeoutMs} ms:\n${output.slice(-1_500)}`));
      });
    });
    return { file, nonce, ...ended, result: JSON.parse(readFileSync(resultPath, "utf8")) as Reported };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
