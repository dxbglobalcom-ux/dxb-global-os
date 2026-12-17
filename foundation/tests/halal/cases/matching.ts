import { expect } from "vitest";
import { check, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { refusal, rejected } from "../../memory/fixtures/doors.ts";
import { call, one } from "../../runs/fixtures/stage.ts";
import { writeRuling, type Term } from "../fixtures/rulings.ts";
import { still } from "../fixtures/watch.ts";

async function judge(w: Scene, ruling_at: string | null, words: string[], answer: "none" | "passed" | "asked" | "refused",
  rulings: string[] = [], terms: number[] = [], own = true) {
  const view = await still(w, () => one(w.owner, ...call("fn_screen", words, own)));
  expect(Object.keys(view)).toEqual(["answer", "ruling_at", "rulings", "terms"]);
  expect(view, words[0].slice(0, 60)).toEqual({ answer, ruling_at, rulings, terms });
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
      ["zor", "word", "refuse"], ["qun", "start", "refuse"],
      ["taz", "anywhere", "refuse"], ["vim zorla quet", "word", "refuse"],
    ]);
    for (const [word, term] of [
      ["zor", 1], ["x,zor!", 1], ["qun", 2], ["qunx", 2], ["zim qunx", 2], ["vim\nqun", 2], ["xtazy", 3],
      ["xim vim\nzorla, quet lan", 4], ["vim. Zorla quet", 4],
      ["z\ufe0fo\u20ddr", 1], ["q\u0301un", 2], ["z".repeat(200_000) + " zor", 1],
    ] as const) await judge(w, r.number, [word], "refused", [r.id], [term]);
    for (const word of ["xzor", "zorx", "xqun", "qum", "xtaxy", "vım zorla quet", "zo r"]) {
      await judge(w, r.number, [word], "passed");
    }
    await judge(w, r.number, ["vim", "zorla quet"], "passed");
    await judge(w, r.number, ["vim zorla", "quet"], "passed");
    await judge(w, r.number, ["", "zor", ""], "refused", [r.id], [1]);
  }));

  check(test, "S4 Effect before term number, ruling keys in byte order", w => untilWithdrawn(w, async () => {
    const late = await writeRuling(w.owner, "xa", [["zet", "word", "ask"], ["vot", "word", "refuse"]]);
    const mid = await writeRuling(w.owner, "x0", [["zet", "word", "ask"]]);
    const first = await writeRuling(w.owner, "x-z", [
      ["zet", "word", "ask"], ["tav", "word", "ask"], ["vol", "word", "refuse"], ["vot", "word", "refuse"],
    ]);
    await judge(w, first.number, ["tav zet"], "asked", [first.id, mid.id, late.id], [1, 1, 1]);
    await judge(w, first.number, ["zet", "vot", "vol"], "refused", [first.id, late.id], [3, 2]);
    await judge(w, first.number, ["vot zet"], "refused", [first.id, late.id], [4, 2]);
  }));

  check(test, "F3 All sixteen letter pairs in both positions and a distinct cedilla", w => untilWithdrawn(w, async () => {
    const pairs = [
      ["i", [true, false, true, true]],
      ["ı", [false, true, true, false]],
      ["I", [true, true, true, true]],
      ["İ", [true, false, true, true]],
    ] as const;
    for (const [letter, hits] of pairs) {
      const row = await writeRuling(w.owner, w.id(), [["q" + letter + "z", "word", "refuse"]]);
      for (const [i, text] of ["qiz", "qız", "qIz", "qİz"].entries()) {
        if (hits[i]) await judge(w, row.number, [text], "refused", [row.id], [1]);
        else await judge(w, row.number, [text], "passed");
      }
      const { key } = await one(w.owner, "select key from os.rulings where id=$1", [row.id]);
      await writeRuling(w.owner, key, [], { base: 1, withdraws: true });
    }
    const row = await writeRuling(w.owner, "xara", [["qşz", "word", "refuse"]]);
    await judge(w, row.number, ["qsz"], "passed");
    await judge(w, row.number, ["qS\u200b\u0327z"], "refused", [row.id], [1]);
  }));

  check(test, "F4 Capitals that compose only after lowering meet their small letters both ways", w => untilWithdrawn(w, async () => {
    for (const [upper, lower, composed, plain] of [
      ["J\u030c", "j\u030c", "ǰ", "j"], ["H\u0331", "h\u0331", "ẖ", "h"], ["T\u0308", "t\u0308", "ẗ", "t"],
    ]) {
      const row = await writeRuling(w.owner, w.id(), [
        ["za" + composed, "word", "refuse"], ["quix " + upper + "ex", "word", "ask"],
      ]);
      for (const spelling of [upper, lower, composed]) {
        await judge(w, row.number, ["za" + spelling], "refused", [row.id], [1]);
        await judge(w, row.number, ["quix " + spelling + "ex"], "asked", [row.id], [2]);
      }
      await judge(w, row.number, ["za" + plain, "quix " + plain + "ex"], "passed");
    }
  }));
}

function coverage(test: Step) {
  check(test, "S5 Each clear covers one whole place without erasing any words", w => untilWithdrawn(w, async () => {
    const hits: Term[] = [
      ["zor", "word", "refuse"], ["tor zor", "word", "refuse"], ["qen", "start", "refuse"],
      ["taz", "anywhere", "ask"], ["lar", "word", "refuse"], ["xi xa", "word", "refuse"],
      ["zaz", "anywhere", "refuse"], ["vat", "word", "refuse"],
      ["piv", "start", "refuse"], ["tox", "anywhere", "refuse"],
    ];
    const clears: Term[] = [
      ["zor nuf", "word", "clear"], ["qen", "anywhere", "clear"], ["vat qaz", "word", "clear"],
      ["ntazr", "anywhere", "clear"], ["qazaz", "anywhere", "clear"], ["pivq", "start", "clear"],
    ];
    const baseline = await writeRuling(w.owner, "vex", hits);
    const cases: [string, number, number | null][] = [
      ["zor nuf", 1, null], ["zor nuf zor nuf", 1, null],
      ["zor nuf zor", 1, 1], ["zor zor nuf", 1, 1],
      // Term 1 is covered. The lowest unsilenced refusal must win.
      ["zor nuf zim qenlu", 1, 3], ["zim qenlu", 3, 3], ["zim pivqtox", 9, null],
      ["tor zor nuf", 1, 2], ["lar zor nuf", 1, 5], ["zor nuf lar", 1, 5],
      ["qen", 3, null], ["qenlu", 3, 3], ["vntazrx", 4, null],
      ["vntazrtaz", 4, 4], ["xi vat qaz xa", 8, null], ["qazazaz", 7, 7],
      ["pivqtox", 9, null], ["pivq tox", 9, 10], ["xpivqtox", 10, 10],
    ];
    const checkTerm = (id: string, number: string, text: string, term: number) =>
      judge(w, number, [text], term === 4 ? "asked" : "refused", [id], [term]);
    for (const [text, term] of cases) await checkTerm(baseline.id, baseline.number, text, term);
    const cleared = await writeRuling(w.owner, "vex", [...hits, ...clears], { base: 1 });
    for (const [text, , term] of cases) {
      if (term === null) await judge(w, cleared.number, [text], "passed");
      else await checkTerm(cleared.id, cleared.number, text, term);
    }
    await judge(w, cleared.number, ["zor", "nuf"], "refused", [cleared.id], [1]);
    const second = await writeRuling(w.owner, "vex-z", [["zor", "word", "refuse"]]);
    await judge(w, second.number, ["zor nuf"], "refused", [second.id], [1]);
  }));

  check(test, "S6 Two partial clears never make one whole cover", w => untilWithdrawn(w, async () => {
    const hits: Term[] = [["xe xi xo", "word", "refuse"], ["xe", "word", "refuse"], ["xo", "word", "refuse"]];
    const before = await writeRuling(w.owner, "vox", hits);
    await judge(w, before.number, ["xe xi xo"], "refused", [before.id], [1]);
    const after = await writeRuling(w.owner, "vox",
      [...hits, ["xe xi", "word", "clear"], ["xi xo", "word", "clear"]], { base: 1 });
    await judge(w, after.number, ["xe xi xo"], "refused", [after.id], [1]);
  }));

  check(test, "S7 Hits and clear boundaries after two-, three- and four-byte letters", w => untilWithdrawn(w, async () => {
    const r = await writeRuling(w.owner, "vexnu", [
      ["zor", "word", "refuse"], ["qen", "start", "refuse"], ["taz", "anywhere", "ask"],
      ["zor nuf", "word", "clear"], ["qen", "anywhere", "clear"], ["tazr", "anywhere", "clear"],
    ]);
    for (const letter of ["ş", "星", "𐐨"]) {
      await judge(w, r.number, [letter + " zor nuf qen " + letter + "tazr"], "passed");
      await judge(w, r.number, [letter + " zor nuf zor"], "refused", [r.id], [1]);
      await judge(w, r.number, [letter + " qen qen" + letter], "refused", [r.id], [2]);
      await judge(w, r.number, [letter + "tazr" + letter + "taz"], "asked", [r.id], [3]);
    }
  }));

  check(test, "S8 Only capital I bridges the two small letters in a clear", w => untilWithdrawn(w, async () => {
    const hits: Term[] = [["zorit", "word", "refuse"], ["zorıt", "word", "ask"]];
    const r = await writeRuling(w.owner, "vexri", [...hits, ["zorıt nuf", "word", "clear"]]);
    await judge(w, r.number, ["zorit nuf"], "refused", [r.id], [1]);
    await judge(w, r.number, ["zorıt"], "asked", [r.id], [2]);
    for (const text of ["zorıt nuf", "zorIt nuf"]) await judge(w, r.number, [text], "passed");
    const next = await writeRuling(w.owner, "vexri", [...hits, ["zorIt nuf", "word", "clear"]], { base: 1 });
    for (const text of ["zorit nuf", "zorıt nuf", "zorIt nuf"]) await judge(w, next.number, [text], "passed");
    await judge(w, next.number, ["zorIt nuf zorıt"], "asked", [next.id], [2]);
  }));
}

export function matching(test: Step) {
  check(test, "S1 No ruling, each reach, replacement and withdrawal", w => untilWithdrawn(w, async () => {
    await judge(w, null, ["vaz"], "none");
    const a = await writeRuling(w.owner, "zix", [["vaz", "word", "ask"]], { reach: "own" });
    await judge(w, a.number, ["vaz"], "asked", [a.id], [1]);
    await judge(w, a.number, ["vaz"], "none", [], [], false);
    const b = await writeRuling(w.owner, "zix", [["rev", "word", "ask"]], { reach: "client", base: 1 });
    await judge(w, b.number, ["vaz"], "none");
    await judge(w, b.number, ["vaz"], "passed", [], [], false);
    await judge(w, b.number, ["rev"], "asked", [b.id], [1], false);
    const c = await writeRuling(w.owner, "zox", [], { reach: "own" });
    await judge(w, c.number, ["rev"], "asked", [b.id], [1], false);
    await judge(w, c.number, ["rev vaz"], "passed");
    const d = await writeRuling(w.owner, "zix", [], { withdraws: true, base: 2 });
    await judge(w, d.number, ["rev vaz"], "none", [], [], false);
    await judge(w, d.number, ["rev vaz"], "passed");
  }));

  check(test, "S2 A missing or malformed list and a missing reach", async w => {
    for (const args of [[null, true], [[], true], [[["vex"]], true], [["vex", null], true], [["vex"], null]]) {
      refusal("fn_screen", "22023", await still(w, () => rejected(w.owner, call("fn_screen", ...args))));
    }
  });
  places(test);
  coverage(test);
}
