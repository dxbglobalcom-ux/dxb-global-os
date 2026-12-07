import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { DESTROY_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { type TheShapesRun, oneNameTwicePlanted, theShapesClosed, theShapesPlanted, whatTheFileCannotClose } from "./cases/the-third-file-on-shapes.ts";

// Piece 7b's SPEC §9.1 C1 and C2: one module, in order, on an instance made for it — it begins with `fresh` and ends
// with `down`. The instance holds the real chain's first two files; the shapes the bench does not hold are planted
// there; each shape the file cannot close stands alone in its step and fails the real chain; a function and a procedure
// of one name are planted last, to stay; then the real chain runs its third file over what is left. Each step stands
// on what the steps before it left; once one has failed, the later ones fail at once and do nothing.
//
// What C1 plants outside os — two schemas, a role, the installer's own search_path, routines in os_chain and in a
// schema of os_owner's — is not removed: the module ends with its instance, and nothing of it is alive in another
// module. What C2 plants is removed in its own step and seen gone. No case runs `alter role all …` or calls a
// function of `net`.

const step = orderedSteps();
const run: TheShapesRun = { planted: new Map() };

describe("piece 7b — the chain's third file on shapes the bench does not hold, on a fresh instance, in order", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing.
    removeTheChainRoots();
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  theShapesPlanted(step, run);
  whatTheFileCannotClose(step, run);
  oneNameTwicePlanted(step, run);
  theShapesClosed(step, run);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
