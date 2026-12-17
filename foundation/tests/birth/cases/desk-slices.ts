import { scene, screening } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { write, type Step } from "../../desk/fixtures/desk.ts";
import { asHeadline, cost, lastPage, line, open, page, read, type Reader } from "../../desk/fixtures/slice.ts";
import { accept } from "../../memory/fixtures/doors.ts";
import { one, scalar, take } from "../../runs/fixtures/stage.ts";
import { card, fillCard, longWords, master, next, olderDesk, terms, termsTitle } from "../fixtures/desk.ts";
import { opened } from "../fixtures/part-opening.ts";
import { born, deal, mail, order, own, type Scene } from "../fixtures/scene.ts";

const specTitle = "S".repeat(200);
const specBody = "🌐".repeat(8_000);
const first = (kind: string, entry: number, headline: string, body: string | null, at = 5) =>
  line(kind, at, { ordinal: 1, kind, entry, headline, body, whole: true });

async function setSpec(w: Scene, body: string) {
  expect((await w.owner.query(`update os.job_type_parts set headline=$1,body=$2
    where job_type_id=$3 and place=2`, [specTitle, body, w.type])).rowCount).toBe(1);
}

async function seedFront(w: Scene, lastBody: string) {
  const prior = await master(w, await born(w, mail(w)));
  const front = [];
  for (const kind of ["client-identity", "client-brand", "client-language", "client-likes", "client-dislikes"]) {
    const headline = kind.padEnd(200, "a"), body = kind === "client-dislikes" ? lastBody : "ç".repeat(1_000);
    await accept(w, prior.run, { kind, key: "main", headline, body });
    front.push({ kind, version: 1, origin: "inside", headline, body, whole: true });
  }
  return { front, run: prior.run };
}

async function firstSlice(w: Scene, front: Awaited<ReturnType<typeof seedFront>>["front"]) {
  await setSpec(w, specBody);
  const title = "G".repeat(200);
  const job = await born(w, { ...mail(w), deal: await deal(w), words: longWords, headline: title });
  const reader = await master(w, job);
  const text = await card(w, job, "Kept of this client: 5");
  expect(JSON.parse(text)).toEqual({ front, names: [], more: 0 });
  for (const budget of [20_000, 24_000, 400_000]) {
    const rows = await read(w, reader, 5, budget);
    expect(rows).toEqual([
      { ...first("spec", 5, specTitle, specBody), part: reader.part },
      first("card", 3, "Kept of this client: 5", text),
      budget === 400_000 ? first("brief", 1, title, longWords) : { ...first("brief", 1, title, null), whole: false },
      first("terms", 2, termsTitle, terms),
    ]);
  }
  expect(await open(w, reader, 5, 1)).toMatchObject({ headline: title, body: longWords });
  return text;
}

async function ceiling(w: Scene) {
  const { front, run } = await seedFront(w, "x");
  const sample = await one(w.owner, "select body from os.fn_client_card($1,$2)", [w.company, w.client]);
  expect(JSON.parse(sample.body)).toEqual({ front, names: [], more: 0 });
  // Measure the door's punctuation once. Versions 1, 2 and 3 occupy one character each.
  const measured = Array.from(sample.body).length;
  const last = front.pop()!;
  for (const [version, size] of [[2, 8_000], [3, 8_001]] as const) {
    const body = fillCard(measured, size);
    await accept(w, run, { kind: last.kind, key: "main", headline: last.headline, body, replaces: version - 1 }, version);
    if (size === 8_000) {
      const text = await firstSlice(w, [...front, { ...last, version, body }]);
      expect(Array.from(text)).toHaveLength(8_000);
    } else {
      const text = await card(w, await next(w), "Kept of this client: 5");
      expect(JSON.parse(text)).toEqual({
        front: [...front, { ...last, version, body: null, whole: false }], names: [], more: 0,
      });
    }
  }
}

async function pages(w: Scene) {
  const prior = await master(w, await born(w, mail(w)));
  await accept(w, prior.run, { kind: "client-brand", key: "main", headline: "Sea", body: "Blue" });
  const reader = await master(w, await next(w));
  const text = await card(w, reader.job, "Kept of this client: 1");
  expect(JSON.parse(text)).toEqual({
    front: [{ kind: "client-brand", version: 1, origin: "inside", headline: "Sea", body: "Blue", whole: true }],
    names: [], more: 0,
  });
  const termsRow = first("terms", 2, termsTitle, terms);
  const cardRow = first("card", 3, "Kept of this client: 1", text);
  const brief = first("brief", 1, "G", "Hello");
  const spec = { ...first("spec", 5, "First", "First body"), part: reader.part };
  const screen = await screening(w, reader.job);
  expect(await read(w, reader, 5)).toEqual([spec, cardRow, brief, termsRow]);
  expect(await page(w, reader, 5, "result")).toEqual(lastPage(5));
  for (const row of [termsRow, cardRow]) {
    expect(await page(w, reader, 5, row.kind)).toEqual([asHeadline(row)]);
    expect(await page(w, reader, 5, row.kind, 1)).toEqual(lastPage(5));
    expect(await open(w, reader, 5, row.entry)).toMatchObject({ kind: row.kind, headline: row.headline, body: row.body });
  }
  expect(await page(w, reader, 5, "all")).toEqual([
    asHeadline(brief), { ...asHeadline(termsRow), ordinal: 2 },
    { ...asHeadline(cardRow), ordinal: 3 }, {
      ...asHeadline(first("spec", 4, "Vellun", "Dovren")), part: screen, ordinal: 4,
    },
    { ...asHeadline(spec), ordinal: 5 },
  ]);

  const part = await opened(w, reader.job, { run: reader.run });
  const inputs = { inputs: [2, 3], places: [null, "B"], reasons: ["A", "C"] };
  expect(await write(w, reader.run, { kind: "spec", part, headline: "S", body: "H", ...inputs })).toBe(6);
  const r = { job: reader.job, part, run: await take(w, part) };
  const named = [
    { ...termsRow, desk_at: 6, section: "input", body: null, why: "A" },
    { ...cardRow, desk_at: 6, section: "input", ordinal: 2, body: null, place: "B", why: "C" },
  ];
  expect(await read(w, r, 6)).toEqual([
    { ...first("spec", 6, "S", "H", 6), part },
    { ...cardRow, desk_at: 6 }, { ...brief, desk_at: 6 }, { ...termsRow, desk_at: 6 }, ...named,
  ]);
  expect(await page(w, r, 6, "result")).toEqual(lastPage(6));
  expect(await page(w, r, 6, "input")).toEqual(named.map(asHeadline));
  expect(await open(w, r, 6, 6)).toMatchObject(inputs);
}

async function empty(w: Scene) {
  const r = await master(w, await next(w));
  const rows = await read(w, r, 5, 20_000);
  expect(rows).toEqual([
    { ...first("spec", 5, "First", "First body"), part: r.part },
    first("card", 3, "Kept of this client: 0", null),
    first("brief", 1, "G", "Hello"),
    first("terms", 2, termsTitle, terms),
  ]);
  // 4*80 + (5+10) + 22 + (1+5) + (33+135) = 531.
  expect(cost(rows)).toBe(531);
  const internal = await master(w, await born(w, { ...own(w), headline: "G", words: "Hello" }));
  const without = await read(w, internal, 4, 20_000);
  expect(without).toEqual([
    { ...first("spec", 4, "First", "First body", 4), part: internal.part },
    first("brief", 1, "G", "Hello", 4),
    first("terms", 2, termsTitle, terms, 4),
  ]);
  expect(cost(without)).toBe(429);
  expect(await page(w, internal, 4, "card")).toEqual(lastPage(4));
}

const title = (n: number) => String(n).padEnd(200, "a");

async function checks(w: Scene, r: Reader, firstNote: number) {
  for (let n = firstNote; n < firstNote + 25; n++) {
    const part = await opened(w, r.job, { run: r.run, kind: n % 2 ? "check" : "walk",
      origin: "class", rule: "proof", seat_role: w.seat });
    const run = await take(w, part);
    expect(await write(w, run, { kind: "note", part: r.part, headline: title(n) })).toBe(n);
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
  }
}

async function full(w: Scene) {
  const prior = await master(w, await born(w, mail(w)));
  await accept(w, prior.run, { kind: "client-likes", key: "main", headline: "Sea", body: "a".repeat(1_000) });
  // Room is 705. Failing to shelter either the card (102) or the terms
  // (113) lets this spec body displace an entire row.
  await setSpec(w, "🌐".repeat(807));
  const commission = await deal(w, { output: "y".repeat(1_000) });
  const r = await master(w, await born(w, { ...order(w), deal: commission, headline: title(1), words: longWords }));
  const short = "ç".repeat(705), longer = "ç".repeat(985), long = "x".repeat(1_000);
  expect(await write(w, r.run, { kind: "plan", headline: title(6), body: long })).toBe(6);
  expect(await write(w, r.run, { kind: "handover", headline: title(7) })).toBe(7);
  for (let n = 8; n <= 47; n++) {
    const body = n === 8 ? short : n === 9 ? longer : long;
    expect(await write(w, r.run, { kind: "decision", headline: title(n), body })).toBe(n);
  }
  await checks(w, r, 48);

  // With no answer, the sheltered headlines cost 66*280 + 102 + 113 = 18,695.
  // At the first decision M = (39+2+22)*280 = 17,640, over half of A.
  // With its 705 characters the walk fills 19,400 precisely. Three older notes wait.
  const decisions = Array.from({ length: 39 }, (_, i) => 9 + i);
  const newest = Array.from({ length: 22 }, (_, i) => 51 + i);
  const rows = await read(w, r, 72, 20_000);
  expect(rows.map(row => row.entry)).toEqual([5, 3, 1, 2, 8, ...decisions, 6, 7, ...newest, null]);
  expect(rows.slice(0, 4).map(row => [row.section, row.headline, row.whole, row.body])).toEqual([
    ["spec", specTitle, false, null], ["card", "Kept of this client: 1", false, null],
    ["brief", title(1), false, null], ["terms", termsTitle, false, null],
  ]);
  expect(rows[4]).toMatchObject({ section: "decision", body: short, whole: true });
  expect(rows.at(-1)).toEqual(line("check_note", 72, { left_out: 3 }));
  expect(cost(rows)).toBe(19_480); // 19,400 + one notice
  // Decision 9 now comes first. Its 985 characters would fit with only 21 protected. It is withheld,
  // leaving room for two older notes, then the newest 22.
  expect(await write(w, r.run, { kind: "decision", headline: title(73), body: long, replaces: 8 })).toBe(73);
  const more = await read(w, r, 73, 20_000);
  expect(more.map(row => row.entry)).toEqual([5, 3, 1, 2, ...decisions, 73, 6, 7, 48, 49, ...newest, null]);
  expect(more[4]).toMatchObject({ section: "decision", body: null, whole: false });
  expect(more.at(-1)).toEqual(line("check_note", 73, { left_out: 1 }));
  expect(cost(more)).toBe(19_335); // 18,695 + 2*280 + notice
  expect((await page(w, r, 73, "check_note")).map(row => row.entry)).toEqual([48, 49, 50, ...newest]);
  expect(await open(w, r, 73, 50)).toMatchObject({ kind: "note", headline: title(50) });
  expect((await open(w, r, 73, 3)).body).toBe(await card(w, r.job, "Kept of this client: 1"));
}

async function older(w: Scene) {
  const r = await olderDesk(w);
  // Two missing rows cost 160. With 40 decisions and 22 checks the two bodies
  // fit exactly: 160 + (40 + 22)*280 + 2*940 = 19,400. M exceeds A/2 at both.
  const words = "d".repeat(940);
  const decisions = Array.from({ length: 40 }, (_, i) => i + 1);
  for (const n of decisions) {
    // With only 21 sheltered notes, decision 3 could displace one more note.
    const body = n <= 2 ? words : n === 3 ? "d".repeat(280) : null;
    expect(await write(w, r.run, { kind: "decision", headline: title(n), body })).toBe(n);
  }
  await checks(w, r, 41);
  const rows = await read(w, r, 65, 20_000);
  const newest = Array.from({ length: 22 }, (_, i) => 44 + i);
  expect(rows.map(row => row.entry)).toEqual([null, null, ...decisions, ...newest, null]);
  expect(rows.slice(0, 2).map(row => row.section)).toEqual(["spec", "brief"]);
  expect(rows.slice(2, 4).map(row => row.body)).toEqual([words, words]);
  expect(rows[4]).toMatchObject({ body: null, whole: false });
  expect(rows.at(-1)).toEqual(line("check_note", 65, { left_out: 3 }));
  expect(cost(rows)).toBe(19_480);
}

export function slices(test: Step) {
  test("D8c The longest terms withheld at 20000 open by the number beside their headline", 60_000, () => scene(async w => {
    await seedFront(w, "ç".repeat(1_000));
    await setSpec(w, specBody);
    const sold = { output: "O".repeat(1_000), done: "D".repeat(1_000), measure: "M".repeat(1_000) };
    const due = "9999-12-31T23:59:59.999999Z";
    const budget = "B".repeat(200), assumptions = Array.from({ length: 20 }, (_, i) => String(i).padEnd(300, "a"));
    const job = await born(w, { ...mail(w), deal: await deal(w, { ...sold, due_at: due }),
      words: "G".repeat(2_600), budget, assumptions });
    const reader = await master(w, job);
    const rows = await read(w, reader, 5, 20_000);
    expect(rows.map(r => r.section)).toEqual(["spec", "card", "brief", "terms"]);
    expect(rows[1]).toMatchObject({ whole: true, body: expect.any(String) });
    expect(rows[2]).toMatchObject({ whole: true, body: "G".repeat(2_600) });
    expect(rows[3]).toEqual({ ...first("terms", 2, termsTitle, null), whole: false });
    expect(await page(w, reader, 5, "result")).toEqual(lastPage(5));
    const entry = await open(w, reader, 5, rows[3].entry);
    expect(entry).toMatchObject({ kind: "terms", headline: termsTitle });
    expect(JSON.parse(entry.body)).toEqual({ ...sold, value: "normal", due, budget, assumptions });
  }));

  test("D8 The longest spec and front reach the first slice beside 200000 characters at 20000", 60_000, () => scene(async w => {
    await firstSlice(w, (await seedFront(w, "ç".repeat(1_000))).front);
  }));
  test("D8b An 8000-character card reaches the first slice beside the longest spec and 8001 drops the last body",
    60_000, () => scene(ceiling));
  test("D9 Terms and card in each page, all, openings and spec inputs with recorded costs", 45_000, () => scene(pages));
  test("D10 Empty client card and absent internal card have different slices and costs", 30_000, () => scene(empty));
  test("D11 The 68 sheltered rows without an answer include exactly the newest 22 checks at the limit", 90_000, () => scene(full));
  test("D11b An older desk without card or terms shelters the newest 22 of 25 check notes", 90_000, () => scene(older));
}
