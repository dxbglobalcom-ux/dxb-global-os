import { fileURLToPath } from "node:url";
import { describe, expect, inject, it } from "vitest";
import { benchCommandFor } from "../bench/fixtures/real-bench.ts";
import standard from "../vitest.config.ts";
import day from "./day.config.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const eligible = root + "runs/on-a-fresh-instance.test.ts";

describe("piece 26b — only an explicit daytime run can ask for a copy", () => {
  it("inherits the standard root, inclusion, serial execution and CSS settings, adding only the daytime context", () => {
    expect(standard.root).toBe(root);
    expect(standard.test?.include).toEqual(["**/*.test.ts"]);
    expect(standard.test?.fileParallelism).toBe(false);
    expect(standard.test?.provide?.foundationDay).toBeUndefined();
    expect(day).toEqual({ ...standard, test: { ...standard.test, provide: { foundationDay: true } } });
    expect(benchCommandFor("fresh", standard.test?.provide?.foundationDay, eligible)).toBe("fresh");
    expect(benchCommandFor("fresh", day.test?.provide?.foundationDay, eligible)).toBe("warm");
  });

  it("maps fresh alone for real suites using the shared helper, including callers through another fixture", () => {
    for (const file of [eligible, root + "artifacts/answers-client-on-a-fresh-instance.test.ts", root + "clock/on-a-fresh-instance.test.ts"]) {
      expect(benchCommandFor("fresh", true, file)).toBe("warm");
      for (const call of ["up", "down", "status", "logins"] as const) {
        expect(benchCommandFor(call, true, file)).toBe(call);
      }
    }
  });

  it("keeps the makers, upgrades and this proof cold, even with the actual runner path and context", () => {
    const here = expect.getState().testPath;
    expect(here).toBe(root + "warm/selection.test.ts");
    expect(benchCommandFor("fresh", inject("foundationDay"), here)).toBe("fresh");
    for (const file of ["bench/instance.test.ts", "bench-command/the-whole.test.ts", "upgrade/clean.test.ts", "warm/selection.test.ts"]) {
      expect(benchCommandFor("fresh", true, root + file)).toBe("fresh");
    }
  });

  it("never resolves an unknown, missing, malformed, relative, traversing or lookalike path to a daytime test", () => {
    for (const file of [
      undefined, null, false, 1, {}, "", "runs/on-a-fresh-instance.test.ts", "/other" + eligible,
      root + "runs/unknown.test.ts", root + "runs/fixtures/instance.ts", root + "unknown/example.test.ts",
      root + "bench/../runs/on-a-fresh-instance.test.ts", root + "runs//on-a-fresh-instance.test.ts",
      root + "runs/../bench/instance.test.ts", root + "runs-copy/on-a-fresh-instance.test.ts",
      root.slice(0, -1) + "-copy/runs/on-a-fresh-instance.test.ts", eligible + "\0", eligible + ".bak",
    ]) {
      expect(benchCommandFor("fresh", true, file)).toBe("fresh");
    }
  });

  it("does not take the context or the test path from the environment, or accept a truthy impostor", () => {
    const planted = { DXB_FOUNDATION_DAY: "1", DXB_FOUNDATION_WARM: "true", foundationDay: "true", VITEST_TEST_PATH: eligible };
    const previous = Object.entries(planted).map(([name]) => [name, process.env[name]] as const);
    try {
      Object.assign(process.env, planted);
      for (const value of [undefined, false, null, 1, "true", "1", {}]) {
        expect(benchCommandFor("fresh", value, eligible)).toBe("fresh");
      }
      expect(benchCommandFor("fresh", true, undefined)).toBe("fresh");
      expect(benchCommandFor("fresh", inject("foundationDay"), expect.getState().testPath)).toBe("fresh");
    } finally {
      for (const [name, value] of previous) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
    }
  });
});
