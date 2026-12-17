import { expect } from "vitest";
import { check, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { refusal, rejected } from "../../memory/fixtures/doors.ts";
import { call, one } from "../../runs/fixtures/stage.ts";
import { writeRuling } from "../fixtures/rulings.ts";
import { still } from "../fixtures/watch.ts";

async function judge(w: Scene, ruling_at: string | null, words: string[], reaches: boolean,
  rulings: string[] = [], terms: number[] = [], own = true) {
  const view = await still(w, () => one(w.owner, ...call("fn_screen", words, own)));
  expect(Object.keys(view)).toEqual(["reaches", "ruling_at", "rulings", "terms"]);
  expect(view, words[0].slice(0, 60)).toEqual({ reaches, ruling_at, rulings, terms });
}

// A later case sees no ruling in force. A withdrawal still advances the
// number of the reading, so the very first reading is tried before any write.
async function untilWithdrawn(w: Scene, work: () => Promise<void>) {
  try { await work(); }
  finally {
    const { rows } = await w.owner.query("select key,version from os.fn_rulings_in_force()");
    for (const { key, version } of rows) await writeRuling(w.owner, key, [], { base: version, withdraws: true });
  }
}

function places(test: Step) {
  check(test, "S3 Three match kinds at a letter and across text boundaries", w => untilWithdrawn(w, async () => {
    const r = await writeRuling(w.owner, "vexa", [
      ["zor", "word"], ["qun", "start"],
      ["taz", "anywhere"], ["vim zorla quet", "word"],
    ]);
    for (const [word, term] of [
      ["zor", 1], ["x,zor!", 1], ["qun", 2], ["qunx", 2], ["zim qunx", 2], ["vim\nqun", 2], ["xtazy", 3],
      ["xim vim\nzorla, quet lan", 4], ["vim. Zorla quet", 4],
      ["z\ufe0fo\u20ddr", 1], ["q\u0301un", 2], ["z".repeat(200_000) + " zor", 1],
    ] as const) await judge(w, r.number, [word], true, [r.id], [term]);
    for (const word of ["zox", "xzor", "zorx", "xqun", "qum", "xtaxy", "vım zorla quet", "zo r"]) {
      await judge(w, r.number, [word], true);
    }
    await judge(w, r.number, ["vim", "zorla quet"], true);
    await judge(w, r.number, ["vim zorla", "quet"], true);
    await judge(w, r.number, ["", "zor", ""], true, [r.id], [1]);
  }));

  check(test, "S4 Lowest term per ruling and every marked key in byte order", w => untilWithdrawn(w, async () => {
    const late = await writeRuling(w.owner, "xa", [["zet", "word"], ["vot", "word"]], { refuses: true });
    const mid = await writeRuling(w.owner, "x0", [["zet", "word"]]);
    const first = await writeRuling(w.owner, "x-z", [
      ["zet", "word"], ["tav", "word"], ["vol", "word"], ["vot", "word"],
    ]);
    await judge(w, first.number, ["tav zet"], true, [first.id, mid.id, late.id], [1, 1, 1]);
    await judge(w, first.number, ["vot", "vol"], true, [first.id, late.id], [3, 2]);
    await judge(w, first.number, ["vot zet"], true, [first.id, mid.id, late.id], [1, 1, 1]);
    await judge(w, first.number, ["vot", "zet", "vol"], true, [first.id, mid.id, late.id], [1, 1, 1]);
    await judge(w, first.number, ["vot vot"], true, [first.id, late.id], [4, 2]);
  }));

  check(test, "F3 All sixteen letter pairs in both positions and a distinct cedilla", w => untilWithdrawn(w, async () => {
    const pairs = [
      ["i", [true, false, true, true]],
      ["ı", [false, true, true, false]],
      ["I", [true, true, true, true]],
      ["İ", [true, false, true, true]],
    ] as const;
    for (const [letter, hits] of pairs) {
      const row = await writeRuling(w.owner, w.id(), [["q" + letter + "z", "word"]]);
      for (const [i, text] of ["qiz", "qız", "qIz", "qİz"].entries()) {
        if (hits[i]) await judge(w, row.number, [text], true, [row.id], [1]);
        else await judge(w, row.number, [text], true);
      }
      const { key } = await one(w.owner, "select key from os.rulings where id=$1", [row.id]);
      await writeRuling(w.owner, key, [], { base: 1, withdraws: true });
    }
    const row = await writeRuling(w.owner, "xara", [["qşz", "word"]]);
    await judge(w, row.number, ["qsz"], true);
    await judge(w, row.number, ["qS\u200b\u0327z"], true, [row.id], [1]);
  }));

  check(test, "F4 Capitals that compose only after lowering meet their small letters both ways", w => untilWithdrawn(w, async () => {
    for (const [upper, lower, composed, plain] of [
      ["J\u030c", "j\u030c", "ǰ", "j"], ["H\u0331", "h\u0331", "ẖ", "h"], ["T\u0308", "t\u0308", "ẗ", "t"],
    ]) {
      const row = await writeRuling(w.owner, w.id(), [
        ["za" + composed, "word"], ["quix " + upper + "ex", "word"],
      ]);
      for (const spelling of [upper, lower, composed]) {
        await judge(w, row.number, ["za" + spelling], true, [row.id], [1]);
        await judge(w, row.number, ["quix " + spelling + "ex"], true, [row.id], [2]);
      }
      await judge(w, row.number, ["za" + plain, "quix " + plain + "ex"], true);
    }
  }));
}

function boundaries(test: Step) {
  check(test, "S5 Overlapping places, shared words and shared blanks", w => untilWithdrawn(w, async () => {
    const a = await writeRuling(w.owner, "nox", [["xe xi", "word"]]);
    const b = await writeRuling(w.owner, "pix", [["xi xo", "word"]]);
    const c = await writeRuling(w.owner, "vox", [["xox", "anywhere"]]);
    const d = await writeRuling(w.owner, "zev", [["xex", "start"]]);
    await judge(w, d.number, ["xe xi xo"], true, [a.id, b.id], [1, 1]);
    await judge(w, d.number, ["xe xi xi xo"], true, [a.id, b.id], [1, 1]);
    await judge(w, d.number, ["xexox"], true, [c.id, d.id], [1, 1]);
    await judge(w, d.number, ["xexox xe xi xo"], true, [a.id, b.id, c.id, d.id], [1, 1, 1, 1]);
  }));

  check(test, "S6 Non-unit lower bounds include the first and last text", w => untilWithdrawn(w, async () => {
    const a = await writeRuling(w.owner, "vol", [["ziv", "start"]]);
    const b = await writeRuling(w.owner, "ziv", [["vol", "word"]]);
    for (const list of ["[-2:0]={zivra,qun,vol}", "[7:9]={vol,qun,zivra}"]) {
      expect(await still(w, () => one(w.owner, "select * from os.fn_screen($1::text[],false)", [list])))
        .toEqual({ reaches: true, ruling_at: b.number, rulings: [a.id, b.id], terms: [1, 1] });
    }
  }));

  check(test, "S7 Hits and boundaries after two-, three- and four-byte letters", w => untilWithdrawn(w, async () => {
    const r = await writeRuling(w.owner, "vexnu", [["zor", "word"], ["qen", "start"], ["taz", "anywhere"]]);
    for (const letter of ["ş", "星", "𐐨"]) {
      await judge(w, r.number, [letter + "zor " + letter + "qen"], true);
      await judge(w, r.number, [letter + " zor"], true, [r.id], [1]);
      await judge(w, r.number, [letter + " qen" + letter], true, [r.id], [2]);
      await judge(w, r.number, [letter + "taz" + letter], true, [r.id], [3]);
    }
  }));

  check(test, "S8 Only capital I bridges the two small letters across phrases", w => untilWithdrawn(w, async () => {
    const a = await writeRuling(w.owner, "vexra", [["zorit nuf", "word"]]);
    const b = await writeRuling(w.owner, "vexri", [["zorıt nuf", "word"]]);
    await judge(w, b.number, ["zorit nuf"], true, [a.id], [1]);
    await judge(w, b.number, ["zorıt nuf"], true, [b.id], [1]);
    await judge(w, b.number, ["zorIt nuf"], true, [a.id, b.id], [1, 1]);
    await judge(w, b.number, ["zorİt nuf"], true, [a.id], [1]);
  }));
}

export function matching(test: Step) {
  check(test, "S1 No ruling, each reach, replacement and withdrawal", w => untilWithdrawn(w, async () => {
    await judge(w, null, ["vaz"], false);
    const a = await writeRuling(w.owner, "zix", [["vaz", "word"]], { reach: "own" });
    await judge(w, a.number, ["vaz"], true, [a.id], [1]);
    await judge(w, a.number, ["vaz"], false, [], [], false);
    const b = await writeRuling(w.owner, "zix", [["rev", "word"]], { reach: "client", base: 1 });
    await judge(w, b.number, ["vaz rev"], false);
    await judge(w, b.number, ["vaz"], true, [], [], false);
    await judge(w, b.number, ["rev"], true, [b.id], [1], false);
    const c = await writeRuling(w.owner, "zox", [], { reach: "own" });
    await judge(w, c.number, ["rev"], true, [b.id], [1], false);
    await judge(w, c.number, ["rev vaz"], true);
    const d = await writeRuling(w.owner, "zix", [], { withdraws: true, base: 2 });
    await judge(w, d.number, ["rev vaz"], false, [], [], false);
    await judge(w, d.number, ["rev vaz"], true);
    const e = await writeRuling(w.owner, "zix", [["vaz", "word"]], { base: 3, refuses: true });
    await judge(w, e.number, ["rev vaz"], true, [e.id], [1]);
    await judge(w, e.number, ["rev vaz"], true, [e.id], [1], false);
    await judge(w, e.number, ["rev"], true);
  }));

  check(test, "S2 A missing or malformed list and a missing reach", async w => {
    for (const args of [[null, true], [[], true], [[["vex"]], true], [["vex", null], true], [["vex"], null]]) {
      refusal("fn_screen", "22023", await still(w, () => rejected(w.owner, call("fn_screen", ...args))));
    }
  });
  places(test);
  boundaries(test);
}
