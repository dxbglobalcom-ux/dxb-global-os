import { expect } from "vitest";
import { move, needs, part, ready, scalar, stage, take, type Stage } from "../../runs/fixtures/stage.ts";
import { birthEntry, brief, start, write, type Step } from "../fixtures/desk.ts";
import { asHeadline, cost, line, open, page, read, type Reader, type Row } from "../fixtures/slice.ts";

async function exact(answer: Promise<Row[]>, expected: Row[], sum: number) {
  const rows = await answer;
  expect(rows).toEqual(expected);
  expect(cost(rows)).toBe(sum);
}

async function recover(w: Stage, r: Reader, row: Row) {
  const found = await page(w, r, row.desk_at, row.section, row.ordinal - 1);
  expect(found[0]).toEqual(asHeadline(row));
  expect(await open(w, r, row.desk_at, row.entry)).toMatchObject({
    kind: row.kind, headline: row.headline, body: row.body, outcome: row.outcome, stands: row.stands,
  });
}

function tail(test: Step) {
  test("S Budget H includes the later input words, with a body at the last character and one past", 30_000,
    () => stage(async (w) => {
      const owner = await start(w);
      const target = await part(w, owner.job);
      const body = "🎯".repeat(19_071);
      expect(await brief(w, owner.job, "B", body)).toBe(1);
      expect(await write(w, owner.run, { kind: "decision", headline: "D", body: "abc" })).toBe(2);
      expect(await write(w, owner.run, { kind: "spec", part: target, headline: "S", body: "ü",
        inputs: [2], places: ["p"], reasons: ["why"] })).toBe(3);
      await move(w, "part", target, "ready");
      const r = { job: owner.job, part: target, run: await take(w, target) };
      const spec = line("spec", 3, { ordinal: 1, entry: 3, kind: "spec", part: target, headline: "S", body: "ü", whole: true });
      const decision = line("decision", 3, { ordinal: 2, entry: 2, kind: "decision", headline: "D", whole: false });
      const input = line("input", 3, { ordinal: 1, entry: 2, kind: "decision", headline: "D", whole: false,
        place: "p", why: "why" });
      const first = line("brief", 3, { ordinal: 1, entry: 1, kind: "brief", headline: "B", body, whole: true });
      // A=19,400. At the brief M=81, H=81+85=166.
      // 82+81+19,071+166=19,400. No room for "abc", in either appearance.
      await exact(read(w, r, 3, 20_000), [spec, first, decision, input], 19_400);
      // 82+81+19,071+84+85=19,403. Even with room the body comes only once.
      await exact(read(w, r, 3, 400_000), [spec, first, { ...decision, body: "abc", whole: true },
        { ...input, whole: true }], 19_403);
      expect(await brief(w, owner.job, "B", body + "!", 1)).toBe(4);
      // 82+81+19,072+166=19,401. Drop the brief body. 82+81+84+85=332.
      await exact(read(w, r, 4, 20_000), [
        { ...spec, desk_at: 4 },
        { ...first, desk_at: 4, entry: 4, body: null, whole: false },
        { ...decision, desk_at: 4, body: "abc", whole: true },
        { ...input, desk_at: 4, whole: true },
      ], 332);
    }));
}

function half(test: Step) {
  test("S Odd half leaves room past a skipped headline for the shorter one behind it", 30_000,
    () => stage(async (w) => {
      const r = await start(w);
      const body = "Ş".repeat(9_540);
      expect(await brief(w, r.job, "B", body)).toBe(1);
      const items: Row[] = [];
      for (let n = 2; n <= 37; n++) {
        const headline = String(n).padEnd(n === 37 ? 100 : 200, "i");
        expect(await write(w, r.run, { kind: "open_item", headline })).toBe(n);
        items.push(line("open_item", 37, { ordinal: n, entry: n, kind: "open_item", part: r.part, headline, whole: true }));
      }
      const spec = line("spec", 37, { ordinal: 1 });
      const giver = line("brief", 37, { ordinal: 1, entry: 1, kind: "brief", headline: "B", body, whole: true });
      // A=19,401. M=0, H=35*280+180=9,980. 80+81+9,540+floor(A/2)=19,401.
      // 80+81+9,540+34*280=19,221. Skip #36, take #37. 19,221+180+80=19,481.
      await exact(read(w, r, 37, 20_001), [spec, giver, ...items.slice(0, 34), items[35],
        line("open_item", 37, { left_out: 1 })], 19_481);
      await recover(w, r, items[34]);
      // A=19,400. 80+81+9,540+9,700 misses by one. 80+81+9,980=10,141.
      await exact(read(w, r, 37, 20_000), [spec, { ...giver, body: null, whole: false }, ...items], 10_141);
    }));
}

// The same result is both a named input and the result of a direct need.
// Its first row costs 581 before the body, but the later one costs only 81.
async function crowded(w: Stage, length: number) {
  const owner = await start(w);
  const target = await part(w, owner.job);
  const needed = await ready(w, owner.job);
  const run = await take(w, needed.part);
  const body = "ç".repeat(100);
  expect(await write(w, run, { kind: "result", headline: "R", body })).toBe(1);
  expect(await write(w, run, { kind: "handover", headline: "H" })).toBe(2);
  expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
  await needs(w, owner.job, target, needed.part);
  const decisions: Row[] = [];
  for (let n = 3; n <= 42; n++) {
    const headline = String(n).padEnd(200, "d");
    expect(await write(w, owner.run, { kind: "decision", headline })).toBe(n);
    decisions.push(line("decision", 43, { ordinal: n, entry: n, kind: "decision", headline, whole: true }));
  }
  const place = "p".repeat(200), why = "w".repeat(300);
  const text = "s".repeat(length), title = "S".repeat(200);
  expect(await write(w, owner.run, { kind: "spec", part: target, headline: title, body: text,
    inputs: [1, 2], places: [place, place], reasons: [why, why] })).toBe(43);
  await move(w, "part", target, "ready");
  const r = { job: owner.job, part: target, run: await take(w, target) };
  const details = { entry: 1, kind: "result", part: needed.part, headline: "R", outcome: "done", stands: true };
  return {
    r, answer: read(w, r, 43, 20_000),
    spec: line("spec", 43, { ordinal: 1, entry: 43, kind: "spec", part: target, headline: title, body: text, whole: true }),
    rest: [line("brief", 43, { ordinal: 1 }), ...decisions],
    first: line("input", 43, { ...details, ordinal: 1, place, why, whole: true, body }),
    second: line("input", 43, { ordinal: 2, entry: 2, kind: "handover", part: needed.part, headline: "H",
      outcome: "done", place, why, whole: true }),
    last: line("result", 43, { ...details, ordinal: 1, whole: true }),
  };
}

function reserve(test: Step) {
  // A=19,400. At the spec M=80+40*280=11,280 > A/2=9,700.
  // H=M+581+581+81=12,523. These later inputs cannot reserve the spec's room.
  test("S Sheltered M leaves exactly 7840 for the spec", 30_000, () => stage(async (w) => {
    const { r, answer, spec, rest, first, second, last } = await crowded(w, 7_840);
    // 280+7,840+11,280=19,400. Two section notices cost another 160.
    await exact(answer, [spec, ...rest, line("input", 43, { left_out: 2 }), line("result", 43, { left_out: 1 })], 19_560);
    await recover(w, r, first);
    await recover(w, r, second);
    await recover(w, r, { ...last, body: first.body });
  }));
  test("S Sheltered M holds back one more character and frees the later rows", 30_000, () => stage(async (w) => {
    const { answer, spec, rest, first, second, last } = await crowded(w, 7_841);
    // 280+7,841+11,280=19,401. 280+11,280+681+581+81=12,903.
    await exact(answer, [{ ...spec, body: null, whole: false }, ...rest, first, second, last], 12_903);
  }));
  test("S An input pays for its own place and reason as well as the next input", 60_000, async () => {
    await stage(async (w) => {
      const { answer, spec, rest, first, second, last } = await crowded(w, 6_497);
      // 280+6,497+11,280+681+581+81=19,400.
      await exact(answer, [spec, ...rest, first, second, last], 19_400);
    });
    await stage(async (w) => {
      const { answer, spec, rest, first, second, last } = await crowded(w, 6_498);
      // At 19,401 with the body, give only 280+6,498+11,280+581+581+81=19,301.
      await exact(answer, [spec, ...rest, { ...first, body: null, whole: false }, second, { ...last, whole: false }], 19_301);
    });
  });
  test("S A held input body stays held when a later row has room for it", 30_000, () => stage(async (w) => {
    const { r, answer, spec, rest, first, second, last } = await crowded(w, 7_000);
    // 280+7,000+11,280=18,560. 18,560+681+662=19,903. Take just 581.
    // 259 remain, enough for 81+100. 18,560+581+80+81=19,302.
    await exact(answer, [spec, ...rest, { ...first, whole: false, body: null }, line("input", 43, { left_out: 1 }),
      { ...last, whole: false }], 19_302);
    await recover(w, r, second);
  }));
  test("S A left-out input cannot give its body in the later result row", 30_000, () => stage(async (w) => {
    const { r, answer, spec, rest, first, second, last } = await crowded(w, 7_600);
    // 280+7,600+11,280=19,160. 240 remain, enough for 81+100. 19,160+80+81=19,321.
    await exact(answer, [spec, ...rest, line("input", 43, { left_out: 2 }), { ...last, whole: false }], 19_321);
    await recover(w, r, first);
    await recover(w, r, second);
  }));
}

function newest(test: Step) {
  test("S An older check yields exactly the room of the newest twenty-two", 60_000, () => stage(async (w) => {
    const owner = await start(w);
    const target = await part(w, owner.job);
    const words = "w".repeat(1_000);
    const title = (n: number) => String(n).padEnd(200, "t");
    const put = async (n: number, kind: string, run: string, body: string | null = null) => {
      const part = kind === "spec" || kind === "note" ? target : null;
      expect(await write(w, run, { kind, headline: title(n), part, body })).toBe(n);
    };
    expect(await brief(w, owner.job, title(1), words)).toBe(1);
    await put(2, "spec", owner.run, "s");
    await put(3, "plan", owner.run, words);
    const decisions = [];
    for (let n = 4; n <= 43; n++) {
      await put(n, "decision", owner.run);
      decisions.push(line("decision", 70, { ordinal: n, entry: n, kind: "decision", headline: title(n), whole: true }));
    }
    await move(w, "part", target, "ready");
    const r = { job: owner.job, part: target, run: await take(w, target) };
    await put(44, "handover", r.run);
    expect(await birthEntry(w, owner.job, "terms", title(45), words)).toBe(45);
    expect(await birthEntry(w, owner.job, "card", title(46), words)).toBe(46);
    expect(await birthEntry(w, owner.job, "answer", title(47), words)).toBe(47);
    const notes = [];
    for (let n = 48; n <= 70; n++) {
      const from = await ready(w, owner.job, { kind: n % 2 ? "check" : "walk" });
      const run = await take(w, from.part);
      if (n === 48) {
        expect(await write(w, run, { kind: "note", part: target, headline: "!", body: "ç" })).toBe(n);
      } else {
        await put(n, "note", run);
      }
      notes.push(line("check_note", 70, { ordinal: n, entry: n, kind: "note", part: from.part,
        headline: n === 48 ? "!" : title(n), whole: true }));
      expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    }
    const before = [
      line("spec", 70, { ordinal: 1, entry: 2, kind: "spec", part: target, headline: title(2), body: "s", whole: true }),
      line("answer", 70, { ordinal: 1, entry: 47, kind: "answer", headline: title(47), whole: false }),
      line("card", 70, { ordinal: 1, entry: 46, kind: "card", headline: title(46), whole: false }),
      line("brief", 70, { ordinal: 1, entry: 1, kind: "brief", headline: title(1), whole: false }),
      line("terms", 70, { ordinal: 1, entry: 45, kind: "terms", headline: title(45), whole: false }),
      ...decisions,
      line("plan", 70, { ordinal: 1, entry: 3, kind: "plan", headline: title(3), whole: false }),
      line("handover", 70, { ordinal: 1, entry: 44, kind: "handover", part: target, headline: title(44), whole: true }),
    ];
    // Before #48: used = 47*280+1 = 13,161. M = 22*280 = 6,160.
    // 13,161+81+6,160=19,402. At 19,401 give the notice after #70: 13,161+6,160+80=19,401.
    await exact(read(w, r, 70, 20_001), [...before, ...notes.slice(1), line("check_note", 70, { left_out: 1 })], 19_401);
    await recover(w, r, { ...notes[0], body: "ç" });
    // 13,161+81+6,160=19,402 leaves no room for "ç".
    await exact(read(w, r, 70, 20_002), [...before, { ...notes[0], whole: false }, ...notes.slice(1)], 19_402);
    // 13,161+82+6,160=19,403 fits the body too.
    await exact(read(w, r, 70, 20_003), [...before, { ...notes[0], body: "ç" }, ...notes.slice(1)], 19_403);

    // Three equally costly rows compete for one slot, then two. H now
    // includes all three, so even the older check's body stays back.
    expect(await write(w, r.run, { kind: "result", headline: "R" })).toBe(71);
    expect(await write(w, r.run, { kind: "note", part: owner.part, headline: "O" })).toBe(72);
    expect(await write(w, owner.run, { kind: "note", part: r.part, headline: "N" })).toBe(73);
    const prefix = [...before, { ...notes[0], whole: false }, ...notes.slice(1)].map((x) => ({ ...x, desk_at: 73 }));
    const result = line("own_result", 73, { ordinal: 1, entry: 71, kind: "result", part: r.part,
      headline: "R", whole: true, stands: false });
    const own = line("own_note", 73, { ordinal: 72, entry: 72, kind: "note", part: owner.part,
      headline: "O", whole: true });
    const skipped = line("note", 73, { left_out: 1 });
    // 19,402 + 81 = 19,483. Two notices add 160. Another 81 admits only the outgoing note.
    await exact(read(w, r, 73, 20_083), [...prefix, result, line("own_note", 73, { left_out: 1 }), skipped], 19_643);
    await recover(w, r, own);
    await exact(read(w, r, 73, 20_164), [...prefix, result, own, skipped], 19_644);
    await recover(w, r, line("note", 73, { ordinal: 73, entry: 73, kind: "note", part: owner.part,
      headline: "N", whole: true }));
  }));
}

export function budget(test: Step) {
  tail(test);
  half(test);
  reserve(test);
  newest(test);
}
