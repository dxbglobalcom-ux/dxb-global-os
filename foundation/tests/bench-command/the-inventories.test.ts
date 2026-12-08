import { afterAll, describe, expect, it } from "vitest";
import { inventoryOffencesOf } from "../outside/fixtures/the-outside-form.ts";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported, inLinesOf } from "./fixtures/the-package.ts";
import { expectGreen, expectRedAt, runTheCommand } from "./fixtures/the-run.ts";
import { theStep } from "./fixtures/the-steps.ts";
import { CLEAN, INVENTORY_FIRST_LINE, anInventory, linesAfterTheFirst, textOf, type Marked } from "./fixtures/the-texts.ts";
import { aThrowaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, answering, at, printing } from "./fixtures/the-world.ts";

// Piece 13's SPEC §8.6 and §8.7 A.4, A.12: whether a text is an inventory and how many of its lines are marked `in`
// is the chain's reading — `inLinesOf(text): number`, exported by @dxb-foundation/chain, throwing on a text that is no
// inventory — and the command is red at a fresh inventory with one line marked `in` (PLAN §12's first case), on each
// leg, said `in-lines=<n>`, and at a text that is no inventory, said `no-inventory`. The inventories are written here
// (fixtures/the-texts.ts) and seen to be of 6c's form first (outside/fixtures/the-outside-form.ts).

afterAll(() => removeTheRepositories());

/** An inventory with its first `row` line taken away: its `read` line no longer counts its rows — cut short, no inventory. */
function cutShort(text: string): string {
  const lines = linesAfterTheFirst(text);
  const at = lines.findIndex((line) => line.startsWith("row "));
  return textOf(INVENTORY_FIRST_LINE, [...lines.slice(0, at), ...lines.slice(at + 1)]);
}

/** Texts that are no inventory, each named. */
const NO_INVENTORY: [string, () => string][] = [
  ["the empty text", () => ""],
  ["the first line alone (no read line: no whole reading)", () => `${INVENTORY_FIRST_LINE}\n`],
  ["a snapshot's text", () => CLEAN().snapshot],
  ["an outside text", () => CLEAN().outside],
  ["an inventory cut short: a read line that does not count its rows", () => cutShort(anInventory(1))],
  ["an inventory without its final newline", () => anInventory(1).slice(0, -1)],
  ["an inventory with a line of no kind", () => textOf(INVENTORY_FIRST_LINE, [...linesAfterTheFirst(anInventory(1)), "seen something"])],
  ["an inventory whose lines are out of order", () => [INVENTORY_FIRST_LINE, ...linesAfterTheFirst(anInventory(1)).reverse()].map((line) => `${line}\n`).join("")],
  ["an inventory with a held line marked in", () => anInventory(1).replace("held out ", "held in ")],
];

describe("piece 13d — an inventory's marks (SPEC §8.6, §8.7 A.4, A.12)", () => {
  it("the names this file uses are exported: theBenchCommand, and the chain's inLinesOf", () => {
    expectExported(["theBenchCommand", "inLinesOf"]);
  });

  describe("A.12 inLinesOf", () => {
    it("a fresh inventory with none marked in — six rows, a held line, two owners and two acls, all out — answers 0: out lines are not counted", () => {
      const count = inLinesOf();
      const text = anInventory(1);
      expect(inventoryOffencesOf(text)).toEqual([]);
      expect(count(text)).toBe(0);
    });

    it.each<[string, Marked]>([
      ["a row", { row: 1 }],
      ["an owner", { owner: 1 }],
      ["an acl", { acl: 1 }],
    ])("one %s line marked in, among the out lines, answers 1", (_kind, marked) => {
      const count = inLinesOf();
      const text = anInventory(1, marked);
      expect(inventoryOffencesOf(text)).toEqual([]);
      expect(count(text)).toBe(1);
    });

    it("several marked in — three rows, two owners, one acl — answers 6; every row, owner and acl line marked in answers 10", () => {
      const count = inLinesOf();
      const several = anInventory(1, { row: 3, owner: 2, acl: 1 });
      const all = anInventory(1, { row: 6, owner: 2, acl: 2 });
      expect([inventoryOffencesOf(several), inventoryOffencesOf(all)]).toEqual([[], []]);
      expect([count(several), count(all)]).toEqual([6, 10]);
    });

    it.each(NO_INVENTORY)("%s is no inventory: inLinesOf throws", (_what, made) => {
      const count = inLinesOf();
      const text = made();
      expect(inventoryOffencesOf(text).length, "the text is no inventory by 6c's form").toBeGreaterThan(0);
      expect(() => count(text)).toThrow();
    });

    it("an inventory taken once the chain is up (the made bench's, step 09's): of 6c's form, its three rows of the chain's schemas marked in — answers 3", () => {
      const count = inLinesOf();
      const text = anInventory(1, {}, "chain-up");
      expect(inventoryOffencesOf(text)).toEqual([]);
      expect(count(text)).toBe(3);
    });
  });

  describe("§9.1 item 8: step 09's inventory must be an inventory; its lines marked in are not judged", () => {
    it("the made bench's inventory at 09, taken after the chain is up, holds three lines marked in: step 09 is ok, said by the auditor — and the whole green", async () => {
      const repository = aThrowaway();
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole" }));
      const nine = outcome.made.calls.find((call) => call.judged && call.nn === "09" && call.k === 1);
      expect(nine?.words).toEqual(["inventory"]);
      expect(inLinesOf()(nine?.ran?.stdout ?? ""), "lines marked in, in the inventory step 09 kept").toBe(3);
      expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
    });

    it("every row, owner and acl line of step 09's inventory marked in (10): still ok", async () => {
      const repository = aThrowaway();
      const script = at("09", 1, (_call, model) => {
        const text = anInventory(model.made, { row: 6, owner: 2, acl: 2 }, "chain-up");
        // What the stand-in chain's `outside --before` reads this inventory as: one taken once the chain was up.
        model.inventories.set(text, { instance: model.made, taken: "chain-up" });
        return printing(text);
      });
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script }));
      expect(outcome.ended.line, outcome.said.join("\n")).toMatch(/^BENCH_GREEN /);
    });

    it.each(NO_INVENTORY.filter(([what]) => what !== "the empty text"))("step 09's inventory: %s, exit 0 → BENCH_RED step=auditor said=no-inventory; the auditor not started", async (_what, made) => {
      const repository = aThrowaway();
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: at("09", 1, () => printing(made())) }));
      expectRedAt(outcome, "09", 1, "no-inventory");
      expect(outcome.made.calls.filter((call) => call.kind === "bench" && call.words[0] === "auditor")).toEqual([]);
    });
  });

  describe("A.4 PLAN §12's first case: a fresh inventory with a line marked in is red at its step, on each leg", () => {
    for (const nn of ["03", "17"]) {
      const { name } = theStep(nn);
      it.each<[string, Marked]>([
        ["row", { row: 1 }],
        ["owner", { owner: 1 }],
        ["acl", { acl: 1 }],
      ])(`step ${nn} ${name}: one %s line marked in → BENCH_RED step=${name} said=in-lines=1, exit 1`, async (_kind, marked) => {
        const repository = aThrowaway();
        const script = at(nn, 1, (_call, model) => printing(anInventory(model.made, marked)));
        const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script }));
        expectRedAt(outcome, nn, 1, "in-lines=1");
      });

      it(`step ${nn} ${name}: several marked in (two rows, an owner, two acls) → BENCH_RED step=${name} said=in-lines=5`, async () => {
        const repository = aThrowaway();
        const script = at(nn, 1, (_call, model) => printing(anInventory(model.made, { row: 2, owner: 1, acl: 2 })));
        const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof", script }));
        expectRedAt(outcome, nn, 1, "in-lines=5");
      });

      it.each(NO_INVENTORY.filter(([what]) => what !== "the empty text"))(`step ${nn} ${name}: %s, exit 0 → BENCH_RED step=${name} said=no-inventory`, async (_what, made) => {
        const repository = aThrowaway();
        const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: at(nn, 1, () => printing(made())) }));
        expectRedAt(outcome, nn, 1, "no-inventory");
      });

      it(`step ${nn} ${name}: nothing printed, exit 0 → BENCH_RED step=${name} (what it says of it is not pinned: §8.7 fixes both no-inventory and exit=<n>)`, async () => {
        const repository = aThrowaway();
        const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole", script: at(nn, 1, () => answering([], 0)) }));
        expectRedAt(outcome, nn, 1);
      });
    }
  });
});
