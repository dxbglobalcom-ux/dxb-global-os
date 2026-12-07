import { afterAll, describe, expect } from "vitest";
import { orderedSteps } from "../ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../real-bench.ts";

// A module as the sixteen are (SPEC 13b §6.3.3 a): it makes an instance with `fresh`, a step before its end fails, so
// its own last step — `down` — never runs, and its afterAll ends by the helper. Run by itself by
// the-removal-proved.test.ts, as the judge runs a module; never part of the battery. The afterAll says what the
// helper's `down` answered, so that the case that runs this module sees the removal was the helper's.

const MAKE_MS = 180_000;
const DESTROY_MS = 60_000;

const step = orderedSteps();

describe("a module whose step before the end fails", () => {
  afterAll(async () => {
    const answered = await removeTheInstanceAndProveItGone(DESTROY_MS);
    console.log(`THE_MODULES_REMOVAL ${answered}`);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
  });

  step("a step before the end fails its expectation", 10_000, async () => {
    expect("what the step found", "made to fail").toBe("what the step expected");
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
