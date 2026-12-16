import { expect } from "vitest";
import { move, needs, part, ready, scalar, stage, take, type Stage } from "../../runs/fixtures/stage.ts";
import { start, write, type Step } from "../fixtures/desk.ts";
import { asHeadline, lastPage, line, page, read, type Reader } from "../fixtures/slice.ts";

async function giveBack(w: Stage, r: Reader, outcome: "failed" | "done") {
  expect(await scalar(w.engine, "run_end", r.run, outcome)).toBe(outcome);
  await move(w, "part", r.part, "waiting");
}

async function again(w: Stage, r: Reader) {
  await move(w, "part", r.part, "ready");
  const run = await take(w, r.part);
  expect(run).not.toBe(r.run);
  return { ...r, run };
}

async function nextRun(w: Stage, kind: string) {
  const maker = await start(w);
  const job = maker.job;
  const author = await part(w, job, { kind });
  await needs(w, job, author, maker.part);
  expect(await write(w, maker.run, { kind: "result", headline: "First draft" })).toBe(1);
  expect(await scalar(w.engine, "run_end", maker.run, "done")).toBe("done");
  const first = { job, part: author, run: await take(w, author) };
  const addressed = { kind: "note", part: maker.part };
  expect(await write(w, first.run, { ...addressed, headline: "Old" })).toBe(2);
  const other = await part(w, job);
  const elsewhere = { kind: "note", part: other };
  expect(await write(w, first.run, elsewhere)).toBe(3);
  expect(await write(w, first.run, { ...elsewhere, replaces: 3, closes: true })).toBe(4);
  expect(await write(w, first.run, { ...elsewhere, headline: "Still open" })).toBe(5);
  expect(await write(w, first.run, { ...addressed, replaces: 2, headline: "Revise", body: "Fix totals" })).toBe(6);
  await giveBack(w, first, "failed");
  const peer = await ready(w, job, { kind });
  const peerRun = await take(w, peer.part);
  expect(await write(w, peerRun, { ...elsewhere, headline: "Unrelated" })).toBe(7);

  await move(w, "part", maker.part, "waiting");
  const second = await again(w, maker);
  const incoming = kind === "work" ? "note" : "check_note";
  const revision = { ordinal: 6, entry: 6, kind: "note", headline: "Revise", body: "Fix totals", whole: true };
  const received = async (r: Reader, at: number) => (await read(w, r, at))
    .filter((row) => row.kind === "note" || ["note", "check_note", "own_note"].includes(row.section));
  expect(await received(second, 7)).toEqual([
    line(incoming, 7, { ...revision, part: author }),
  ]);
  expect(await write(w, second.run, { kind: "result", headline: "Corrected", replaces: 1 })).toBe(8);
  expect(await scalar(w.engine, "run_end", second.run, "done")).toBe("done");

  // Finishing the need makes its dependent ready again.
  const next = { ...first, run: await take(w, author) };
  expect(next.run).not.toBe(first.run);
  const remaining = { ordinal: 5, entry: 5, kind: "note", headline: "Still open", part: other, whole: true };
  const own = await received(next, 8);
  expect(own).toEqual([
    line("own_note", 8, remaining), line("own_note", 8, { ...revision, part: maker.part }),
  ]);
  expect(await page(w, next, 8, "own_note")).toEqual(own.map(asHeadline));
  const [earlier, handed] = own;
  expect(await page(w, next, 8, "own_note", earlier.ordinal)).toEqual([asHeadline(handed)]);
  expect(await write(w, next.run, { kind: "note", part: handed.part, replaces: handed.entry,
    headline: "Totals verified", closes: true })).toBe(9);
  expect(await received(next, 9)).toEqual([line("own_note", 9, remaining)]);
  expect(await page(w, next, 9, "own_note", remaining.ordinal)).toEqual(lastPage(9));
  expect(await page(w, next, 9, "own_note")).toEqual([asHeadline(line("own_note", 9, remaining))]);
  await giveBack(w, next, "done");

  // A second finding sends the maker back again. Only that order survives.
  expect(await write(w, peerRun, { ...addressed, headline: "Separate" })).toBe(10);
  expect(await scalar(w.engine, "run_end", peerRun, "failed")).toBe("failed");
  const separate = line(incoming, 10, { ordinal: 10, entry: 10, kind: "note", headline: "Separate",
    part: peer.part, whole: true });
  await move(w, "part", maker.part, "waiting");
  const third = await again(w, second);
  expect(await received(third, 10)).toEqual([separate]);
  expect(await page(w, third, 10, incoming)).toEqual([asHeadline(separate)]);
}

export function notes(test: Step) {
  for (const kind of ["check", "walk", "work"]) {
    test("S After rework the next " + kind + " run closes the note handed to it in own_note", 60_000,
      () => stage((w) => nextRun(w, kind)));
  }
}
