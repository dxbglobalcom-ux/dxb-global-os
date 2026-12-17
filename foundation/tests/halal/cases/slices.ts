import { expect } from "vitest";
import { born, deal, mail, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { opened } from "../../birth/fixtures/part-opening.ts";
import { args, write } from "../../desk/fixtures/desk.ts";
import { asHeadline, cost, lastPage, line, open, page, read, type Reader } from "../../desk/fixtures/slice.ts";
import { call, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { again, ask, clearRun, decide, deny, done, master, resumed, seated, worker, type Seat } from "../fixtures/answers.ts";
import { writeRuling } from "../fixtures/rulings.ts";

async function allow(w: Scene, s: Seat, about: string, words: string | null, named = true) {
  const id = await ask(w, s, { about, ruling: named ? s.key : null });
  expect(await decide(id, true, words)).toEqual({ status: 200, body: "allowed" });
  const { at } = await one(w.reader, `select to_char(decided_at at time zone 'UTC',
    'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as at from os.screening_answers where screening_id=$1`, [id]);
  expect(at).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{6}Z$/);
  return at as string;
}

async function current(w: Scene, job: string, entry: number, replaces: number | null, headline: string,
  size: "bounded" | "oversized" = "bounded") {
  const row = await one(w.reader, `select e.number,e.kind,e.run_id,e.from_part_id,e.part_id,e.closes,e.replaces,e.headline,e.body
    from os.desk_entries e where e.job_id=$1 and e.kind='answer' and not exists
    (select 1 from os.desk_entries newer where newer.job_id=e.job_id and newer.replaces=e.number)`, [job]);
  expect(row).toEqual({ number: entry, kind: "answer", run_id: null, from_part_id: null, part_id: null,
    closes: false, replaces, headline, body: expect.any(String) });
  const result = await w.owner.query(...call("fn_answers", job));
  expect(result.fields.map(f => f.name)).toEqual(["headline", "body"]);
  expect(result.rows).toEqual([{ headline, body: row.body }]);
  const length = Array.from(row.body).length;
  if (size === "oversized") expect(length).toBeGreaterThan(8_000);
  else expect(length).toBeLessThanOrEqual(8_000);
  return row.body as string;
}

async function visible(w: Scene, r: Reader, entry: number, headline: string, body: string) {
  const answer = line("answer", entry, { ordinal: 1, entry, kind: "answer", headline, body, whole: true });
  for (const budget of [20_000, 400_000]) {
    const rows = await read(w, r, entry, budget);
    expect(rows.map(row => row.section).slice(0, 5)).toEqual(["spec", "answer", "card", "brief", "terms"]);
    expect(rows.filter(row => row.section === "answer")).toEqual([answer]);
  }
  expect(await page(w, r, entry, "answer")).toEqual([asHeadline(answer)]);
  expect(await page(w, r, entry, "answer", 1)).toEqual(lastPage(entry));
  expect(await open(w, r, entry, entry)).toMatchObject({ kind: "answer", headline, body });
}

function bodies(test: Step) {
  worker(test, "A12 Two allowances replace one desk line, shown second to both seats, never writable by either", async w => {
    const s = await seated(w, "feln");
    const writeAnswer = (r: Reader, replaces: number | null, closes = false, kind = "answer") =>
      deny(w, call("desk_write", ...args(w, r.run, { kind, headline: "Vora", body: "Nuv", closes, replaces })), "22023");
    await writeAnswer(s, null);
    expect(await page(w, s, 5, "answer")).toEqual(lastPage(5));
    // Fix the question time independently of the clock used for his answer.
    let a = "";
    await plant(w, "before insert", "screenings", "new.screened_at := '2024-01-01T00:00:00Z';", async () => {
      a = await allow(w, s, "Ziv torva", "Quell");
    });
    expect(a).not.toBe("2024-01-01T00:00:00.000000Z");
    const first = `{"answers" : [{"of" : "screen", "about" : "Ziv torva", "words" : "Quell", "at" : "${a}", "rulings" : ["feln"]}], "more" : 0}`;
    expect(first).toHaveLength(147);
    expect(await current(w, s.job, 6, null, "Answered by the CEO: 1")).toBe(first);
    await visible(w, s, 6, "Answered by the CEO: 1", first);
    await done(w, s);
    await resumed(w, s.job);
    const next = await again(w, s);
    await visible(w, next, 6, "Answered by the CEO: 1", first);
    const b = await allow(w, next, "Qem", null, false);
    const headline = "Answered by the CEO: 2";
    const body = await current(w, s.job, 7, 6, headline);
    // The contract fixes the object fields, but does not choose between
    // json_agg and an array for the separator between two answer objects.
    const expected = `{"answers" : [{"of" : "screen", "about" : "Qem", "words" : null, "at" : "${b}", "rulings" : []}, {"of" : "screen", "about" : "Ziv torva", "words" : "Quell", "at" : "${a}", "rulings" : ["feln"]}], "more" : 0}`;
    expect(expected).toHaveLength(253);
    expect(body.replace("},{", "}, {")).toBe(expected);
    await visible(w, next, 7, headline, body);
    await done(w, next);
    await resumed(w, s.job);
    const r = await master(w, s.job);
    await visible(w, r, 7, headline, body);
    expect(await open(w, r, 7, 6)).toMatchObject({ body: first, replaced_by: 7 });
    for (const closes of [true, false]) {
      await writeAnswer(r, 7, closes);
      await writeAnswer(r, 7, closes, "decision");
    }
    await writeAnswer(r, null);
  });

  worker(test, "A13 Stop at the first overflow even when older short answers would fit", async w => {
    let s = await seated(w, "noru");
    const answers = [];
    for (let n = 1; n <= 8; n++) {
      if (n > 1) s = await again(w, s);
      const about = String(n) + (n <= 2 ? "Ziv" : "Ö".repeat(299));
      const words = n <= 2 ? "Qem" : String(n) + "🌐".repeat(999);
      answers.unshift({ of: "screen", about, words, rulings: ["noru"], at: await allow(w, s, about, words) });
      await done(w, s);
      await resumed(w, s.job);
    }
    const headline = "Answered by the CEO: 8";
    const body = await current(w, s.job, 13, 12, headline);
    // Six long answers need at least 8,463 characters. Skipping the sixth
    // would fit both short answers in at most 7,289, even with spaced commas.
    expect(JSON.parse(body)).toEqual({ answers: answers.slice(0, 5), more: 3 });
    await visible(w, await master(w, s.job), 13, headline, body);
  });

  for (const fits of [true, false]) {
    worker(test, "A26 The two-answer limit in characters / " + (fits ? "fits" : "over"), async w => {
      const key = fits ? "zuva" : "vuza";
      const first = await seated(w, key);
      const older = { of: "screen", about: "T".repeat(300), words: "V" + "\x01".repeat(999), rulings: [key] };
      const a = await allow(w, first, older.about, older.words);
      await done(w, first);
      await resumed(w, first.job);
      const next = await again(w, first);
      const newer = { of: "screen", about: "L".repeat(300), rulings: [key],
        words: "\x01".repeat(33) + '"'.repeat(fits ? 0 : 2) + "Ö".repeat(fits ? 967 : 965) };
      const b = await allow(w, next, newer.about, newer.words);
      const body = await current(w, next.job, 7, 6, "Answered by the CEO: 2");
      // Compact or spaced array commas give 7,999 or 8,000 characters
      // in the first case, 8,001 or 8,002 in the second.
      const last = { ...newer, at: b };
      if (fits) {
        expect([7_999, 8_000]).toContain(body.length);
        expect(JSON.parse(body)).toEqual({ answers: [last, { ...older, at: a }], more: 0 });
      } else expect(JSON.parse(body)).toEqual({ answers: [last], more: 1 });
    });
  }

  worker(test, "A14 A fresh question at the same desk number of a sibling job is independent", async w => {
    const first = await seated(w, "xorva");
    await allow(w, first, "Plexa", "Rin");
    await done(w, first);
    await resumed(w, first.job);
    const left = await master(w, first.job);
    const second = await seated(w, first.key, { deal: await deal(w) });
    // Same ruling, subject of the worker's question, client and headline.
    expect(second.ruling).toBe(first.ruling);
    await allow(w, second, "Plexa", "Vule");
    await done(w, second);
    await resumed(w, second.job);
    const right = await master(w, second.job);
    const headline = "Answered by the CEO: 1";
    for (const [reader, words] of [[left, "Rin"], [right, "Vule"]] as const) {
      const body = await current(w, reader.job, 6, null, headline);
      expect(JSON.parse(body)).toEqual({ answers: [{ of: "screen", about: "Plexa", words, rulings: ["xorva"], at: expect.any(String) }], more: 0 });
      await visible(w, reader, 6, headline, body);
    }
  });
}

export function slices(test: Step) {
  bodies(test);
  worker(test, "A17 Both marks reach the desk in byte order even when only one was named", async w => {
    const first = await seated(w, "vex0", { words: "Quennit" });
    const earlier = await writeRuling(w.owner, "vex-a", [["quennit", "word"]]);
    const s = { ...first, at: earlier.number };
    const at = await allow(w, s, "Jiv", "Pexo");
    const headline = "Answered by the CEO: 1";
    const body = await current(w, s.job, 6, null, headline);
    expect(JSON.parse(body)).toEqual({ answers: [
      { of: "screen", about: "Jiv", words: "Pexo", rulings: ["vex-a", "vex0"], at },
    ], more: 0 });
    await visible(w, s, 6, headline, body);
  });

  worker(test, "A15 At 20000 exactly 603 spec characters fit and only the oldest check costs a notice", async w => {
    const title = "Z".repeat(200), spec = "Ü".repeat(603), long = "L".repeat(1_000);
    await one(w.owner, "update os.job_type_parts set headline=$1,body=$2 where job_type_id=$3 and place=2 returning place",
      [title, spec, w.type]);
    const s = await seated(w, "jix", { headline: title, words: long });
    await allow(w, s, "Quen", long);
    const headline = "Answered by the CEO: 1";
    const body = await current(w, s.job, 6, null, headline);
    await done(w, s);
    await resumed(w, s.job);
    const r = await master(w, s.job);
    const decisions = [];
    for (let n = 7; n <= 46; n++) {
      expect(await write(w, r.run, { kind: "decision", headline: title })).toBe(n);
      decisions.push(n);
    }
    await deny(w, call("desk_write", ...args(w, r.run, { kind: "decision" })), "desk.too_many_decisions");
    expect(await write(w, r.run, { kind: "plan", headline: title, body: long })).toBe(47);
    expect(await write(w, r.run, { kind: "handover", headline: title })).toBe(48);
    const checks = [];
    for (let n = 49; n <= 71; n++) {
      const part = await opened(w, s.job, { kind: "check", origin: "class", rule: "vezo.n" + n, seat_role: w.otherSeat });
      const run = await take(w, part);
      expect(await write(w, run, { kind: "note", part: r.part, headline: title })).toBe(n);
      checks.push(n);
      expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
    }
    const rows = await read(w, r, 71, 20_000);
    // 66*280 + 102 (answer) + 102 (card) + 113 (terms) = 18,797.
    // 603 more is 19,400 exactly. The oldest check alone costs an 80 notice.
    expect(cost(rows)).toBe(19_480);
    expect(rows.filter(x => x.left_out == null).map(x => x.entry))
      .toEqual([5, 6, 3, 1, 2, ...decisions, 47, 48, ...checks.slice(1)]);
    expect(rows.filter(x => x.left_out != null)).toEqual([line("check_note", 71, { left_out: 1 })]);
    expect(rows[0]).toMatchObject({ section: "spec", body: spec, whole: true });
    expect(rows[1]).toEqual(line("answer", 71, { ordinal: 1, entry: 6, kind: "answer", headline, whole: false }));
    expect(await open(w, r, 71, 6)).toMatchObject({ headline, body });
    const large = await read(w, r, 71, 400_000);
    expect(large[1]).toMatchObject({ section: "answer", headline, body, whole: true });
    expect(large.filter(x => x.section === "check_note").map(x => x.entry)).toEqual(checks);
    expect(large.filter(x => x.section === "result")).toEqual([]);
    expect(await page(w, r, 71, "result")).toEqual(lastPage(71));
  });

  worker(test, "A18 The screen takes no result position beside a maker and a check with no result", async w => {
    const s = await seated(w, "virzu");
    await clearRun(w, s.run);
    await done(w, s);
    const maker = await master(w, s.job);
    const made = { kind: "result", headline: "Vora", body: "Nuv" };
    expect(await write(w, maker.run, made)).toBe(6);
    expect(await scalar(w.engine, "run_end", maker.run, "done")).toBe("done");
    const check = await opened(w, s.job, { kind: "check", origin: "class", rule: "vezo", seat_role: w.otherSeat });
    expect(await scalar(w.engine, "run_end", await take(w, check), "done")).toBe("done");
    const part = await opened(w, s.job, { needs: [maker.part, check] });
    const r = { job: s.job, part, run: await take(w, part) };
    const { needs } = await one(w.reader, "select array(select needs_id from os.part_dependencies where part_id=$1) needs", [part]);
    expect(needs.sort()).toEqual([maker.part, check, s.part].sort());

    const results = [maker.part, check].sort().map((id, i) => line("result", 6, {
      ordinal: i + 1, part: id,
      ...(id === maker.part ? { ...made, entry: 6, outcome: "done", stands: true, whole: true } : {}),
    }));
    const rows = await read(w, r, 6, 20_000);
    expect(rows.filter(x => x.section === "result")).toEqual(results);
    expect(rows.filter(x => x.left_out != null)).toEqual([]);
    expect(await page(w, r, 6, "result")).toEqual(results.map(asHeadline));
    expect(await page(w, r, 6, "result", 1)).toEqual([asHeadline(results[1])]);
    expect(await page(w, r, 6, "result", 2)).toEqual(lastPage(6));
    // All lists live desk entries, including the screen's spec, at their own numbers.
    const all = await page(w, r, 6, "all");
    expect(all.map(x => x.entry)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(all[3]).toMatchObject({ kind: "spec", part: s.part });
    expect(all.filter(x => x.kind === "result")).toEqual([
      asHeadline(line("result", 6, { ...made, ordinal: 6, entry: 6, part: maker.part, outcome: "done", stands: true })),
    ]);
  });

  worker(test, "A19 A single oversized allowance keeps every ruling and his escaped words until a newer answer", async w => {
    // 125 quoted 64-character keys and their commas alone take 8,374 characters.
    const keys = Array.from({ length: 125 }, (_, i) => "zel" + "x".repeat(58) + String(i).padStart(3, "0"));
    for (const key of keys) await writeRuling(w.owner, key, [["venqu", "word"]]);
    const job = await born(w, { ...mail(w), words: "Venqu" });
    const { id: part } = await one(w.reader, "select id from os.parts where job_id=$1 and rule='halal.screen'", [job]);
    const run = await take(w, part);
    const { ruling_at: at } = await one(w.engine, "select distinct ruling_at from os.rulings_read($1)", [run]);
    const { id: ruling } = await one(w.reader, "select id from os.rulings where key=$1", [keys[0]]);
    const s = { job, part, run, key: keys[0], at, ruling };
    const words = 'Ziv "Torva" \\ Vora\nQuell';
    const first = await allow(w, s, "Jiv", words);
    const headline = "Answered by the CEO: 1";
    const body = await current(w, job, 6, null, headline, "oversized");
    expect(JSON.parse(body)).toEqual({ answers: [
      { of: "screen", about: "Jiv", words, rulings: keys, at: first },
    ], more: 0 });
    expect(await open(w, s, 6, 6)).toMatchObject({ headline, body });
    expect((await read(w, s, 6, 400_000))[1]).toMatchObject({ section: "answer", entry: 6, body, whole: true });
    await done(w, s);
    await resumed(w, job);
    // Keep only one live mark. The first question still has all 125.
    for (const key of keys.slice(1)) await writeRuling(w.owner, key, [], { base: 1, withdraws: true });
    const fresh = await again(w, s);
    const reading = await one(w.engine, ...call("rulings_read", fresh.run));
    const when = await allow(w, { ...fresh, at: reading.ruling_at }, "Kiva", words);
    const next = await current(w, job, 7, 6, "Answered by the CEO: 2");
    expect(JSON.parse(next)).toEqual({ answers: [{ of: "screen", about: "Kiva", words, rulings: [keys[0]], at: when }], more: 1 });
    expect(await open(w, fresh, 7, 6)).toMatchObject({ body, replaced_by: 7 });
  });
}
