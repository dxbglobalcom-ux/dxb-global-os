import { expect } from "vitest";
import { asOwner, type Step } from "../../birth/fixtures/scene.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { call, one } from "../../runs/fixtures/stage.ts";
import { writeRuling, type Term } from "../fixtures/rulings.ts";

const dense: Term[] = [["z", "start", "refuse"], ["z q", "word", "clear"]];

function measure(terms: Term[], text: (size: number) => string, answer: "passed" | "refused", limitMs: number) {
  return () => asOwner(owner => transaction(owner, async () => {
    // Keep setup, the ruling and all measurements on one backend. The
    // fixture rolls back even if a single call hits the server timeout.
    const r = await writeRuling(owner, "zivnu", terms, { inTransaction: true });
    await owner.query("set local statement_timeout='16s'");
    const expected = answer === "refused"
      ? { answer, ruling_at: r.number, rulings: [r.id], terms: [1] }
      : { answer, ruling_at: r.number, rulings: [], terms: [] };
    async function sample(size: number, count: number) {
      const words = text(size);
      expect(words).toHaveLength(size);
      const query = call("fn_screen", [words], true);
      const times: number[] = [];
      for (let i = 0; i < count; i++) {
        const start = performance.now();
        const result = await one(owner, ...query);
        const ms = performance.now() - start;
        expect(result).toEqual(expected);
        expect(ms, size + " characters, call " + (i + 1)).toBeLessThan(limitMs);
        times.push(ms);
      }
      const median = times.slice(0, 5).sort((a, b) => a - b)[2];
      if (count === 10) expect(times[9], "tenth call vs first five (ms): " + times).toBeLessThanOrEqual(3 * median);
      return median;
    }

    const large = await sample(200_000, 10);
    const small = await sample(50_000, 5);
    expect(large, "200k vs 50k median (ms): " + [large, small]).toBeLessThanOrEqual(8 * small);
    // Break only the very last clear. A shortcut that drops the tail
    // or skips the last question would pass both all-covered timings.
    if (answer === "passed") {
      const uncovered = text(200_000).slice(0, -2) + "v ";
      const lastHit = terms.findLastIndex(term => term[2] !== "clear");
      expect(await one(owner, ...call("fn_screen", [uncovered], true))).toEqual({
        answer: terms[lastHit][2] === "ask" ? "asked" : "refused",
        ruling_at: r.number, rulings: [r.id], terms: [lastHit + 1],
      });
    }
  }));
}

export function cost(test: Step) {
  test("S9 Dense starts with only the final hit covered", 100_000,
    measure(dense, n => " " + "z ".repeat((n - 4) / 2) + "z q", "refused", 5_000));
  test("S10 Dense starts with every hit covered", 100_000,
    measure(dense, n => "z q ".repeat(n / 4), "passed", 5_000));

  const asks: Term[] = Array.from({ length: 500 }, (_, i) => ["za" + String(i).padStart(3, "0"), "word", "ask"]);
  const clears: Term[] = asks.map(([word]) => [word + " nuf", "word", "clear"]);
  const block = clears.map(([phrase]) => phrase + " ").join("");
  test("S11 Five hundred questions each silenced by its own clear", 250_000,
    measure([...asks, ...clears], n => block.repeat(n / block.length), "passed", 15_000));
}
