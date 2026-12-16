import { expect } from "vitest";
import { call, move, one, part, ready, scalar, stage, take, type Stage } from "../../runs/fixtures/stage.ts";
import { args, deny, start, write, type Step } from "../fixtures/desk.ts";
import { asHeadline, line, page, read } from "../fixtures/slice.ts";

async function hiddenHandovers(w: Stage) {
  const owner = await start(w);
  const { job } = owner;
  const makers = [owner.part];
  expect(await write(w, owner.run, { kind: "handover" })).toBe(1);
  while (makers.length < 50) {
    const maker = await ready(w, job);
    makers.push(maker.part);
    const run = await take(w, maker.part);
    expect(await write(w, run, { kind: "handover" })).toBe(makers.length);
  }
  const decision = await write(w, owner.run, { kind: "decision", headline: "Keep both versions" });
  expect(decision).toBe(51);
  expect((await page(w, owner, decision, "all")).map((r) => [r.entry, r.kind, r.part]))
    .toEqual(makers.map((id, i) => [i + 1, "handover", id]));

  const spec = { kind: "spec", body: "Review both", inputs: [decision, 1],
    places: [null, null], reasons: ["selection", "history"] };
  const readers = [];
  for (const kind of ["check", "walk"]) {
    const target = await part(w, job, { kind });
    await deny(w, "desk_write", args(w, owner.run, { ...spec, part: target }), "22023");
    await move(w, "part", target, "ready");
    const reader = { job, part: target, run: await take(w, target) };
    readers.push(reader);
    // Filtering after the page limit would leave this first page empty.
    expect(await page(w, reader, decision, "all"), kind).toEqual([asHeadline(line("decision", decision, {
      ordinal: decision, entry: decision, kind: "decision", headline: "Keep both versions",
    }))]);
  }
  // The same second input is valid for an ordinary work part.
  expect(await write(w, owner.run, { ...spec, part: await part(w, job) })).toBe(52);
  const replacement = await write(w, owner.run, { kind: "handover", replaces: 1 });
  expect(replacement).toBe(53);
  for (const reader of readers) {
    await deny(w, "desk_open", [reader.run, 1], "desk.not_yours");
    await deny(w, "desk_open", [reader.run, replacement], "desk.not_yours");
  }
  expect(await one(w.engine, ...call("desk_open", owner.run, 1)))
    .toMatchObject({ kind: "handover", part: owner.part, replaced_by: replacement });
}

async function reversedClock(w: Stage) {
  const first = await start(w);
  const { job } = first;
  expect(await write(w, first.run, { kind: "result", headline: "First draft" })).toBe(1);
  const target = await part(w, job);
  expect(await write(w, first.run, { kind: "spec", part: target, body: "Read the draft",
    inputs: [1], places: [null], reasons: ["reference"] })).toBe(2);
  expect(await scalar(w.engine, "run_end", first.run, "done")).toBe("done");
  await move(w, "part", target, "ready");
  const reader = { job, part: target, run: await take(w, target) };

  async function draft(stands: boolean) {
    const input = line("input", 2, { ordinal: 1, entry: 1, kind: "result", part: first.part,
      headline: "First draft", whole: true, why: "reference", outcome: "done", stands });
    expect((await read(w, reader, 2)).filter((r) => r.section === "input")).toEqual([input]);
    expect(await page(w, reader, 2, "input")).toEqual([asHeadline(input)]);
    expect((await page(w, reader, 2, "all")).filter((r) => r.kind === "result"))
      .toEqual([{ ...asHeadline(input), why: null }]);
    expect(await one(w.engine, ...call("desk_open", reader.run, 1))).toMatchObject({
      kind: "result", part: first.part, headline: "First draft", replaced_by: null, outcome: "done", stands,
    });
  }
  await draft(true);
  await move(w, "part", first.part, "waiting");
  await move(w, "part", first.part, "ready");

  // Neither claim nor run_end accepts a clock. The owner supplies just this
  // second run, moving its part through the law in the same transactions.
  const second = w.id();
  async function checkClock(status: "working" | "done") {
    expect(await one(w.reader, `select b.number>a.number as later, b.claimed_at<a.claimed_at as claimed_before,
        b.renewed_at<a.renewed_at as renewed_before, b.ended_at<a.ended_at as ended_before, p.status
      from os.runs a join os.runs b using(part_id) join os.parts p on p.id=a.part_id
      where a.id=$1 and b.id=$2`, [first.run, second])).toEqual({
      later: true, claimed_before: true, renewed_before: true, ended_before: status === "done" ? true : null, status,
    });
    await draft(false);
  }

  await w.owner.query("begin");
  await one(w.owner, `insert into os.runs
    (id,job_id,part_id,number,agent_id,opened_by,life,claimed_at,renewed_at,renewed_look)
    select $1,job_id,part_id,number+1,agent_id,opened_by,life,
      claimed_at-interval '1 day',claimed_at-interval '1 day',renewed_look
    from os.runs where id=$2 returning id`, [second, first.run]);
  await move(w, "part", first.part, "working", second);
  await w.owner.query("commit");
  await checkClock("working");

  await w.owner.query("begin");
  await one(w.owner, `update os.runs set ended_at=claimed_at+interval '1 second',outcome='done'
    where id=$1 returning id`, [second]);
  await move(w, "part", first.part, "done", second);
  await w.owner.query("commit");
  // Both runs succeeded. Only their numbers identify which came last.
  await checkClock("done");
}

export function history(test: Step) {
  test("S Fifty hidden handovers leave room for a decision and stay private after replacement", 90_000,
    () => stage(hiddenHandovers));
  test("S A later run by number takes away standing even when its clock goes backwards", 30_000,
    () => stage(reversedClock));
}
