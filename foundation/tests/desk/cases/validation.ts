import { expect } from "vitest";
import { call, move, one, part, stage, take, type Stage } from "../../runs/fixtures/stage.ts";
import { args, birth, brief, deny, expectReference, refused, start, write, type Entry, type Step } from "../fixtures/desk.ts";
import { open } from "../fixtures/slice.ts";

const spec = (part: string) => ({ kind: "spec", part, headline: "canary_title", body: "canary_body" });
const inputs = (numbers: number[]) => ({
  inputs: numbers, places: numbers.map((n) => n % 2 ? null : "canary_place_" + n),
  reasons: numbers.map((n) => "canary_why_" + n),
});

async function reject(w: Stage, run: string, entry: Entry, rule = "22023") {
  return (await deny(w, "desk_write", args(w, run, entry), rule)).message;
}

function shapes(test: Step) {
  test("T Required words, part, body, closing and positive numbers by kind", 60_000, () => stage(async (w) => {
    const a = await start(w);
    const target = await part(w, a.job);
    const first = await write(w, a.run, { kind: "decision" });
    for (const column of [1, 2, 4, 7]) {
      const values = args(w, a.run, { kind: "decision" });
      values[column] = null;
      await deny(w, "desk_write", values, "22023");
    }
    for (const kind of ["", "canary_unknown", "Decision"]) await reject(w, a.run, { kind });
    for (const kind of ["brief", "terms", "card", "answer"]) {
      await reject(w, a.run, { kind, body: "words" });
    }
    for (const kind of ["plan", "decision", "result", "handover", "open_item"]) {
      await reject(w, a.run, { kind, body: "text", part: target });
    }
    for (const kind of ["note", "spec"]) await reject(w, a.run, { kind, body: "text" });
    // Only the inner writer checks the author's own part. The caller still hears os.desk_write.
    await reject(w, a.run, { kind: "note", part: a.part }, "22023");
    await reject(w, a.run, { kind: "plan" });
    await reject(w, a.run, { kind: "spec", part: target });
    for (const kind of ["decision", "open_item", "note"]) {
      await reject(w, a.run, { kind, closes: true, part: kind === "note" ? target : null });
    }
    for (const kind of ["plan", "decision", "note", "open_item", "result", "handover"]) {
      await reject(w, a.run, { kind, body: "text", part: kind === "note" ? target : null, ...inputs([first]) });
    }
    for (const kind of ["plan", "result", "handover", "spec"]) {
      const entry = { kind, body: "text", part: kind === "spec" ? target : null };
      const replaces = await write(w, a.run, entry);
      await reject(w, a.run, { ...entry, replaces, closes: true });
      await reject(w, a.run, entry, "desk.one_stands");
    }
    for (const n of [0, -1]) {
      await reject(w, a.run, { kind: "decision", replaces: n });
      await reject(w, a.run, { ...spec(await part(w, a.job)), ...inputs([n]) });
    }
    await birth(w, async (name) => {
      const values = [a.job, null, null, w.giver, w.id(), "brief", null, "title", "body", null, false, null, null, null];
      for (const column of [0, 3, 4, 5, 7, 8, 10]) {
        const bad = values.slice();
        bad[column] = null;
        await refused(w, w.engine, call(name, ...bad), { code: "22023", prefix: "os.fn_desk_write:" });
      }
    });
  }));

  test("T A planted 42501 at the inner insert names os.desk_write", 30_000, () => stage(async (w) => {
    const a = await start(w);
    // No ordinary input forces an inner 42501. Plant it on the inner writer's insert.
    const entry = { kind: "decision", request: w.id() };
    await w.owner.query(`create function os.deny_desk_insert_for_test() returns trigger
      language plpgsql as $$
      begin
        raise exception 'os.fn_desk_write: permission denied' using errcode = '42501';
      end $$;
      create trigger deny_desk_insert_for_test before insert on os.desk_entries
        for each row execute function os.deny_desk_insert_for_test()`);
    try {
      await reject(w, a.run, entry, "42501");
    } finally {
      await w.owner.query(`drop trigger deny_desk_insert_for_test on os.desk_entries;
        drop function os.deny_desk_insert_for_test()`);
    }
    expect(await write(w, a.run, entry)).toBe(1);
  }));

  test("T Arrays are all present, one-based, flat, aligned and name distinct inputs", 60_000, () => stage(async (w) => {
    const a = await start(w);
    for (let i = 0; i < 21; i++) await write(w, a.run, { kind: "decision" });
    const target = spec(await part(w, a.job));
    const valid = args(w, a.run, { ...target, ...inputs([2, 1]) });
    const bad = (arrays: unknown[]) => deny(w, "desk_write", [...valid.slice(0, 8), ...arrays], "22023");
    const arrays = valid.slice(8) as unknown[][];
    for (let mask = 1; mask < 7; mask++) {
      await bad(arrays.map((array, i) => mask & (1 << i) ? null : array));
    }
    await bad([[], [], []]);
    // Equal lengths and bounds still do not make a matrix or a zero-based list valid.
    await bad(arrays.map((array) => [array]));
    await bad(["[0:1]={2,1}", "[0:1]={x,NULL}", "[0:1]={a,b}"]);
    for (const [i, array] of arrays.entries()) {
      for (const wrong of [[], array.slice(0, 1), [array], ["[0:1]={2,1}", "[0:1]={x,NULL}", "[0:1]={a,b}"][i]]) {
        const changed: unknown[] = arrays.slice();
        changed[i] = wrong;
        await bad(changed);
      }
    }
    await bad([[2, null], arrays[1], arrays[2]]);
    await bad([[2, 2], arrays[1], arrays[2]]);
    await bad([arrays[0], arrays[1], ["word", null]]);
    for (const invisible of ["", " ", "\u200d", "\u2060", "canary\nline", " x", "x\u00a0"]) {
      await bad([arrays[0], [null, invisible], arrays[2]]);
      await bad([arrays[0], arrays[1], ["x", invisible]]);
      await reject(w, a.run, { ...target, headline: invisible });
    }
    for (const body of ["", " ", "\u200d", "\u2060", "\n\u200b"]) await reject(w, a.run, { ...target, body });
    const twenty = [20, 1, 19, 2, 18, 3, 17, 4, 16, 5, 15, 6, 14, 7, 13, 8, 12, 9, 11, 10];
    await reject(w, a.run, { ...target, ...inputs([...twenty, 21]) });
    const given = inputs(twenty);
    expect(await write(w, a.run, { ...target, ...given })).toBe(22);
    expect((await w.reader.query(`select number,entry,artifact,place,why from os.desk_inputs
      where job_id=$1 and spec=22 order by number`, [a.job])).rows).toEqual(twenty.map((entry, i) =>
      ({ number: i + 1, entry, artifact: null, place: given.places[i], why: given.reasons[i] })));
    expect(await write(w, a.run, { ...target, replaces: 22 })).toBe(23);
    expect(await open(w, a, 23, 22)).toMatchObject({ ...given, artifacts: twenty.map(() => null), replaced_by: 23 });
    expect(await open(w, a, 23, 23)).toMatchObject({ inputs: null, places: null, reasons: null, artifacts: null, replaces: 22 });
  }));
}

function lengths(test: Step) {
  test("T Character limits, joined emoji and a hundred thousand letter brief", 60_000, () => stage(async (w) => {
    const a = await start(w);
    const target = await part(w, a.job);
    const text = "ğ".repeat(100_000);
    expect(await brief(w, a.job, "İş 👩‍💻", text)).toBe(1);
    expect(await open(w, a, 1, 1)).toMatchObject({ headline: "İş 👩‍💻", body: text });
    const limits = { result: 2_000, decision: 1_000, open_item: 1_000, note: 4_000,
      handover: 8_000, spec: 8_000, plan: 16_000 };
    for (const [kind, limit] of Object.entries(limits)) {
      const body = "🦊".repeat(limit);
      const e = { kind, part: kind === "note" || kind === "spec" ? target : null, body };
      const explanation = await reject(w, a.run, { ...e, body: body + "ş" }, "desk.too_long");
      expect(explanation.replace(/(\d)[,._ ](?=\d)/g, "$1")).toMatch(new RegExp("\\b" + limit + "\\b"));
      expect(explanation).not.toContain("🦊");
      const number = await write(w, a.run, e);
      expect(await open(w, a, number, number)).toMatchObject({ kind, body });
    }
    const input = {
      ...spec(await part(w, a.job)), headline: "ş".repeat(200), inputs: [1],
      places: ["ğ".repeat(200)], reasons: ["ü".repeat(300)],
    };
    await reject(w, a.run, { ...input, headline: input.headline + "ş" });
    await reject(w, a.run, { ...input, places: [input.places[0] + "ğ"] });
    await reject(w, a.run, { ...input, reasons: [input.reasons[0] + "ü"] });
    const n = await write(w, a.run, input);
    expect(await open(w, a, n, n)).toMatchObject(input);
  }));
}

function order(test: Step) {
  test("T Shape, length, retry, references, worked part, force and uniqueness in order", 60_000, () => stage(async (w) => {
    const a = await start(w);
    const target = await part(w, a.job);
    const plan = { kind: "plan", body: "canary_plan", request: w.id() };
    expect(await write(w, a.run, plan)).toBe(1);
    const long = { ...plan, body: "ü".repeat(16_001) };
    await reject(w, a.run, { ...long, request: w.id(), headline: "" });
    await reject(w, a.run, long, "desk.too_long");
    await reject(w, a.run, { ...spec(w.missing), request: plan.request }, "desk.request_reused");
    const missing = { ...spec(w.missing), replaces: 7493, ...inputs([1, 7923]) };
    await reject(w, a.run, missing, "desk.no_such_part");
    const absent = async (e: Entry) => reject(w, a.run, e, "desk.no_such_entry");
    const message = await absent({ ...missing, part: target });
    expectReference(message, "the entry replaced");
    expect(message).not.toMatch(/7493|7923/);
    const second = await absent({ ...spec(target), ...inputs([1, 7923, 7999]) });
    expectReference(second, "input 2");
    expect(second).not.toMatch(/7923|7999/);
    // Missing input before wrong kind, wrong kind before worked part.
    const inputFirst = await absent({ ...spec(target), replaces: 1, ...inputs([1, 7999]) });
    expectReference(inputFirst, "input 2");
    await reject(w, a.run, { ...spec(a.part), replaces: 1 });
    await reject(w, a.run, { ...spec(a.part), ...inputs([7999]) }, "desk.no_such_entry");
    const closed = await write(w, a.run, { kind: "decision", headline: "canary_old" });
    const closer = await write(w, a.run, { kind: "decision", replaces: closed, closes: true });
    const older = await write(w, a.run, spec(target));
    const another = await part(w, a.job);
    await reject(w, a.run, { ...spec(another), replaces: older });
    const newer = await write(w, a.run, { ...spec(target), replaces: older });
    await reject(w, a.run, { ...spec(target), replaces: older }, "desk.not_in_force");
    // Distinguish array position 2 from the stale entry's number 4.
    const stale = { ...spec(target), ...inputs([1, older]) };
    for (const n of [closed, closer]) {
      const bad = await reject(w, a.run, { ...spec(another), ...inputs([1, newer, n]) }, "desk.not_in_force");
      expectReference(bad, "input 3");
    }
    const position = await reject(w, a.run, stale, "desk.not_in_force");
    expectReference(position, "input 2");
    await reject(w, a.run, { ...spec(another), ...inputs([older]) }, "desk.not_in_force");
    await reject(w, a.run, { ...spec(target), replaces: 1 }, "22023");
    await move(w, "part", target, "ready");
    await take(w, target);
    await reject(w, a.run, { ...stale, replaces: newer }, "desk.part_worked");
    await reject(w, a.run, { ...spec(target), replaces: older }, "desk.part_worked");
    await reject(w, a.run, { ...spec(w.missing), replaces: newer }, "desk.no_such_part");
  }));

  test("T Handover inputs stop at both kinds of check after existence is judged", 30_000, () => stage(async (w) => {
    const a = await start(w);
    const n = await write(w, a.run, { kind: "handover", body: "canary_private" });
    for (const kind of ["check", "walk"]) {
      const target = await part(w, a.job, { kind });
      const missing = await reject(w, a.run, { ...spec(target), ...inputs([n, 777]) }, "desk.no_such_entry");
      expectReference(missing, "input 2");
      expect(missing).not.toContain("777");
      await reject(w, a.run, { ...spec(target), ...inputs([n]) });
    }
    const ordinary = await part(w, a.job);
    expect(await write(w, a.run, { ...spec(ordinary), ...inputs([n]) })).toBe(2);
    expect(await one(w.reader, "select entry from os.desk_inputs where job_id=$1 and spec=2", [a.job]))
      .toEqual({ entry: n });
  }));
}

export function validation(test: Step) {
  shapes(test);
  lengths(test);
  order(test);
}
