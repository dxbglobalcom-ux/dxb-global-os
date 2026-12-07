import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { type TheReadings, theComparisonGoesRed, theFirstTwoAlone, theThirdFileChangesNothingOutside } from "./cases/the-third-file.ts";
import { theOwnersOneReachOutside } from "./cases/the-owners-reach.ts";

// Piece 7b's SPEC §5 T2.5 and piece 9's SPEC §9: one module, in order, on an instance made for it — it begins with
// `fresh` and ends with `down`. The instance first holds the real chain's first two files alone, and every routine
// outside the new side is read there with its ACL; then the third file is run on top, and the same is read again;
// then the rest of the real chain, and beside it the one reach outside the fifth file gives the owner of os. Each step
// stands on what the steps before it left; once one has failed, the later ones fail at once and do nothing. What a
// case plants it makes in a transaction it rolls back. No case runs `alter role all …` or calls a function of `net`.

const step = orderedSteps();
const readings: TheReadings = {};

describe("piece 7b — the chain's third file on a fresh instance, in order: no routine's ACL outside changed, and the owner's one reach outside", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing — and its chain roots go however the removal ends.
    try {
      await removeTheInstanceAndProveItGone(DESTROY_MS);
    } finally {
      removeTheChainRoots();
    }
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  theFirstTwoAlone(step, readings);
  theComparisonGoesRed(step, readings);
  theThirdFileChangesNothingOutside(step, readings);

  step("the real chain on top (chain up, no --root) → CHAIN_GREEN, everything it applied standing", COMMAND_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    // How many files the real chain adds is the snapshot's to count: what its fifth file reaches outside is read next.
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=\d+ standing=\d+ /);
    expect(chain.code).toBe(0);
  });

  theOwnersOneReachOutside(step);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
