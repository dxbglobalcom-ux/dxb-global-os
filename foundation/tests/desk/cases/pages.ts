import { expect } from "vitest";
import { needs, one, part, ready, scalar, stage, take, type Stage } from "../../runs/fixtures/stage.ts";
import { deny, start, write, type Step } from "../fixtures/desk.ts";
import { asHeadline, lastPage, line, open, page, read, sections, type Reader } from "../fixtures/slice.ts";

async function fill(w: Stage, owner: Reader, section: string) {
  const author = await take(w, (await ready(w, owner.job)).part);
  const kind = section === "all" ? "open_item" : section;
  const target = kind === "note" ? owner.part : null;
  const numbers = Array.from({ length: 51 }, (_, i) => i + 1);
  for (const n of numbers) {
    if (kind === "decision" && n > 40) break;
    const run = target ? await take(w, (await ready(w, owner.job)).part) : author;
    expect(await write(w, run, { kind, headline: "line " + n, part: target })).toBe(n);
  }
  if (kind === "decision") {
    expect((await page(w, owner, 40, section)).map((r) => r.ordinal)).toEqual(numbers.slice(0, 40));
    await deny(w, "desk_write", [author, w.id(), kind, null, "line 41", null, null, false, null, null, null],
      "desk.too_many_decisions");
    // A real desk stops at forty. Only the owner can plant the eleven
    // extra decisions needed to exercise a fifty-row cursor for this section.
    expect((await w.owner.query(`insert into os.desk_entries
      (job_id,number,request_id,kind,part_id,run_id,from_part_id,actor_id,replaces,closes,headline,body,written_at)
      select r.job_id,n,gen_random_uuid(),'decision',null,r.id,r.part_id,$2,null,false,'line '||n,null,now()
      from os.runs r cross join generate_series(41,51) n where r.id=$1`, [author, w.worker])).rowCount).toBe(11);
  }
  // Notes are addressed to the reader's part. A separate owner run settles entry 1.
  const closer = await take(w, (await ready(w, owner.job, { agent_id: w.agent })).part);
  expect(closer).not.toBe(owner.run);
  const first = await page(w, owner, 51, section);
  expect(first.map((r) => [r.ordinal, r.entry, r.headline])).toEqual(
    numbers.slice(0, 50).map((n) => [n, n, "line " + n]));
  const cursor = first[49].ordinal;
  expect(await write(w, closer, { kind, part: target, replaces: 1, closes: true })).toBe(52);
  const next = await page(w, owner, 52, section, cursor);
  expect(next.map((r) => [r.ordinal, r.entry, r.headline])).toEqual([[51, 51, "line 51"]]);
  expect(await page(w, owner, 52, section, next[0].ordinal)).toEqual(lastPage(52));
  expect((await page(w, owner, 52, section)).map((r) => r.ordinal)).toEqual(numbers.slice(1));
}

async function checkHistory(w: Stage, kind: string) {
  const maker = await start(w);
  const child = await part(w, maker.job, { kind });
  await needs(w, maker.job, child, maker.part);
  expect(await write(w, maker.run, { kind: "handover", headline: "private history", body: "private words" })).toBe(1);
  expect(await write(w, maker.run, { kind: "result", headline: "public result", body: "made" })).toBe(2);
  expect(await write(w, maker.run, { kind: "open_item" })).toBe(3);
  expect(await scalar(w.engine, "run_end", maker.run, "done")).toBe("done");
  const check = { job: maker.job, part: child, run: await take(w, child) };
  expect(await write(w, check.run, { kind: "handover", headline: "my history", body: "own" })).toBe(4);
  const rows = await read(w, check, 4);
  expect(rows.map((r) => [r.section, r.entry, r.body])).toEqual([
    ["spec", null, null], ["brief", null, null], ["handover", 4, "own"], ["result", 2, "made"],
  ]);
  expect(rows[3]).toMatchObject({ stands: true, outcome: "done", part: maker.part });
  for (const [section, entries] of Object.entries({
    spec: [null], answer: [], card: [], brief: [null], terms: [], decision: [], plan: [], handover: [4], check_note: [], input: [],
    own_result: [], own_note: [], note: [], open_item: [3], result: [2], all: [2, 3, 4],
  })) {
    const headings = await page(w, check, 4, section);
    if (section === "spec" || section === "brief") {
      expect(headings).toEqual([asHeadline(line(section, 4, { ordinal: 1 }))]);
    } else if (entries.length) expect(headings.map((r) => r.entry), section).toEqual(entries);
    else expect(headings, section).toEqual(lastPage(4));
    expect(JSON.stringify(headings)).not.toContain("private");
  }
  await deny(w, "desk_open", [check.run, 1], "desk.not_yours");
  expect(await open(w, check, 4, 2)).toMatchObject({ body: "made", stands: true, outcome: "done" });
  expect(await open(w, check, 4, 4)).toMatchObject({ body: "own", outcome: null });
}

export function pages(test: Step) {
  for (const kind of ["decision", "plan"]) {
    test("S Last page reports the new desk_at after a " + kind + " changes", 30_000, () => stage(async (w) => {
      const r = await start(w);
      const entry = { kind, headline: "First", body: "Original" };
      expect(await write(w, r.run, entry)).toBe(1);
      const first = await page(w, r, 1, kind);
      expect(first).toEqual([asHeadline(line(kind, 1, { ordinal: 1, entry: 1, kind, headline: "First" }))]);
      expect(await write(w, r.run, { kind, headline: "Changed", body: "Later", replaces: first[0].entry,
        closes: kind === "decision" })).toBe(2);
      expect(await page(w, r, 2, kind, first[0].ordinal)).toEqual(lastPage(2));
      expect(await page(w, r, 2, kind)).toEqual(kind === "decision" ? lastPage(2)
        : [asHeadline(line(kind, 2, { ordinal: 1, entry: 2, kind, headline: "Changed" }))]);
      expect(await open(w, r, 2, 1)).toMatchObject({ desk_at: 2, replaced_by: 2 });
    }));
  }
  test("S Opening the same entry before and after an unrelated write reports the current desk_at", 30_000,
    () => stage(async (w) => {
      const r = await start(w);
      expect(await write(w, r.run, { kind: "decision", headline: "Kept" })).toBe(1);
      const original = await open(w, r, 1, 1);
      expect(original.desk_at).toBe(1);
      expect(await write(w, r.run, { kind: "result" })).toBe(2);
      expect(await open(w, r, 2, 1)).toEqual({ ...original, desk_at: 2 });
    }));
  for (const section of ["open_item", "decision", "note", "all"]) {
    test("S Page two keeps entry 51 after another run closes 1 in " + section, 90_000,
      () => stage(async (w) => fill(w, await start(w), section)));
  }
  for (const kind of ["check", "walk"]) {
    test("S Maker history withheld, own history and maker result visible to " + kind, 30_000,
      () => stage((w) => checkHistory(w, kind)));
  }
  test("S Only owner slices include open items, even when the service owns the job", 30_000, () => stage(async (w) => {
    const a = await start(w);
    const machine = await ready(w, a.job, { lane: "machine" });
    const b = { ...machine, run: await take(w, machine.part, "machine") };
    expect(await write(w, b.run, { kind: "open_item" })).toBe(1);
    const item = line("open_item", 1, { ordinal: 1, entry: 1, kind: "open_item", part: b.part,
      headline: "open_item", whole: true });
    expect(await read(w, a, 1)).toEqual([line("spec", 1, { ordinal: 1 }), line("brief", 1, { ordinal: 1 }), item]);
    expect((await read(w, b, 1)).map((r) => r.entry)).toEqual([null, null]);
    await one(w.owner, "update os.jobs set owner_id=$1 where id=$2 returning id", [w.service, a.job]);
    for (const r of [a, b]) {
      expect((await read(w, r, 1)).map((x) => x.entry)).toEqual([null, null]);
      for (const section of ["open_item", "all"]) {
        expect(await page(w, r, 1, section)).toEqual([asHeadline(item)]);
      }
    }
  }));
  test("S Empty desk, budget endpoints, invalid sections, cursors and entry numbers", 30_000, () => stage(async (w) => {
    const r = await start(w);
    for (const budget of [20_000, 400_000]) {
      expect((await read(w, r, 0, budget)).map((x) => [x.section, x.entry])).toEqual([["spec", null], ["brief", null]]);
    }
    for (const section of [...sections, "all"]) {
      // The absent spec and brief have a real row at ordinal 1.
      const after = section === "spec" || section === "brief" ? 1 : 0;
      expect(await page(w, r, 0, section, after), section).toEqual(lastPage(0));
    }
    for (const budget of [null, 19_999, 400_001]) await deny(w, "desk_read", [r.run, budget], "22023");
    for (const [section, after] of [[null, 0], ["", 0], ["ALL", 0], ["canary_section", 0], ["all", null], ["all", -1]]) {
      await deny(w, "desk_headlines", [r.run, section, after], "22023");
    }
    for (const n of [null, -1, 0]) await deny(w, "desk_open", [r.run, n], "22023");
    await deny(w, "desk_open", [r.run, 1], "desk.no_such_entry");
  }));
}
