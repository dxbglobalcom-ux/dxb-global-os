import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { aRemoval } from "./cases/a-removal.ts";
import { aRowThatStoodBeforeItsGuard } from "./cases/a-row-that-stood-before-its-guard.ts";
import { always } from "./cases/always.ts";
import { anEnd } from "./cases/an-end.ts";
import { eachFixedColumnOfTheShape } from "./cases/each-fixed-column-of-the-shape.ts";
import { eachFixedColumnOfWhoWorks } from "./cases/each-fixed-column-of-who-works.ts";
import { nobodyButTheOwner } from "./cases/nobody-but-the-owner.ts";
import { theConstraintSpeaksFirst } from "./cases/the-constraint-speaks-first.ts";
import { theGuardHungWrongly } from "./cases/the-guard-hung-wrongly.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";

// Piece 19's SPEC §5 T1.1 to T1.7, T1.9 and T1.10 — what stands fixed once it is written: db/schema/0014-what-stands-
// fixed.sql with db/functions/fn_fixed.sql, the guard os.fn_fixed() on the eight tables of decision 6, a row's end
// written once and never ahead, the six keys said again ON DELETE RESTRICT. T1.8 needs no instance
// (without-the-bench.test.ts). One module on an instance made for it: it begins with `fresh` and ends with `down`. The
// set-up — the instance, the real chain, the logins — is ordered steps: once one has failed, the later ones fail at once
// and do nothing. The cases are in order but are not steps of one another: each runs once the set-up stood, acts as the
// owner on rows it writes itself, in transactions it rolls back, and leaves nothing — so a case that fails stops no
// other, and without the piece's files each case is red by itself and says why. Every case holds what 0014 and its
// function bring and nothing of 0015, so that the directory stands on its side of the line decision 1 may cut.

const step = orderedSteps();
let theSetUpStood = false;

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 19 — what stands fixed, on a fresh instance: the guard os.fn_fixed() on the eight tables, a row's end, a row's removal and the six keys, the constraint before the guard, the guard hung wrongly, always, a row that stood before its guard, and nobody but the owner", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing.
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  step("chain up (the real chain, no --root) → CHAIN_GREEN, everything it applied standing; logins → LOGINS_SET logins=4", 3 * COMMAND_MS, async () => {
    const chain = await chainCommand([...CHAIN_UP], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    theSetUpStood = true;
  });

  eachFixedColumnOfTheShape(aCase);
  eachFixedColumnOfWhoWorks(aCase);
  anEnd(aCase);
  aRemoval(aCase);
  theConstraintSpeaksFirst(aCase);
  theGuardHungWrongly(aCase);
  always(aCase);
  aRowThatStoodBeforeItsGuard(aCase);
  nobodyButTheOwner(aCase);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
