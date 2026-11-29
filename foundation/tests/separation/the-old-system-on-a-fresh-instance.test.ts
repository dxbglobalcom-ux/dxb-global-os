import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { command, tail } from "../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { DESTROY_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { type TheMatrices, nobodyLosesNobodyGains, theMatrixBeforeTheThirdFile } from "./cases/old-system-nobody-loses.ts";
import { aWriteStillFiresTheClosedTriggers, theTwoAnswerTheOldRuntime } from "./cases/old-system-still-works.ts";
import { theOwnersOneReachOutside } from "./cases/old-system-the-owners-reach.ts";

// Piece 7b's SPEC §5 T2.5 and T2.6: one module, in order, on an instance made for it — it begins with `fresh` and
// ends with `down`. The instance first holds the real chain's first two files alone, and what every role may execute
// is read there; then the real chain is run on top and the same is read again — the old system's side of the chain's
// third file, as its roles and its own runtime find it — and, beside it, the one reach outside the fifth file gives the
// owner of os (piece 9's SPEC §9). Each step stands on what the steps before it left; once one
// has failed, the later ones fail at once and do nothing. The one grant a case plants it takes back in the same step.
// No case runs `alter role all …` or calls a function of `net`. One case writes the old system's tables — a row of
// service_role's, the alert and the broadcast its triggers make of it — and removes the three itself; the row carries
// an id of the test's own, and the identity's sequence of public.hook_violations is seen to stand where it stood.

const step = orderedSteps();
const matrices: TheMatrices = {};

describe("piece 7b — the old system on a fresh instance, in order: its definer functions closed to PUBLIC, nobody losing a call and nobody gaining one", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing.
    await command("down", DESTROY_MS).catch(() => undefined);
    removeTheChainRoots();
  }, DESTROY_MS + 10_000);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  theMatrixBeforeTheThirdFile(step, matrices);
  theTwoAnswerTheOldRuntime(step, "before the chain's third file");
  nobodyLosesNobodyGains(step, matrices);
  theOwnersOneReachOutside(step);
  theTwoAnswerTheOldRuntime(step, "T2.6 after the chain's third file, as before it");
  aWriteStillFiresTheClosedTriggers(step);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
