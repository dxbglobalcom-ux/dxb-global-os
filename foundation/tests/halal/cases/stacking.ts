import { expect } from "vitest";
import { asOwner, type Step } from "../../birth/fixtures/scene.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { before, points } from "../fixtures/vanishing.ts";

export function stacking(test: Step) {
  test("F5 Keep the first thirty marks of each run before sorting", 30_000, () => asOwner(async owner => {
    // All three are Alphabetic. The last, lowest mark would sort to
    // the front if the cut came after normalization.
    const high = "\u0345".repeat(29);
    const thirty = high + "\u0731";
    const sorted = "\u0731" + high;
    const excess = "\u0711".repeat(4);
    for (const [label, words, expected] of [
      ["thirty", "q" + thirty, "q" + sorted],
      ["thirty-one", "q" + thirty + "\u0711", "q" + sorted],
      ["through invisible", "q" + high + "\u034f\u0731" + excess, "q" + sorted],
      ["initial", thirty + excess + "q", sorted + "q"],
      ["restart", "q" + thirty + excess + "z" + thirty + excess, "q" + sorted + "z" + sorted],
      ["compose at thirty", "a" + high + "\u0301\u0323", "á" + high],
    ]) {
      expect(await one(owner, "select os.fn_screen_form($1) as form", [words]), label)
        .toEqual({ form: " " + expected + " " });
    }
  }));

  test("F6 Every scalar at the cut agrees with the server's canonical sorting", 330_000, () =>
    asOwner(owner => transaction(owner, async () => {
      await owner.query("set local statement_timeout='300s'");
      // Class 1 moves before higher marks and class 240 after lower
      // ones. Exclude an apparent move already present in c's own NFD.
      // After 30 overlays (removed at step 4), c at 31 and the visible
      // U+0711 after it both disappear iff the run continues. Even a
      // reset erased by step 4 leaves U+0711 between the digits.
      // At 29 overlays a stacking c must consume the last slot, whereas
      // a step 1 removal must leave exactly one slot for two sentinels.
      const result = await one(owner, `
        with scalars as (
          select cp, chr(cp) as c, i is not null as invisible
          from generate_series(1,1114111) cp left join unnest($1::int[]) i on i=cp
          where cp not between 55296 and 57343
        ), oracle as (
          select *, (
            (left(normalize(c,NFD),1) <> $2 and substr(normalize('a'||c||$2,NFD),2,1) = $2)
            or substr(normalize('a'||$3||c,NFD),2,1) <> $3
          ) as stacks from scalars
        )
        select count(*)::int as tested, count(*) filter(where stacks)::int as stacking,
          min(cp) filter(where (os.fn_screen_form('0'||repeat($2,30)||c||$4||'1') = ' 01 ')
            is distinct from (stacks or invisible)) as wrong_cut,
          min(cp) filter(where case
            when invisible then os.fn_screen_form('0'||repeat($2,29)||c||$4||$4||'1')
              is distinct from ' 0'||$4||'1 '
            when stacks then os.fn_screen_form('0'||repeat($2,29)||c||$4||'1')
              is distinct from os.fn_screen_form('0'||c||'1')
            else false end) as wrong_slot
        from oracle`, [points(before), "\u0334", "\u0345", "\u0711"]);
      expect(result).toEqual({ tested: 1112063, stacking: 925, wrong_cut: null, wrong_slot: null });
    })));
}
