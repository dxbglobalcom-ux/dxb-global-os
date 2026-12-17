import { expect } from "vitest";
import { write, type Step } from "../../desk/fixtures/desk.ts";
import { asHeadline, cost, lastPage, line, open, page, read, type Reader } from "../../desk/fixtures/slice.ts";
import { accept } from "../../memory/fixtures/doors.ts";
import { one, scalar, take } from "../../runs/fixtures/stage.ts";
import { card, fillCard, longWords, master, next, olderDesk, terms, termsTitle } from "../fixtures/desk.ts";
import { opened } from "../fixtures/part-opening.ts";
import { born, deal, mail, order, own, scene, type Scene } from "../fixtures/scene.ts";

const specTitle = "S".repeat(200);
const specBody = "🌐".repeat(8_000);
const first = (kind: string, entry: number, headline: string, body: string | null, at = 4) =>
  line(kind, at, { ordinal: 1, kind, entry, headline, body, whole: true });

async function setSpec(w: Scene, body: string) {
  expect((await w.owner.query(`update os.job_type_parts set headline=$1,body=$2
    where job_type_id=$3 and place=1`, [specTitle, body, w.type])).rowCount).toBe(1);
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
    const rows = await read(w, reader, 4, budget);
    expect(rows).toEqual([
      { ...first("spec", 4, specTitle, specBody), part: reader.part },
      first("card", 3, "Kept of this client: 5", text),
      budget === 400_000 ? first("brief", 1, title, longWords) : { ...first("brief", 1, title, null), whole: false },
      first("terms", 2, termsTitle, terms),
    ]);
  }
  expect(await open(w, reader, 4, 1)).toMatchObject({ headline: title, body: longWords });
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
  const spec = { ...first("spec", 4, "First", "First body"), part: reader.part };
  expect(await read(w, reader, 4)).toEqual([spec, cardRow, brief, termsRow]);
  for (const row of [termsRow, cardRow]) {
    expect(await page(w, reader, 4, row.kind)).toEqual([asHeadline(row)]);
    expect(await page(w, reader, 4, row.kind, 1)).toEqual(lastPage(4));
    expect(await open(w, reader, 4, row.entry)).toMatchObject({ kind: row.kind, headline: row.headline, body: row.body });
  }
  expect(await page(w, reader, 4, "all")).toEqual([
    asHeadline(brief), { ...asHeadline(termsRow), ordinal: 2 },
    { ...asHeadline(cardRow), ordinal: 3 }, { ...asHeadline(spec), ordinal: 4 },
  ]);

  const part = await opened(w, reader.job, { run: reader.run });
  const inputs = { inputs: [2, 3], places: [null, "B"], reasons: ["A", "C"] };
  expect(await write(w, reader.run, { kind: "spec", part, headline: "S", body: "H", ...inputs })).toBe(5);
  const r = { job: reader.job, part, run: await take(w, part) };
  const named = [
    { ...termsRow, desk_at: 5, section: "input", body: null, why: "A" },
    { ...cardRow, desk_at: 5, section: "input", ordinal: 2, body: null, place: "B", why: "C" },
  ];
  expect(await read(w, r, 5)).toEqual([
    { ...first("spec", 5, "S", "H", 5), part },
    { ...cardRow, desk_at: 5 }, { ...brief, desk_at: 5 }, { ...termsRow, desk_at: 5 }, ...named,
  ]);
  expect(await page(w, r, 5, "input")).toEqual(named.map(asHeadline));
  expect(await open(w, r, 5, 5)).toMatchObject(inputs);
}

async function empty(w: Scene) {
  const r = await master(w, await next(w));
  const rows = await read(w, r, 4, 20_000);
  expect(rows).toEqual([
    { ...first("spec", 4, "First", "First body"), part: r.part },
    first("card", 3, "Kept of this client: 0", null),
    first("brief", 1, "G", "Hello"),
    first("terms", 2, termsTitle, terms),
  ]);
  // 4*80 + (5+10) + 22 + (1+5) + (33+135) = 531.
  expect(cost(rows)).toBe(531);
  const internal = await master(w, await born(w, { ...own(w), headline: "G", words: "Hello" }));
  const without = await read(w, internal, 3, 20_000);
  expect(without).toEqual([
    { ...first("spec", 3, "First", "First body", 3), part: internal.part },
    first("brief", 1, "G", "Hello", 3),
    first("terms", 2, termsTitle, terms, 3),
  ]);
  expect(cost(without)).toBe(429);
  expect(await page(w, internal, 3, "card")).toEqual(lastPage(3));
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
  // Room is 425. Failing to shelter either the card (102) or the terms
  // (113) lets this spec body displace an entire row.
  await setSpec(w, "🌐".repeat(527));
  const commission = await deal(w, { output: "y".repeat(1_000) });
  const r = await master(w, await born(w, { ...order(w), deal: commission, headline: title(1), words: longWords }));
  const short = "ç".repeat(425), longer = "ç".repeat(705), long = "x".repeat(1_000);
  expect(await write(w, r.run, { kind: "plan", headline: title(5), body: long })).toBe(5);
  expect(await write(w, r.run, { kind: "handover", headline: title(6) })).toBe(6);
  for (let n = 7; n <= 46; n++) {
    const body = n === 7 ? short : n === 8 ? longer : long;
    expect(await write(w, r.run, { kind: "decision", headline: title(n), body })).toBe(n);
  }
  await checks(w, r, 47);

  // The sheltered headlines cost 67*280 + 102 + 113 = 18,975.
  // At the first decision M = (39+2+23)*280 = 17,920, over half of A.
  // With its 425 characters the walk fills 19,400 precisely. Two older notes wait.
  const decisions = Array.from({ length: 39 }, (_, i) => 8 + i);
  const newest = Array.from({ length: 23 }, (_, i) => 49 + i);
  const rows = await read(w, r, 71, 20_000);
  expect(rows.map(row => row.entry)).toEqual([4, 3, 1, 2, 7, ...decisions, 5, 6, ...newest, null]);
  expect(rows.slice(0, 4).map(row => [row.section, row.headline, row.whole, row.body])).toEqual([
    ["spec", specTitle, false, null], ["card", "Kept of this client: 1", false, null],
    ["brief", title(1), false, null], ["terms", termsTitle, false, null],
  ]);
  expect(rows[4]).toMatchObject({ section: "decision", body: short, whole: true });
  expect(rows.at(-1)).toEqual(line("check_note", 71, { left_out: 2 }));
  expect(cost(rows)).toBe(19_480);
  // Decision 8 now comes first. Its 705 characters would fit with only 22 protected. It is withheld,
  // leaving room for the first older note, then the newest 23.
  expect(await write(w, r.run, { kind: "decision", headline: title(72), body: long, replaces: 7 })).toBe(72);
  const more = await read(w, r, 72, 20_000);
  expect(more.map(row => row.entry)).toEqual([4, 3, 1, 2, ...decisions, 72, 5, 6, 47, ...newest, null]);
  expect(more[4]).toMatchObject({ section: "decision", body: null, whole: false });
  expect(more.at(-1)).toEqual(line("check_note", 72, { left_out: 1 }));
  expect(cost(more)).toBe(19_335); // 18,975 + 280 + 80
  expect((await page(w, r, 72, "check_note")).map(row => row.entry)).toEqual([47, 48, ...newest]);
  expect(await open(w, r, 72, 48)).toMatchObject({ kind: "note", headline: title(48) });
  expect((await open(w, r, 72, 3)).body).toBe(await card(w, r.job, "Kept of this client: 1"));
}

async function older(w: Scene) {
  const r = await olderDesk(w);
  // Two missing rows cost 160. With 40 decisions and 23 checks the two bodies
  // fit exactly: 160 + (40 + 23)*280 + 2*800 = 19,400. M exceeds A/2 at both.
  const words = "d".repeat(800);
  const decisions = Array.from({ length: 40 }, (_, i) => i + 1);
  for (const n of decisions) {
    // With only 22 sheltered notes, decision 3 could displace one more note.
    const body = n <= 2 ? words : n === 3 ? "d".repeat(280) : null;
    expect(await write(w, r.run, { kind: "decision", headline: title(n), body })).toBe(n);
  }
  await checks(w, r, 41);
  const rows = await read(w, r, 65, 20_000);
  const newest = Array.from({ length: 23 }, (_, i) => 43 + i);
  expect(rows.map(row => row.entry)).toEqual([null, null, ...decisions, ...newest, null]);
  expect(rows.slice(0, 2).map(row => row.section)).toEqual(["spec", "brief"]);
  expect(rows.slice(2, 4).map(row => row.body)).toEqual([words, words]);
  expect(rows[4]).toMatchObject({ body: null, whole: false });
  expect(rows.at(-1)).toEqual(line("check_note", 65, { left_out: 2 }));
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
    const rows = await read(w, reader, 4, 20_000);
    expect(rows.map(r => r.section)).toEqual(["spec", "card", "brief", "terms"]);
    expect(rows[1]).toMatchObject({ whole: true, body: expect.any(String) });
    expect(rows[2]).toMatchObject({ whole: true, body: "G".repeat(2_600) });
    expect(rows[3]).toEqual({ ...first("terms", 2, termsTitle, null), whole: false });
    const entry = await open(w, reader, 4, rows[3].entry);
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
  test("D11 The 69 sheltered rows include exactly the newest 23 checks at the limit", 90_000, () => scene(full));
  test("D11b An older desk without card or terms shelters the newest 23 of 25 check notes", 90_000, () => scene(older));
}
