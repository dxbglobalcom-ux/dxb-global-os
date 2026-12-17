import { expect } from "vitest";
import { deal, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { write } from "../../desk/fixtures/desk.ts";
import { open as entry, page, read, type Reader } from "../../desk/fixtures/slice.ts";
import { resumed } from "../../halal/fixtures/answers.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { fault, instruct, missingNumber, pair, pear, respond, spec } from "../fixtures/decision.ts";
import { work } from "../fixtures/versions.ts";
import { ask, check, deny, end, gate, make, open, start, still } from "../fixtures/world.ts";

function mixed(w: Scene, from: Reader, part: string) {
  return [from.run, w.id(), "spec", part, "Join", "Join pages", null, false,
    [null, 1, null], ["Front", null, "Back"], ["Size", "Text", "Ink"], [2, null, 1]];
}

function shape(test: Step) {
  check(test, "D1 Exactly one kind per position and all four lists compared on replay", async w => {
    const { job, run } = await start(w);
    await make(w, run);
    await make(w, run, "pear", 0, "Pear", pear);
    await make(w, run, "third");
    await end(w, run);
    const from = await work(w, job);
    const part = await open(w, job);
    const args = mixed(w, from, part);
    const change = (i: number, x: unknown) => call("desk_write", ...args.map((v, j) => i === j ? x : v));
    const bad: [number, unknown][] = [[8, [2, 1, null]], [11, [null, null, 1]], [11, [2, null, 2]],
      [8, [null, null, null]]];
    for (const [i, values] of args.slice(8).entries()) {
      const list = values as unknown[];
      bad.push([8 + i, null], [8 + i, list.slice(0, 2)], [8 + i, [list]],
        [8 + i, "[0:2]={" + list.map(v => v ?? "NULL").join(",") + "}"]);
    }
    for (const n of [0, -1]) await missingNumber(w, change(11, [2, null, n]), "desk.no_such_artifact");
    const base = args.slice(0, 8);
    const inner = (args: unknown[]) => call("fn_desk_write", job, from.part, from.run, w.worker, ...args.slice(1));
    for (const [i, value] of bad) {
      const q = change(i, value);
      await deny(w, q, "22023");
      await deny(w, inner(q[1]), "22023", w.owner);
    }
    for (const n of [0, 21]) {
      const length = Array.from({ length: n }, (_, i) => i + 1);
      const q = call("desk_write", ...base, length.map(() => null), length.map(() => null),
        length.map(() => "Ink"), length);
      await deny(w, q, "22023");
      await deny(w, inner(q[1]), "22023", w.owner);
    }
    const q = call("desk_write", ...args);
    for (const [table, condition] of [["desk_entries", "new.kind='spec'"], ["desk_inputs", "new.number=1"],
      ["desk_inputs", "new.number=2"], ["desk_inputs", "new.number=3"]]) await fault(w, table, condition, q);
    expect(await one(w.engine, ...q)).toEqual({ desk_write: 6 });
    expect(await still(w, () => one(w.engine, ...q))).toEqual({ desk_write: 6 });
    for (const [i, value] of [[8, [null, 2, null]], [9, [null, null, "Back"]],
      [10, ["Line", "Text", "Ink"]], [11, [1, null, 2]], [11, [2, null, 3]]] as const)
      await deny(w, change(i, value), "desk.request_reused");
    const r = { job, part, run: await take(w, part) };
    expect(await entry(w, r, 6, 6)).toMatchObject({ inputs: [null, 1, null], artifacts: [2, null, 1],
      places: ["Front", null, "Back"], reasons: ["Size", "Text", "Ink"] });
    const inputs = (await read(w, r, 6)).filter(row => row.section === "input");
    const a = { entry: null, kind: null, whole: null, body: null, stands: true, latest: null };
    expect(inputs).toMatchObject([
      { ...a, ordinal: 1, artifact: 2, headline: "Pear", place: "Front", why: "Size" },
      { ordinal: 2, artifact: null, entry: 1, kind: "brief", headline: "Commission", place: null, why: "Text",
        body: null, whole: true },
      { ...a, ordinal: 3, artifact: 1, headline: "Sheet", place: "Back", why: "Ink" },
    ]);
    expect(await page(w, r, 6, "input")).toEqual(inputs.map(({ section, left_out, whole, body, ...line }) => line));
    expect((await page(w, r, 6, "input", 1)).map(x => x.ordinal)).toEqual([2, 3]);
    expect(await still(w, () => one(w.engine, ...q))).toEqual({ desk_write: 6 });
  });

  check(test, "D2 Old callers omit the list and keep their entry inputs", async w => {
    const from = await start(w);
    const part = await open(w, from.job);
    const e = { kind: "spec", part, body: "Join", inputs: [1], places: [null], reasons: ["Size"] };
    const number = await write(w, from.run, e);
    expect(number).toBe(6);
    const direct = call("fn_desk_write", from.job, from.part, from.run, w.worker, w.id(), "spec",
      part, "New", "Join", number, false, [1], [null], ["Ink"]);
    expect(await one(w.owner, ...direct)).toEqual({ fn_desk_write: 7 });
    expect(await entry(w, from, 7, 7)).toMatchObject({ inputs: [1], places: [null], reasons: ["Ink"] });
    expect(await entry(w, from, 7, 5)).toMatchObject({ headline: "First", inputs: null });
    expect(await entry(w, from, 7, 1)).toMatchObject({ kind: "brief", body: "Please begin" });
  });
}

function force(test: Step) {
  check(test, "D3 Only the picked predecessor survives replacement as an input", async w => {
    const job = await pair(w);
    const g = await gate(w, job, "choice");
    const editor = await work(w, job);
    const part = await open(w, job, { needs: [g.part] });
    const id = await ask(w, g.run, "choice", [2, 1]);
    expect(await make(w, editor.run, "leaf", 1, "Round", pear)).toBe(3);
    expect(await make(w, editor.run, "pear", 1, "Tall")).toBe(4);
    await end(w, editor.run);
    await respond(w, "choice", id, 1, true);
    await resumed(w, job);
    await deny(w, spec(w, g.run, part, [2]), "desk.not_in_force");
    await deny(w, spec(w, g.run, part, [2, 5]), "desk.no_such_artifact");
    expect(await instruct(w, g.run, part, [1])).toBe(7);
    await end(w, g.run);
    const r = { job, part, run: await take(w, part) };
    const expected = [{ artifact: 1, headline: "Sheet", stands: false, latest: 3, entry: null, kind: null }];
    expect((await read(w, r, 7)).filter(x => x.section === "input")).toMatchObject(expected);
    expect(await page(w, r, 7, "input")).toMatchObject(expected);
    expect(await one(w.engine, ...call("artifact_open", r.run, 3))).toMatchObject({ files: pear });
  });

  check(test, "D11 Missing inputs precede stale ones across entries and versions in either order", async w => {
    const job = await pair(w);
    const writer = await work(w, job);
    expect(await make(w, writer.run, "leaf", 1, "New")).toBe(3);
    await end(w, writer.run);
    const { run } = await work(w, job);
    const part = await open(w, job);
    const old = await write(w, run, { kind: "decision", headline: "First" });
    const fresh = await write(w, run, { kind: "decision", headline: "Later", replaces: old });
    for (const entryFirst of [true, false]) {
      const inputs = (entry: number, version: number) => call("desk_write", run, w.id(), "spec", part,
        "Join", "Join pages", null, false, entryFirst ? [entry, null] : [null, entry],
        [null, null], ["Front", "Back"], entryFirst ? [null, version] : [version, null]);
      await deny(w, inputs(old, 3), "desk.not_in_force");
      await deny(w, inputs(fresh, 1), "desk.not_in_force");
      await deny(w, inputs(old, 99), "desk.no_such_artifact");
      await deny(w, inputs(99, 1), "desk.no_such_entry");
    }
  });

  check(test, "D4 No successor and no substitute from a neighbouring job", async w => {
    const from = await start(w);
    await make(w, from.run);
    await end(w, from.run);
    const other = await start(w, { deal: await deal(w), words: "Violet" });
    await make(w, other.run, "leaf", 0, "Violet", pear);
    await make(w, other.run, "back", 0, "Blue");
    await end(w, other.run);
    const writer = await work(w, from.job);
    const part = await open(w, from.job);
    await deny(w, spec(w, writer.run, part, [2]), "desk.no_such_artifact");
    await instruct(w, writer.run, part, [1]);
    await move(w, "part", from.part, "waiting");
    await deny(w, spec(w, writer.run, part, [1], 6), "desk.not_in_force");
    const r = { job: from.job, part, run: await take(w, part) };
    const expected = [{ artifact: 1, headline: "Sheet", stands: false, latest: null }];
    expect((await read(w, r, 6)).filter(x => x.section === "input")).toMatchObject(expected);
    expect(await page(w, r, 6, "input")).toMatchObject(expected);
  });
}

export function inputs(test: Step) {
  shape(test);
  force(test);
  check(test, "D5 Twenty versions at 20000, thirteen lines and one notice cost 18756", async w => {
    const maker = await start(w);
    const numbers = [20, 1, 19, 2, 18, 3, 17, 4, 16, 5, 15, 6, 14, 7, 13, 8, 12, 9, 11, 10];
    for (let n = 1; n <= 20; n++) expect(await make(w, maker.run, "tile-" + n, 0, "Ü".repeat(200))).toBe(n);
    await end(w, maker.run);
    const writer = await work(w, maker.job);
    const part = await open(w, maker.job);
    const places = Array(20).fill("P".repeat(200)), reasons = Array(20).fill("R".repeat(300));
    expect(await scalar(w.engine, "desk_write", writer.run, w.id(), "spec", part, "Join", "L".repeat(8000),
      null, false, Array(20).fill(null), places, reasons, numbers)).toBe(6);
    const r = { job: maker.job, part, run: await take(w, part) };
    const rows = await read(w, r, 6, 20000);
    expect(rows.slice(0, 4).map(x => [x.section, x.entry, x.whole])).toEqual([
      ["spec", 6, true], ["card", 3, true], ["brief", 1, true], ["terms", 2, true],
    ]);
    expect(rows.slice(4).map(x => x.artifact)).toEqual([20, 1, 19, 2, 18, 3, 17, 4, 16, 5, 15, 6, 14, null]);
    expect(rows.at(-1)).toMatchObject({ section: "input", left_out: 7, entry: null, ordinal: null });
    const counts = (what: string) => one(w.reader, "select entries,characters,left_out from os.desk_reads where run_id=$1 and what=$2",
      [r.run, what]);
    expect(await counts("slice")).toEqual({ entries: 4, characters: 18756, left_out: 7 });
    expect((await page(w, r, 6, "input")).map(x => x.artifact)).toEqual(numbers);
    expect(await counts("headlines")).toEqual({ entries: 0, characters: 15600, left_out: null });
    expect(await entry(w, r, 6, 6)).toMatchObject({ inputs: Array(20).fill(null), artifacts: numbers, places, reasons });
    expect(await counts("entry")).toEqual({ entries: 1, characters: 19684, left_out: null });
  });
}
