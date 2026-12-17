import type { Client } from "pg";
import { expect } from "vitest";
import { asOwner, type Step } from "../../birth/fixtures/scene.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { call, one } from "../../runs/fixtures/stage.ts";
import { writeRuling } from "../fixtures/rulings.ts";

export function cost(test: Step) {
  test("S9 Dense starts grow at most sixfold over four times the text", 180_000, () =>
    asOwner(owner => transaction(owner, async () => {
      // Only the last word marks the second ruling. A shortcut that
      // examines just the beginning would give a misleading time.
      const dense = await writeRuling(owner, "zivnu", [["zi", "start"]], { inTransaction: true });
      const tail = await writeRuling(owner, "zor", [["qov", "word"]], { inTransaction: true });
      const small = "ziv ".repeat(12_499) + "qov ";
      const large = "ziv ".repeat(49_999) + "qov ";
      expect(small).toHaveLength(50_000);
      expect(large).toHaveLength(200_000);
      expect(await one(owner, ...call("fn_screen", ["ziv ".repeat(50_000)], true))).toEqual({
        reaches: true, ruling_at: tail.number, rulings: [dense.id], terms: [1],
      });

      const sample = sampler(owner, { reaches: true, ruling_at: tail.number, rulings: [dense.id, tail.id], terms: [1, 1] });
      await growth(sample, small, large);
    })));

  test("S9 Descending marks grow at most sixfold over four times the text", 180_000, () =>
    asOwner(owner => transaction(owner, async () => {
      const acute = await writeRuling(owner, "zivra", [["á", "word"]], { inTransaction: true });
      const marks = (n: number) => "a" + "\u0301".repeat(n) + "\u0323".repeat(n);
      // A dot below sorted ahead of the acute would yield ạ instead.
      const sample = sampler(owner, { reaches: true, ruling_at: acute.number, rulings: [acute.id], terms: [1] });

      // An unbounded sort ignores cancellation. Require both the small
      // time bound and the cut's effect on composition before scaling up.
      await sample("a" + "\u0301".repeat(30));
      await sample(marks(2_500), 40);
      // The letter and two equal runs have odd length. One trailing
      // blank makes the measured texts exactly 25,000 and 100,000.
      const small = marks(12_499) + " ";
      const large = marks(49_999) + " ";
      expect(small).toHaveLength(25_000);
      expect(large).toHaveLength(100_000);
      await growth(sample, small, large);
    })));
}

function sampler(owner: Client, expected: { reaches: boolean; ruling_at: string; rulings: string[]; terms: number[] }) {
  return async (words: string, limit?: number) => {
    const query = call("fn_screen", [words], true);
    const start = performance.now();
    const result = await one(owner, ...query);
    const ms = performance.now() - start;
    if (limit !== undefined) expect(ms, "unsafe to try longer runs").toBeLessThan(limit);
    expect(result).toEqual(expected);
    return ms;
  };
}

async function growth(sample: (words: string) => Promise<number>, small: string, large: string) {
  // Warm both sizes on one backend. Alternate their order and use
  // medians so that an isolated pause does not decide the result.
  await sample(small);
  await sample(large);
  const shortTimes: number[] = [];
  const longTimes: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (i % 2 === 0) shortTimes.push(await sample(small));
    longTimes.push(await sample(large));
    if (i % 2 === 1) shortTimes.push(await sample(small));
  }
  const median = (times: number[]) => times.sort((a, b) => a - b)[4];
  const label = large.length + " vs " + small.length + " (ms): ";
  expect(median(longTimes), label + [longTimes, shortTimes]).toBeLessThanOrEqual(6 * median(shortTimes));
}
