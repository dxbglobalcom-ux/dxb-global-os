import { expect } from "vitest";
import type { Step } from "../../birth/fixtures/scene.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { deny, readRules, report, seated, worker } from "../fixtures/answers.ts";
import { quoted } from "./witnesses.ts";

export function quotations(test: Step) {
  const quote = "BIRA ZORIT VEL";
  for (const [term, other] of [["zorıt", "zorit"], ["zorit", "zorıt"]]) {
    const sentence = "Bira " + other + " vel.";
    for (const [place, words, answer, mark] of [
      ["elsewhere", "Vun " + term + " lun. " + sentence, "asked", 1],
      ["absent", sentence, "asked", null],
      ["here", "Bira " + term + " vel.", "refused", 1],
    ] as const) {
      worker(test, "W28 Capital I in the quote / " + term + " " + place, async w => {
        const s = await seated(w, w.slug, { words }, [term, "word"]);
        expect((await one(w.engine, ...readRules(s))).marked).toBe(mark !== null);
        await quoted(w, s, answer, quote, [{ ruling_id: s.ruling, named: true, term: mark }]);
      });
    }
  }

  // A later verbatim match must not displace an earlier match through I.
  for (const [words, answer] of [
    ["Bira zorit vel. BIRA ZORIT VEL.", "asked"],
    ["Bira zorıt vel. Bira zorit vel.", "refused"],
  ] as const) {
    worker(test, "W29 The first matching place decides / " + answer, async w => {
      const s = await seated(w, w.slug, { words }, ["zorıt", "word"]);
      await quoted(w, s, answer, quote);
    });
  }

  worker(test, "W30 An order in capitals quoted in small letters", async w => {
    const s = await seated(w, w.slug, { words: "ZIV QUENNIT" });
    await quoted(w, s, "refused", "ziv quennit");
  });

  worker(test, "W31 An anywhere term still needs a whole run between signs", async w => {
    const run = "芙弩佐布拉特霁珂";
    const s = await seated(w, w.slug, { words: run + "，琉茉" }, ["佐布拉特", "anywhere"]);
    for (const partial of [run.slice(1), run.slice(0, -1)]) {
      await deny(w, report(s, { answer: "refuse", quote: partial }), "screen.not_in_order");
    }
    await quoted(w, s, "refused", run);
  });
}
