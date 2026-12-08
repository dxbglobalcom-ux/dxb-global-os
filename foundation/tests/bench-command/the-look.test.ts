import { describe, expect, it } from "vitest";
import { AUDITOR, expectExported, theLook, type Looks, type Texts } from "./fixtures/the-package.ts";
import { A_COMPOSITE_TYPE_GROWN, FURTHER, GROWN, PLANTS, SINCE, TOGETHER, aNameWithAnEscape, type Pair, type Plant } from "./fixtures/the-plants.ts";
import { AUDITED, CLEAN, MEASURED_DIGESTS, NOTHING_OUTSIDE_SINCE, OUTSIDE_SINCE_THE_AUDITOR, digestOf, measured } from "./fixtures/the-texts.ts";

// Piece 13's SPEC §8.5 and §8.7 A.11, as §9.1 items 8 and 9 change them: `theLook(committed, looked, auditor)` — pure
// — answers the lines that break §8.5, none when the look is explained. The measured pair of 2026-12-07 (copies in
// fixtures/measured/, never the live texts), with the outside text since step 09's inventory as measured 2026-12-08
// (13-fix-measure.out), is explained; each fault of A.11's list, planted alone by one named edit
// (fixtures/the-plants.ts), is red by its own line — a line of the answer holds what the fault is; several planted
// together are each said: the look is never cut short. A name is carried as the text spells it.

const thePair = (): Pair => ({ committed: CLEAN(), looked: { ...AUDITED(), outsideSince: OUTSIDE_SINCE_THE_AUDITOR } });

/** The look of a pair, and the plain facts every answer holds: a list of one-line texts. */
function lookedAt({ committed, looked }: Pair, auditor = AUDITOR): string[] {
  const lines = theLook()(committed, looked, auditor);
  expect(Array.isArray(lines), "theLook answers a list of lines").toBe(true);
  expect(lines.filter((line) => typeof line !== "string" || line.includes("\n") || line === ""), "every answer is one line, not empty").toEqual([]);
  return lines;
}

/** Red by the plant's own line: some line of the answer holds every one of its keys. */
function expectRedBy(lines: readonly string[], plant: Plant): void {
  expect(lines.length, `the look of "${plant.name}" is red`).toBeGreaterThan(0);
  expect(lines.some((line) => plant.keys.every((key) => line.includes(key))), `a line holding ${JSON.stringify(plant.keys)} among:\n${lines.join("\n")}`).toBe(true);
}

describe("piece 13d — the last look (SPEC §8.5, §8.7 A.11, §9.1 items 8, 9)", () => {
  it("the package exports what this file uses: theLook", () => {
    expectExported(["theLook"]);
  });

  it("the measured pair is explained — the three committed texts, the three looks of 2026-12-07, the copies byte for byte as measured, and the outside text since step 09's inventory as measured — theLook answers no line", () => {
    const look = theLook();
    for (const [name, digest] of Object.entries(MEASURED_DIGESTS)) expect(digestOf(measured(name as Parameters<typeof measured>[0])), name).toBe(digest);
    const { committed, looked } = thePair();
    expect(look(committed, looked, AUDITOR)).toEqual([]);
  });

  it("the role's name is the one given: the measured pair looked at for another auditor (someone_else) is not explained — every line naming dxb_bench_auditor names another role", () => {
    const lines = lookedAt(thePair(), "someone_else");
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.some((line) => line.includes("dxb_bench_auditor"))).toBe(true);
  });

  it("the committed texts against themselves (no auditor made, nothing changed outside since the inventory) are not explained: the auditor's lines of §8.5 items 2 and 4 are owed, none missing", () => {
    const committed: Texts = CLEAN();
    const looked: Looks = { ...committed, outsideSince: NOTHING_OUTSIDE_SINCE };
    const lines = lookedAt({ committed, looked });
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.filter((line) => line.startsWith("outside-since: ")).length, "the two lines owed since the inventory, each said").toBe(2);
  });

  describe("A.11 each fault planted alone is red by its own line", () => {
    it.each(PLANTS.map((plant) => [plant.name, plant] as const))("%s", (_name, plant) => {
      expectRedBy(lookedAt(plant.edit(thePair())), plant);
    });
  });

  describe("§8.5 items 3, 5 and 6, beyond the list: each planted alone is red by its own line", () => {
    it.each(FURTHER.map((plant) => [plant.name, plant] as const))("%s", (_name, plant) => {
      expectRedBy(lookedAt(plant.edit(thePair())), plant);
    });
  });

  describe("§9.1 item 8: the outside text since step 09's inventory is exactly the form's first line and §8.5 item 4's two lines — each fault planted alone is red by its own line", () => {
    it.each(SINCE.map((plant) => [plant.name, plant] as const))("%s", (_name, plant) => {
      expectRedBy(lookedAt(plant.edit(thePair())), plant);
    });
  });

  describe("§9.1 item 9: a chain that grows", () => {
    it("a composite type grown in os (a relation line of kind c, in the committed snapshot and in the look) owes no line of the auditor's: explained", () => {
      expect(lookedAt(A_COMPOSITE_TYPE_GROWN(thePair()))).toEqual([]);
    });

    it.each(GROWN.map((plant) => [plant.name, plant] as const))("%s — red by its own line", (_name, plant) => {
      expectRedBy(lookedAt(plant.edit(thePair())), plant);
    });
  });

  it(`never cut short: ${TOGETHER.length} faults of the list planted together are each said`, () => {
    expect(TOGETHER.length).toBe(7);
    const together = TOGETHER.reduce((pair, plant) => plant.edit(pair), thePair());
    const lines = lookedAt(together);
    for (const plant of TOGETHER) expectRedBy(lines, plant);
  });

  it("a name is carried as the text spells it, never unescaped and spelled again: a relation whose name holds a backslash (written \\\\ by the form), its auditor's line spelled the same — explained", () => {
    expect(lookedAt(aNameWithAnEscape(thePair()))).toEqual([]);
  });

  it("the look reads the texts it is given, and only them: the same pair given twice answers the same, and the texts are not changed", () => {
    const pair = thePair();
    const before = JSON.stringify(pair);
    expect(lookedAt(pair)).toEqual(lookedAt(pair));
    expect(JSON.stringify(pair)).toBe(before);
  });
});
