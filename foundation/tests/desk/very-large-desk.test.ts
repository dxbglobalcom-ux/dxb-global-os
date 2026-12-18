import { describe, expect } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { call, move, needs, one, part, ready, scalar, stage, take, type Stage } from "../runs/fixtures/stage.ts";
import { birthEntry, brief, start, write, type Entry } from "./fixtures/desk.ts";
import { asHeadline, cost, lastPage, line, open, page, read, reviewedRows, sections, type Reader, type Row } from "./fixtures/slice.ts";

const text = (label: string, size: number) => label.padEnd(size, "ç");
type Target = { part: string; size: number; rows: Row[] };

// Expected rows come from the work we gave, never by asking the desk what stands.
// Record the entry number independently. Stamp the current desk_at at read time.
async function grow(w: Stage) {
  const owner = await start(w);
  const job = owner.job;
  const targets: Target[] = [];
  for (const size of [0, 1, 8_000]) targets.push({ part: await part(w, job), size, rows: [] });
  const shared: Row[] = [];
  let at = 0;
  async function put(run: string, e: Entry, size: number) {
    const n = ++at;
    const headline = text(e.kind + n, 200);
    const body = size === 1 ? "ş" : text("body" + n, size);
    expect(await write(w, run, { ...e, headline, body })).toBe(n);
    return { kind: e.kind, entry: n, headline, body, whole: true };
  }
  async function decision() {
    const words = await put(owner.run, { kind: "decision" }, 1_000);
    shared.push(line("decision", 0, { ...words, ordinal: words.entry }));
  }
  await decision();
  const headline = text("Brief", 200), body = text("Given", 64_000);
  expect(await brief(w, job, headline, body)).toBe(++at);
  shared.push(line("brief", 0, { ordinal: 1, entry: 2, kind: "brief", headline, body, whole: true }));
  for (const kind of ["terms", "card", "answer"] as const) {
    const headline = text(kind, 200), body = text(kind, 8_000);
    expect(await birthEntry(w, job, kind, headline, body)).toBe(++at);
    shared.push(line(kind, 0, { ordinal: 1, entry: at, kind, headline, body, whole: true }));
  }
  let plan = await put(owner.run, { kind: "plan" }, 16_000);
  for (let i = 0; i < 200; i++) plan = await put(owner.run, { kind: "plan", replaces: plan.entry }, 16_000);
  shared.push(line("plan", 0, { ...plan, ordinal: 1 }));
  for (let i = 1; i < 40; i++) await decision();

  // The ids go up. Write and attach these parts in reverse so a sort by
  // result number, completion time or attachment order cannot stand in for id.
  const ids: string[] = [];
  for (let i = 1; i <= 500; i++) ids.push(await part(w, job));
  expect(ids).toEqual([...ids].sort());
  const inputs: Row[] = [];
  for (let i = 499; i >= 0; i--) {
    const id = ids[i];
    if (i < 20) {
      const source = i === 0 ? { kind: "handover" } : { kind: "spec", part: id };
      const words = await put(owner.run, source, 8_000);
      inputs.unshift(line("input", 0, { ...words, ordinal: i + 1, part: i === 0 ? owner.part : id,
        place: text("where" + i, 200), why: text("why" + i, 300) }));
    }
    await move(w, "part", id, "ready");
    const run = await take(w, id);
    const result = i % 2 === 0 ? { ...await put(run, { kind: "result" }, 2_000), outcome: "done", stands: true } : {};
    shared.unshift(line("result", 0, { ...result, ordinal: i + 1, part: id }));
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    for (const target of targets) await needs(w, job, target.part, id);
  }
  const item = await put(owner.run, { kind: "open_item" }, 1_000);
  shared.push(line("open_item", 0, { ...item, ordinal: item.entry, part: owner.part }));
  const readers = [];
  for (const target of targets) {
    const id = target.part;
    if (target.size === 0) {
      target.rows.push(line("spec", 0, { ordinal: 1 }));
    } else {
      const spec = await put(owner.run, { kind: "spec", part: id, inputs: inputs.map((x) => x.entry),
        places: inputs.map((x) => x.place), reasons: inputs.map((x) => x.why) }, target.size);
      target.rows.push(line("spec", 0, { ...spec, ordinal: 1, part: id }), ...inputs);
    }
    await move(w, "part", id, "ready");
    const run = await take(w, id);
    const handover = await put(run, { kind: "handover" }, 8_000);
    const own = await put(run, { kind: "result" }, 2_000);
    const note = await put(run, { kind: "note", part: owner.part }, 4_000);
    target.rows.push(line("own_note", 0, { ...note, ordinal: note.entry, part: owner.part }));
    target.rows.push(line("handover", 0, { ...handover, ordinal: 1, part: id }),
      line("own_result", 0, { ...own, ordinal: 1, part: id, stands: false }));
    readers.push({ ...target, job, run });
  }
  // Both specs named the owner's handover while it stood. Keep its original
  // body for the opening, but no slice may give it after replacement.
  const replacement = await put(owner.run, { kind: "handover", replaces: inputs[0].entry }, 8_000);
  Object.assign(inputs[0], { latest: replacement.entry, ended: false, whole: false });
  async function note(kind: string) {
    const sender = await ready(w, job, { kind });
    const run = await take(w, sender.part);
    for (const target of targets) {
      const words = await put(run, { kind: "note", part: target.part }, 4_000);
      target.rows.push(line(kind === "work" ? "note" : "check_note", 0,
        { ...words, ordinal: words.entry, part: sender.part }));
    }
    expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
  }
  for (let i = 0; i < 50; i++) await note("work");
  let checks = 0;
  return { readers, shared, async upTo(count: number) {
    while (checks < count) await note(++checks % 2 ? "check" : "walk");
    return at;
  } };
}

function checkAnswer(rows: Row[], expected: Map<string, Row[]>, at: number, budget: number,
  omitted: Set<number>, size: number) {
  let index = 0;
  let left = 0;
  for (const [section, full] of expected) {
    const given = rows.filter((x) => x.section === section);
    const handed = given.filter((x) => x.left_out == null);
    const count = full.length - handed.length;
    expect(count, section).toBeGreaterThanOrEqual(0);
    left += count;
    const ordinals = new Set(handed.map((x) => x.ordinal));
    const selected = full.filter((x) => ordinals.has(x.ordinal));
    // Duplicates, wrong order, extra columns and omitted notices all fail.
    expect(selected, section).toHaveLength(handed.length);
    for (const expectedRow of selected) {
      const row = rows[index++];
      const withheld = expectedRow.latest !== null || (expectedRow.body !== null && row?.body === null);
      expect(row, section).toEqual(withheld ? { ...expectedRow, body: null, whole: false } : expectedRow);
    }
    if (count > 0) expect(rows[index++]).toEqual(line(section, at, { left_out: count }));
    if (["spec", "answer", "card", "brief", "terms", "decision", "plan", "handover"].includes(section)) expect(count, section).toBe(0);
    if (section === "check_note") {
      for (const row of full.slice(-22)) expect(ordinals.has(row.ordinal), "newest " + row.entry).toBe(true);
      // 47 headings including answer, terms and card, plus 22 sheltered notes.
      // 69 * 280 = 19,320 leaves 80. None of the first eight can take a later note's place.
      // Missing spec costs 80, saving 200. Then precisely one older note fits.
      if (full.length === 30 && budget === 20_000) expect(count).toBe(size ? 8 : 7);
    }
    for (const row of full) if (!ordinals.has(row.ordinal) && row.entry !== null) omitted.add(row.entry);
  }
  expect(index).toBe(rows.length);
  expect(rows.reduce((sum, row) => sum + (row.left_out ?? 0), 0)).toBe(left);
  expect(cost(rows)).toBeLessThanOrEqual(budget);
  // At most 380*280 + 20*780 + 250*80 = 142,000 without bodies.
  // Under half of A, so the walk always reserves every later headline here.
  if (budget === 400_000) expect(left).toBe(0);
  if (size === 1 || (size === 8_000 && budget === 400_000)) expect(rows[0].whole).toBe(true);
  if (size === 8_000 && budget === 20_000) expect(rows[0].whole).toBe(false);
  return left;
}

async function recover(w: Stage, r: Reader, at: number, expected: Map<string, Row[]>, omitted: Set<number>) {
  // At this unchanged desk, one page walk covers all three budgets. Match every
  // row including absent results, and open the union of all omitted entries.
  for (const [section, full] of expected) {
    let after = 0;
    for (let start = 0; start < full.length; start += 50) {
      const found = await page(w, r, at, section, after);
      const group = full.slice(start, start + 50);
      expect(found, section).toEqual(group.map(asHeadline));
      for (const row of group) {
        if (row.entry == null || !omitted.delete(row.entry)) continue;
        const entry = await open(w, r, at, row.entry);
        expect(entry).toMatchObject({ kind: row.kind, headline: row.headline, body: row.body,
          outcome: row.outcome, stands: row.stands });
        if (row.latest !== null) expect(entry.replaced_by).toBe(row.latest);
      }
      after = found.at(-1)!.ordinal;
    }
    expect(await page(w, r, at, section, after)).toEqual(lastPage(at));
  }
  expect(omitted.size).toBe(0);
}

// A generic plan sees an average desk. Give it many small desks alongside
// one long history of corrections, as in piece 24's scale trial. No other
// job has a part to claim. All rows stay on this file's disposable instance.
async function longHistory(w: Stage, reader: Reader) {
  const at = 200_000, live = 100;
  const small = await w.owner.query(`
    with desks as (
      insert into os.jobs (id, company_id, came_through, giver_id, owner_id, value_tier, priority, status)
      select gen_random_uuid(), $1, 'ceo', $2, $3, 'normal', 0, 'received' from generate_series(1, 20000)
      returning id, giver_id
    )
    insert into os.desk_entries (job_id, number, request_id, kind, actor_id, closes, headline, body, written_at)
    select id, 1, gen_random_uuid(), 'brief', giver_id, false, 'Brief', 'Begin', now() from desks`,
    [w.company, w.giver, w.worker]);
  expect(small.rowCount).toBe(20_000);
  const batch = 10_000;
  for (let end = batch; end <= at; end += batch) {
    const added = await w.owner.query(`
      insert into os.desk_entries (job_id, number, request_id, kind, run_id, from_part_id, actor_id,
                                    replaces, closes, headline, written_at)
      select $1, n, gen_random_uuid(), 'open_item', $2, $3, $4,
             case when n > $5::integer then n - $5 end, false, 'Item ' || n, now()
        from generate_series($6::integer, $7::integer) n`,
      [reader.job, reader.run, reader.part, w.worker, live, end - batch + 1, end]);
    expect(added.rowCount).toBe(batch);
  }
  await w.owner.query("analyze os.desk_entries");
  const items = Array.from({ length: live }, (_, i) => {
    const entry = at - live + i + 1;
    return line("open_item", at, { ordinal: entry, entry, kind: "open_item", part: reader.part,
      headline: "Item " + entry, whole: true });
  });
  return { at, items };
}

describe("piece 22 — a very large desk", () => instance((test) => {
  test("S Five hundred needs, three spec sizes, 20 to 30 checks and every omission recovered", 420_000,
    () => stage(async (w) => {
      const desk = await grow(w);
      for (const count of [20, 22, 23, 25, 30]) {
        const at = await desk.upTo(count);
        for (const r of desk.readers) {
          const rows: Row[] = [...r.rows, ...desk.shared].map((x) => ({ ...x, desk_at: at }));
          const expected = new Map(sections.map((s) => [s, rows.filter((x) => x.section === s)]));
          expect([...expected.values()].map((list) => list.length))
            .toEqual([1, 1, 1, 1, 1, 40, 1, 1, count, r.size ? 20 : 0, 1, 1, 50, 1, 500]);
          expect(expected.get("result")!.filter((x) => x.entry === null)).toHaveLength(250);
          if (count === 20) {
            const brief = expected.get("brief")![0];
            expect(await open(w, r, at, brief.entry)).toMatchObject({ body: brief.body });
            if (r.size) {
              const inputs = expected.get("input")!;
              const spec = expected.get("spec")![0];
              expect(await open(w, r, at, spec.entry)).toMatchObject({ body: spec.body,
                inputs: inputs.map((x) => x.entry), places: inputs.map((x) => x.place), reasons: inputs.map((x) => x.why) });
            }
          }
          const omitted = new Set<number>();
          for (const budget of [20_000, 24_000, 400_000]) {
            const answer = await read(w, r, at, budget);
            const left = checkAnswer(answer, expected, at, budget, omitted, r.size);
            if (budget === 20_000) expect(left).toBeGreaterThan(0);
            if (budget === 20_000 && count === 30 && r.size === 1) {
              // 69 * 280 + 1 leaves 79 of 19,400. Even a missing result costs 80.
              const notices = answer.filter((row) => row.left_out !== null);
              expect(notices.map((row) => [row.section, row.left_out])).toEqual([
                ["check_note", 8], ["input", 20], ["own_result", 1], ["own_note", 1],
                ["note", 50], ["open_item", 1], ["result", 500],
              ]);
              expect(cost(answer)).toBe(19_321 + 7 * 80);
            }
          }
          await recover(w, r, at, expected, omitted);
        }
      }
    }));

  test("S The tenth slice and open-item page in one session stay within three times the initial median and under five seconds",
    420_000, () => stage(async (w) => {
      const reader = await start(w);
      const { at, items } = await longHistory(w, reader);
      await w.engine.query("set plan_cache_mode = auto");
      const slice = [line("spec", at, { ordinal: 1 }), line("brief", at, { ordinal: 1 }), ...items];
      const headings = items.slice(0, 50).map(asHeadline);
      for (const [door, args, expected] of [
        ["desk_read", [reader.run, 24_000], slice],
        ["desk_headlines", [reader.run, "open_item", 0], headings],
      ] as const) {
        const query = call(door, ...args);
        const times: number[] = [];
        for (let i = 0; i < 10; i++) {
          const startTime = performance.now();
          const { rows } = await w.engine.query(...query);
          times.push(performance.now() - startTime);
          if (door === "desk_read") {
            const { slice_key } = await one(w.reader, `select slice_key from os.desk_reads
              where run_id=$1 and what='slice' order by id desc limit 1`, [reader.run]);
            expect(reviewedRows(rows, slice_key)).toEqual(expected);
          } else expect(rows, door).toEqual(expected);
        }
        const median = times.slice(0, 5).sort((a, b) => a - b)[2];
        const label = door + " milliseconds " + times.join(", ");
        expect(times[9], label).toBeLessThanOrEqual(3 * median);
        expect(times[9], label).toBeLessThan(5_000);
      }
    }));
}));
