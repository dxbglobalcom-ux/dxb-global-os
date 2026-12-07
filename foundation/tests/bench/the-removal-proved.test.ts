import { afterAll, describe, expect } from "vitest";
import { acquireHostLock } from "@dxb-foundation/bench";
import { judgeRun } from "@dxb-foundation/lock";
import { aModuleRunByItself, type ModuleRun } from "./fixtures/a-module-run-by-itself.ts";
import { orderedSteps } from "./fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, expectNothingStands, removeTheInstanceAndProveItGone, tail } from "./fixtures/real-bench.ts";

// SPEC 13b §6.3: a failed run leaves no instance — the helper that removes a module's instance and proves it gone
// (fixtures/real-bench.ts), proved: (c) with nothing standing it passes; (b) a removal refused — the host lock held by
// this process, as instance.test.ts arranges it — is thrown, naming LOCK_REFUSED; a module whose afterAll's removal
// failed is a failed module, as the lock's judge reads it (§6.3.1); and (a) a module that made an instance and failed
// a step before its end leaves none: its afterAll's helper removed it. The modules of the last two are run by a vitest
// of their own, with the judge's reporter and flags (fixtures/a-module-run-by-itself.ts). (d) is
// no-unchecked-removal.test.ts.

const MAKE_MS = 180_000;
const DESTROY_MS = 60_000;
const LOOK_MS = 30_000;
/** A module run by itself: its runner's start, and the module's own bounds. */
const A_MODULE_MS = 60_000;

const step = orderedSteps();

/** What the judge's reporter said of each case: its name, its state, and the messages of the errors on it and on its suites. */
const casesOf = (run: ModuleRun): { name: string; state: string; errorMessages: string[] }[] =>
  run.result.cases.map(({ name, state, errorMessages }) => ({ name, state, errorMessages }));

/** The lock's judge on the run, the module's cases locked as they stand: the offences it finds. */
const theJudgeOn = (run: ModuleRun, suite: string): ReturnType<typeof judgeRun> =>
  judgeRun({
    cases: run.result.cases.map(({ file, name }) => ({ file, suite: [suite], name, count: 1 })),
    protectedPaths: [],
    result: run.result,
    nonce: run.nonce,
    exitCode: run.exitCode,
  });

describe("piece 13b — a failed run leaves no instance: the module's removal, checked (SPEC 13b §6.3)", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing — proved gone.
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("it begins with nothing standing: down → exit 0, and nothing of the bench stands", DESTROY_MS + 2 * LOOK_MS, async () => {
    const down = await command("down", DESTROY_MS);
    expect(down.code, tail(down.output)).toBe(0);
    await expectNothingStands();
  });

  step("(c) no instance at all → the helper passes: its down answered INSTANCE_ABSENT, and status says INSTANCE_ABSENT", DESTROY_MS + PROVED_GONE_MS, async () => {
    expect(await removeTheInstanceAndProveItGone(DESTROY_MS)).toBe("INSTANCE_ABSENT");
    expect(await command("status", LOOK_MS)).toMatchObject({ code: 0, lastLine: "INSTANCE_ABSENT" });
  });

  step("(b) the removal refused — the host lock held by this process → the helper throws, naming LOCK_REFUSED; status still INSTANCE_ABSENT", LOOK_MS + PROVED_GONE_MS, async () => {
    const lock = acquireHostLock();
    try {
      await expect(removeTheInstanceAndProveItGone(LOOK_MS)).rejects.toThrow('the instance was not removed: down answered "LOCK_REFUSED" with exit 2');
    } finally {
      lock.release();
    }
    expect(await command("status", LOOK_MS)).toMatchObject({ code: 0, lastLine: "INSTANCE_ABSENT" });
  });

  step("a cleanup that failed is a failure of the module (§6.3.1): a module whose one case passes, run by itself while this process holds the host lock — the case passed with its afterAll's refusal on it, the module failed, and the lock's judge names the file failed", A_MODULE_MS + PROVED_GONE_MS, async () => {
    const lock = acquireHostLock();
    let run: ModuleRun;
    try {
      run = await aModuleRunByItself("every-case-passes.module.ts", A_MODULE_MS);
    } finally {
      lock.release();
    }
    expect(casesOf(run)).toEqual([
      { name: "its one case passes", state: "passed", errorMessages: [expect.stringContaining('the instance was not removed: down answered "LOCK_REFUSED" with exit 2')] },
    ]);
    expect(run.result.modules).toEqual([{ file: run.file, state: "failed", errors: 0 }]);
    expect(theJudgeOn(run, "a module whose every case passes")).toEqual([
      { kind: "file-failed", detail: run.file },
      { kind: "exit-nonzero", detail: "1" },
    ]);
  });

  step("— the same module run by itself with the host lock free: its case passed with nothing on it, the module passed, and the judge finds nothing", A_MODULE_MS + PROVED_GONE_MS, async () => {
    const run = await aModuleRunByItself("every-case-passes.module.ts", A_MODULE_MS);
    expect(casesOf(run)).toEqual([{ name: "its one case passes", state: "passed", errorMessages: [] }]);
    expect(run.result.modules).toEqual([{ file: run.file, state: "passed", errors: 0 }]);
    expect(theJudgeOn(run, "a module whose every case passes")).toEqual([]);
  });

  step("(a) a module that made an instance and failed a step before its end, run by itself: the make passed, the step failed by its own expectation, its own down never ran, nothing of its afterAll on any case — the helper there removed the instance (down said INSTANCE_DOWN) — and after it status says INSTANCE_ABSENT; nothing of the bench stands", MAKE_MS + DESTROY_MS + A_MODULE_MS + PROVED_GONE_MS + 2 * LOOK_MS, async () => {
    const run = await aModuleRunByItself("a-step-before-the-end-fails.module.ts", MAKE_MS + DESTROY_MS + A_MODULE_MS + PROVED_GONE_MS);
    expect(casesOf(run), run.output.slice(-1_500)).toEqual([
      { name: "fresh makes an instance: INSTANCE_UP", state: "passed", errorMessages: [] },
      { name: "a step before the end fails its expectation", state: "failed", errorMessages: [expect.stringContaining("made to fail")] },
      { name: "down → INSTANCE_DOWN", state: "failed", errorMessages: ['not run: the step "a step before the end fails its expectation" failed before it'] },
    ]);
    expect(run.exitCode).toBe(1);
    expect(run.output).toContain("THE_MODULES_REMOVAL INSTANCE_DOWN");
    expect(await command("status", LOOK_MS)).toMatchObject({ code: 0, lastLine: "INSTANCE_ABSENT" });
    await expectNothingStands();
  });
});
