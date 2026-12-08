import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { DESTROY_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { aDefinerFunctionMadeAfterTheChain } from "./cases/text-born-closed.ts";
import { clean } from "./cases/text-clean.ts";
import { theKindsThatHadNoCase } from "./cases/text-corrections-kinds.ts";
import { theLinesTheAuditsAdded } from "./cases/text-corrections-lines.ts";
import { oneDefinerLineStandsToday, theDefinerLine } from "./cases/text-definer.ts";
import { redThenEqual } from "./cases/text-red-then-equal.ts";

// Piece 7's SPEC §6 B: one module, in order, on an instance made for it — it begins with `fresh` and ends with
// `down`. Each step stands on what the steps before it left; once one has failed, the later ones fail at once and
// do nothing. Every act of B.2 is undone in its own step, and the check is equal again before the next. Piece 7b's
// SPEC §5 T2.7 and T2.8 stand among them: a definer function made after the chain, and a foreign key across the line —
// and, last, its §9.1 C3: the `definer` line of a definer routine that a `grant` line names.

const step = orderedSteps();

describe("piece 7 — the separation text on a fresh instance, in order: equal, and every act across the line seen", () => {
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

  clean(step);
  redThenEqual(step);
  theKindsThatHadNoCase(step);
  theLinesTheAuditsAdded(step);
  oneDefinerLineStandsToday(step);
  aDefinerFunctionMadeAfterTheChain(step);
  theDefinerLine(step);

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
