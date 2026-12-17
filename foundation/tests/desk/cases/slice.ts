import { expect } from "vitest";
import { call, move, needs, part, ready, scalar, stage, sweep, take, tick, type Stage } from "../../runs/fixtures/stage.ts";
import { birthEntry, brief, snapshot, start, write, type Entry, type Step } from "../fixtures/desk.ts";
import { asHeadline, cost, lastPage, line, open, page, read, sections as sliceSections, type Reader, type Row } from "../fixtures/slice.ts";
import { budget } from "./budget.ts";
import { pages } from "./pages.ts";

async function begin(w: Stage, job: string, id: string): Promise<Reader> {
  await move(w, "part", id, "ready");
  return { job, part: id, run: await take(w, id) };
}

async function finish(w: Stage, run: string, outcome = "done") {
  expect(await scalar(w.engine, "run_end", run, outcome)).toBe(outcome === "broken" ? "ready" : outcome);
}

async function sections(w: Stage) {
  const owner = await start(w);
  const j = owner.job;
  const target = await part(w, j);
  const other = await part(w, j);
  const put = async (n: number, kind: string, options: Partial<Entry> = {}, run = owner.run) => {
    expect(await write(w, run, { kind, headline: "h" + n, body: "b" + n, ...options })).toBe(n);
  };
  expect(await brief(w, j, "h1", "b1")).toBe(1);
  expect(await brief(w, j, "h2", "b2", 1)).toBe(2);
  await put(3, "plan");
  await put(4, "plan", { replaces: 3 });
  await put(5, "decision");
  await put(6, "decision", { replaces: 5 });
  await put(7, "decision");
  await put(8, "decision", { replaces: 7, closes: true });
  await put(9, "open_item");
  await put(10, "open_item", { replaces: 9 });
  await put(11, "open_item");
  await put(12, "open_item", { replaces: 11, closes: true });
  await put(13, "handover");
  await put(14, "result");
  await put(15, "note", { part: target });
  await put(16, "note", { part: target, replaces: 15 });
  await put(17, "note", { part: other });
  const check = await begin(w, j, await part(w, j, { kind: "check" }));
  const walk = await begin(w, j, await part(w, j, { kind: "walk" }));
  await put(18, "note", { part: target }, check.run);
  await put(19, "note", { part: target, replaces: 18 }, check.run);
  await put(20, "note", { part: target }, walk.run);
  await put(21, "note", { part: target, replaces: 20, closes: true }, walk.run);
  await put(22, "note", { part: target }, walk.run);
  const indirect = await begin(w, j, await part(w, j));
  await put(23, "result", {}, indirect.run);
  await finish(w, indirect.run);
  const low = await part(w, j);
  const high = await part(w, j);
  expect(low < high).toBe(true);
  await needs(w, j, high, indirect.part);
  for (const [id, n] of [[high, 24], [low, 25]] as const) {
    const source = await begin(w, j, id);
    await put(n, "result", {}, source.run);
    await finish(w, source.run);
    await needs(w, j, target, id);
  }
  await put(26, "spec", { part: other });
  await put(27, "spec", { part: target, inputs: [13], places: [null], reasons: ["old"] });
  const names = { inputs: [24, 6], places: [null, "p"], reasons: ["a", "bc"] };
  await put(28, "spec", { part: target, replaces: 27, ...names });
  const r = await begin(w, j, target);
  await put(29, "handover", {}, r.run);
  await put(30, "handover", { replaces: 29 }, r.run);
  await put(31, "result", {}, r.run);
  await put(32, "result", { replaces: 31 }, r.run);
  const neighbour = await begin(w, j, await part(w, j));
  await put(33, "note", { part: target }, neighbour.run);
  await put(34, "note", { part: target, replaces: 33, closes: true }, neighbour.run);
  await put(35, "note", { part: other }, r.run);
  expect(await birthEntry(w, j, "terms", "h36", "b36")).toBe(36);
  expect(await birthEntry(w, j, "card", "h37", "b37")).toBe(37);
  expect(await birthEntry(w, j, "answer", "h38", "b38")).toBe(38);
  const full = (section: string, ordinal: number, n: number, values: Row = {}) =>
    line(section, 38, { ordinal, entry: n, kind: section, headline: "h" + n, body: "b" + n, whole: true, ...values });
  const expected = [
    full("spec", 1, 28, { part: target }),
    full("answer", 1, 38),
    full("card", 1, 37),
    full("brief", 1, 2),
    full("terms", 1, 36),
    full("decision", 6, 6),
    full("plan", 1, 4),
    full("handover", 1, 30, { part: target }),
    full("check_note", 19, 19, { kind: "note", part: check.part }),
    full("check_note", 22, 22, { kind: "note", part: walk.part }),
    full("input", 1, 24, { kind: "result", part: high, outcome: "done", stands: true, why: "a" }),
    full("input", 2, 6, { kind: "decision", body: null, place: "p", why: "bc" }),
    full("own_result", 1, 32, { kind: "result", part: target, stands: false }),
    full("own_note", 35, 35, { kind: "note", part: other }),
    full("note", 16, 16, { part: owner.part }),
    full("open_item", 10, 10, { part: owner.part }),
    full("result", 1, 25, { part: low, outcome: "done", stands: true }),
    full("result", 2, 24, { part: high, outcome: "done", stands: true, body: null }),
  ];
  // All fit. 18*80 + (4*2+14*3) headlines + (3*2+13*3) bodies + (1+1+2) input words = 1,539.
  const rows = await read(w, r, 38);
  expect(rows).toEqual(expected);
  expect(cost(rows)).toBe(1_539);
  for (const section of new Set(expected.map((x) => x.section))) {
    expect(await page(w, r, 38, section)).toEqual(expected.filter((x) => x.section === section).map(asHeadline));
  }
  expect(await open(w, r, 38, 28)).toMatchObject({ ...names, from_part: owner.part, replaces: 27, replaced_by: null });
  expect(await open(w, r, 38, 27)).toMatchObject({ inputs: [13], places: [null], reasons: ["old"], replaced_by: 28 });
  expect(await open(w, r, 38, 26)).toMatchObject({ inputs: null, places: null, reasons: null });
  expect(await open(w, r, 38, 16)).toMatchObject({ part: target, from_part: owner.part, replaces: 15 });
  expect(await open(w, r, 38, 32)).toMatchObject({ outcome: null, stands: false });
  for (const reader of [check, walk]) {
    expect((await read(w, reader, 38)).filter((x) => x.section === "open_item")).toEqual([]);
  }
}

async function oldInputs(w: Stage) {
  const owner = await start(w);
  const target = await part(w, owner.job);
  const put = (e: Entry) => write(w, owner.run, e);
  for (const e of [
    { kind: "decision", headline: "One", body: "old" }, { kind: "decision", headline: "Two", body: "past" },
    { kind: "open_item", headline: "Three", body: "past" }, { kind: "decision", headline: "Four" },
  ]) await put(e);
  const names = { inputs: [4, 3, 2, 1], places: [null, "B", "A", null], reasons: ["IV", "III", "II", "I"] };
  expect(await put({ kind: "spec", part: target, body: "Read with care", ...names })).toBe(5);
  const r = await begin(w, owner.job, target);
  expect(await put({ kind: "decision", replaces: 1 })).toBe(6);
  expect(await put({ kind: "decision", replaces: 2 })).toBe(7);
  expect(await put({ kind: "decision", replaces: 7 })).toBe(8);
  expect(await put({ kind: "open_item", replaces: 3 })).toBe(9);
  expect(await put({ kind: "open_item", replaces: 9, closes: true })).toBe(10);
  expect(await put({ kind: "decision", replaces: 4, closes: true })).toBe(11);
  const expected = [
    line("input", 11, { ordinal: 1, entry: 4, kind: "decision", headline: "Four", why: "IV", latest: 11, ended: true, whole: true }),
    line("input", 11, { ordinal: 2, entry: 3, kind: "open_item", part: owner.part, headline: "Three", place: "B", why: "III",
      latest: 10, ended: true, whole: false }),
    line("input", 11, { ordinal: 3, entry: 2, kind: "decision", headline: "Two", place: "A", why: "II",
      latest: 8, ended: false, whole: false }),
    line("input", 11, { ordinal: 4, entry: 1, kind: "decision", headline: "One", why: "I", latest: 6, ended: false, whole: false }),
  ];
  expect((await read(w, r, 11)).filter((x) => x.section === "input")).toEqual(expected);
  expect(await page(w, r, 11, "input")).toEqual(expected.map(asHeadline));
  expect(await page(w, r, 11, "input", 2)).toEqual(expected.slice(2).map(asHeadline));
  expect(await open(w, r, 11, 5)).toMatchObject(names);
  expect(await open(w, r, 11, 2)).toMatchObject({ body: "past", replaces: null, replaced_by: 7 });
  expect(await open(w, r, 11, 10)).toMatchObject({ closes: true, replaces: 9, replaced_by: null });
  expect((await page(w, r, 11, "all")).map((x) => x.entry)).toEqual([5, 6, 8]);
}

async function earlier(w: Stage, outcome: string) {
  const first = await start(w);
  expect(await write(w, first.run, { kind: "handover", headline: "Here", body: "carry" })).toBe(1);
  expect(await write(w, first.run, { kind: "result", headline: "Made", body: "work" })).toBe(2);
  if (outcome === "lost") {
    for (let look = 1; look <= 4; look++) {
      await tick(w);
      expect(await sweep(w)).toEqual(look === 4 ? { answer: "ended", run: first.run, became: "ready" }
        : { answer: "none", run: null, became: null });
    }
  } else {
    await finish(w, first.run, outcome);
    if (outcome === "done") {
      await move(w, "part", first.part, "waiting");
      await move(w, "part", first.part, "ready");
    }
  }
  const r = { ...first, run: await take(w, first.part) };
  const expected = [
    line("spec", 2, { ordinal: 1 }), line("brief", 2, { ordinal: 1 }),
    line("handover", 2, { ordinal: 1, entry: 1, kind: "handover", part: r.part, headline: "Here",
      body: "carry", whole: true, outcome }),
    line("own_result", 2, { ordinal: 1, entry: 2, kind: "result", part: r.part, headline: "Made",
      body: "work", whole: true, outcome, stands: false }),
  ];
  // 80+80+89+88=337.
  const rows = await read(w, r, 2);
  expect(rows).toEqual(expected);
  expect(cost(rows)).toBe(337);
  for (const row of expected) expect(await page(w, r, 2, row.section)).toEqual([asHeadline(row)]);
  expect(await open(w, r, 2, 1)).toMatchObject({ outcome, stands: null });
  expect(await open(w, r, 2, 2)).toMatchObject({ outcome, stands: false });
  // An input names earlier work even when its run never finished successfully.
  const target = await part(w, r.job);
  expect(await write(w, r.run, { kind: "spec", part: target, body: "Read", inputs: [2, 1],
    places: [null, null], reasons: ["product", "next"] })).toBe(3);
  const next = await begin(w, r.job, target);
  const inputs = [
    { ...expected[3], ordinal: 1, section: "input", desk_at: 3, why: "product" },
    { ...expected[2], ordinal: 2, section: "input", desk_at: 3, why: "next" },
  ];
  expect((await read(w, next, 3)).filter((x) => x.section === "input")).toEqual(inputs);
  expect(await page(w, next, 3, "input")).toEqual(inputs.map(asHeadline));
  // Finishing without a new result must not turn a broken run's words
  // into the result of a direct need.
  await finish(w, r.run);
  const child = await part(w, r.job);
  await needs(w, r.job, child, r.part);
  const dependent = await begin(w, r.job, child);
  const absent = line("result", 3, { ordinal: 1, part: r.part });
  expect((await read(w, dependent, 3)).filter((x) => x.section === "result")).toEqual([absent]);
  expect(await page(w, dependent, 3, "result")).toEqual([asHeadline(absent)]);
  expect(await open(w, dependent, 3, 2)).toMatchObject({ outcome, stands: false });
}

async function resultHistory(w: Stage) {
  const owner = await start(w);
  const maker = await begin(w, owner.job, await part(w, owner.job));
  expect(await write(w, maker.run, { kind: "result", headline: "Version one", body: "v1" })).toBe(1);
  await finish(w, maker.run);
  const target = await part(w, owner.job);
  expect(await write(w, owner.run, { kind: "spec", part: target, body: "See version one",
    inputs: [1], places: [null], reasons: ["read"] })).toBe(2);
  // Input, not a dependency. Taking work back under a direct dependent is barred by the law.
  const r = await begin(w, owner.job, target);
  const back = () => move(w, "part", maker.part, "waiting");
  const again = () => begin(w, owner.job, maker.part);
  async function versionOne(stands: boolean) {
    const row = line("input", 2, { ordinal: 1, entry: 1, kind: "result", part: maker.part, headline: "Version one",
      body: "v1", whole: true, why: "read", outcome: "done", stands });
    expect((await read(w, r, 2)).filter((x) => x.section === "input")).toEqual([row]);
    expect(await page(w, r, 2, "input")).toEqual([asHeadline(row)]);
    expect((await page(w, r, 2, "all")).filter((x) => x.kind === "result")).toEqual([{ ...asHeadline(row), why: null }]);
    expect(await open(w, r, 2, 1)).toMatchObject({ outcome: "done", stands, replaced_by: null });
  }
  await versionOne(true);
  await back();
  await versionOne(false);
  const failed = await again();
  await versionOne(false);
  await finish(w, failed.run, "failed");
  await versionOne(false);
  await back();
  await finish(w, (await again()).run);
  await versionOne(false);
  // Last run finished, but said nothing. A direct dependent gets a missing result.
  const child = await part(w, owner.job);
  await needs(w, owner.job, child, maker.part);
  const dependent = await begin(w, owner.job, child);
  const missing = line("result", 2, { ordinal: 1, part: maker.part });
  expect((await read(w, dependent, 2)).filter((x) => x.section === "result")).toEqual([missing]);
  expect(await page(w, dependent, 2, "result")).toEqual([asHeadline(missing)]);
  await finish(w, dependent.run);
  await move(w, "part", child, "waiting");
  await back();
  const last = await again();
  expect(await write(w, last.run, { kind: "result", headline: "Version two", body: "v2", replaces: 1 })).toBe(3);
  await finish(w, last.run);
  const successor = { ...dependent, run: await take(w, child) };
  const fresh = line("result", 3, { ordinal: 1, entry: 3, kind: "result", part: maker.part, headline: "Version two",
    body: "v2", whole: true, outcome: "done", stands: true });
  expect((await read(w, successor, 3)).filter((x) => x.section === "result")).toEqual([fresh]);
  expect(await page(w, successor, 3, "result")).toEqual([asHeadline(fresh)]);
  expect((await page(w, r, 3, "all")).filter((x) => x.kind === "result")).toEqual([{ ...asHeadline(fresh), ordinal: 3 }]);
  expect(await open(w, r, 3, 3)).toMatchObject({ outcome: "done", stands: true });
  expect(await open(w, r, 3, 1)).toMatchObject({ outcome: "done", stands: false, replaced_by: 3 });
  expect((await read(w, r, 3)).find((x) => x.section === "input")).toMatchObject({
    entry: 1, latest: 3, ended: false, whole: false, body: null, outcome: "done", stands: false,
  });
  const newPart = await part(w, owner.job);
  expect(await write(w, owner.run, { kind: "spec", part: newPart, body: "See version two",
    inputs: [3], places: [null], reasons: ["read"] })).toBe(4);
  const later = await begin(w, owner.job, newPart);
  const named = { ...fresh, section: "input", desk_at: 4, why: "read" };
  expect((await read(w, later, 4)).filter((x) => x.section === "input")).toEqual([named]);
  expect(await page(w, later, 4, "input")).toEqual([asHeadline(named)]);
}

async function undo(w: Stage) {
  const r = await start(w);
  // 80+80=160, zero entries and zero omissions.
  const empty = await read(w, r, 0);
  expect(empty).toEqual([line("spec", 0, { ordinal: 1 }), line("brief", 0, { ordinal: 1 })]);
  expect(cost(empty)).toBe(160);
  expect(await page(w, r, 0, "all")).toEqual(lastPage(0));
  expect(await write(w, r.run, { kind: "decision" })).toBe(1);
  for (const ask of [call("desk_open", r.run, 1), call("desk_headlines", r.run, "decision", 0),
    call("desk_read", r.run, 24_000)]) {
    const before = await snapshot(w);
    await w.engine.query("begin");
    try {
      expect((await w.engine.query(...ask)).rows.length).toBeGreaterThan(0);
      expect(await snapshot(w)).toEqual(before);
    } finally {
      await w.engine.query("rollback");
    }
    expect(await snapshot(w)).toEqual(before);
  }
}

async function isolated(w: Stage, section: string) {
  const owner = await start(w);
  const target = await part(w, owner.job);
  const words = { headline: "T", body: "B" };
  const entry = { ...words, kind: section, entry: 1, ordinal: 1, whole: true };
  const spec = line("spec", 1, { ordinal: 1 });
  const giver = line("brief", 1, { ordinal: 1 });
  let r = owner;
  let row = line(section, 1, entry);
  let expected: Row[] | undefined;
  if (section === "answer" || section === "card" || section === "terms") {
    expect(await birthEntry(w, owner.job, section, "T", "B")).toBe(1);
    expected = section === "terms" ? [spec, giver, row] : [spec, row, giver];
  } else if (section === "brief") {
    expect(await brief(w, owner.job, "T", "B")).toBe(1);
    expected = [spec, row];
  } else if (section === "spec" || section === "input") {
    const named = section === "input";
    if (named) expect(await write(w, owner.run, { ...words, kind: "handover" })).toBe(1);
    const names = named ? { inputs: [1], places: [null], reasons: ["a"] } : {};
    const at = named ? 2 : 1;
    expect(await write(w, owner.run, { ...words, kind: "spec", part: target, ...names })).toBe(at);
    r = await begin(w, owner.job, target);
    expected = [line("spec", at, { ...entry, kind: "spec", entry: at, part: target }), { ...giver, desk_at: at }];
    if (named) expected.push(line("input", 2, { ...entry, kind: "handover", part: owner.part, why: "a" }));
  } else if (section === "own_note") {
    expect(await write(w, owner.run, { ...words, kind: "note", part: target })).toBe(1);
    row = { ...row, kind: "note", part: target };
  } else if (section === "note" || section === "check_note") {
    const from = section === "note" ? owner : await begin(w, owner.job, await part(w, owner.job, { kind: "check" }));
    expect(await write(w, from.run, { ...words, kind: "note", part: target })).toBe(1);
    r = await begin(w, owner.job, target);
    row = { ...row, kind: "note", part: from.part };
  } else {
    const kind = section === "own_result" ? "result" : section;
    expect(await write(w, owner.run, { ...words, kind })).toBe(1);
    if (section === "result") {
      await finish(w, owner.run);
      await needs(w, owner.job, target, owner.part);
      r = await begin(w, owner.job, target);
      row = { ...row, part: owner.part, stands: true, outcome: "done" };
    }
    if (section === "own_result") row = { ...row, kind, part: owner.part, stands: false };
    if (section === "handover" || section === "open_item") row = { ...row, part: owner.part };
  }
  expected ??= [spec, giver, row];
  const rows = await read(w, r, section === "input" ? 2 : 1);
  expect(rows, section).toEqual(expected);
  // An input requires a spec: 82+80+83=245. A spec or brief: 82+80=162.
  // Every other single section: 80+80+82=242.
  expect(cost(rows)).toBe(section === "input" ? 245 : section === "spec" || section === "brief" ? 162 : 242);
}

export function slice(test: Step) {
  test("S Each section on its own minimal desk", 90_000, async () => {
    for (const section of sliceSections) await stage((w) => isolated(w, section));
  });
  test("S All fifteen sections in order, live lines, direct needs and inputs in spec order", 60_000, () => stage(sections));
  test("S Old inputs name their original, last successor and closure without stale bodies", 30_000, () => stage(oldInputs));
  for (const end of ["broken", "lost", "done"]) {
    test("S Handover and result after " + end + " retain their outcome", 30_000, () => stage((w) => earlier(w, end)));
  }
  test("S A result taken back keeps its outcome and loses standing everywhere", 60_000, () => stage(resultHistory));
  test("S Empty desk, empty page and rollback of each reading", 30_000, () => stage(undo));
  budget(test);
  pages(test);
}
