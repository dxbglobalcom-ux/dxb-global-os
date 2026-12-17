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

      async function sample(words: string) {
        const query = call("fn_screen", [words], true);
        const start = performance.now();
        const result = await one(owner, ...query);
        const ms = performance.now() - start;
        expect(result).toEqual({ reaches: true, ruling_at: tail.number, rulings: [dense.id, tail.id], terms: [1, 1] });
        return ms;
      }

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
      expect(median(longTimes), "200k vs 50k (ms): " + [longTimes, shortTimes]).toBeLessThanOrEqual(6 * median(shortTimes));
    })));
}
