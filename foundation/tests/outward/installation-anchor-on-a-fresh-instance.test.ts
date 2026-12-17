import { describe, expect } from "vitest";
import { applyChain, keptOf, rowsOf } from "@dxb-foundation/chain";
import { installer } from "../birth/fixtures/scene.ts";
import { ledgerToTheInstant } from "../chain/fixtures/looking.ts";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import { migration, repeat, target } from "./fixtures/installation.ts";
import { atAnchor } from "./fixtures/installation-upgrade.ts";

describe("piece 27 — direct upgrade from the empty anchor", () => {
  const test = atAnchor();
  test("A All files after the anchor in one run, old ledger and rows retained, both passes repeat exactly", 90_000, async () => {
    const ledger = await installer(ledgerToTheInstant);
    expect(ledger).toHaveLength(8);
    const before = await rowsOf(target());
    const result = await applyChain({ root: REAL_ROOT, target: target() });
    expect(result).toMatchObject({ state: "applied", standing: 23, reference: 6 });
    if (result.state !== "applied") throw new Error("the direct upgrade failed");
    expect(result.applied).toHaveLength(16);
    expect(result.applied.at(-1)).toBe(migration);
    expect(await installer(ledgerToTheInstant)).toEqual(expect.arrayContaining([...ledger]));
    expect(keptOf(before, await rowsOf(target()))).toMatchObject({ lost: [], back: [] });
    await repeat();
  });
});
