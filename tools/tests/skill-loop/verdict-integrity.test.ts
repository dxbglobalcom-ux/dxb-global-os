import { existsSync, rmSync } from "node:fs";
import { expect, test } from "vitest";
import { base, changeRun, Fixture, read, save, secondRuns, stopped, write } from "./fixtures";
import { offer } from "./verdict-helpers";

function refuse(t: Fixture, code: string, ...details: string[]) {
  const error = t.fail("verdict", code, ...details);
  expect(existsSync(t.report("verdict.json"))).toBe(false);
  return error;
}

test("V43 changing a paired result invalidates the draw, changing notes does not", () => {
  const t = base(6);
  const path = t.transcript("sn1"), before = read(path);
  changeRun(t, "sn1", "replace");
  refuse(t, "E_JUDGED_CHANGED", "sn1");
  const notes = before.replace("=== RUN NOTES ===\\nnone", "=== RUN NOTES ===\\nRevised.");
  expect(notes).not.toBe(before);
  write(path, notes);
  expect(t.decide()).toMatchObject(offer);
});

test.each(["1/p1.md", "4/p5.md", "2/brief.md", "3/p4.md"])("V44 changed or missing judges/1/%s", file => {
  const t = base(6);
  const name = "judges/1/" + file, path = t.path(name);
  if (file === "3/p4.md") rmSync(path);
  else if (file.endsWith("brief.md")) write(path, read(path) + " ");
  else write(path, read(path).replace("JOB", "JOb"));
  refuse(t, "E_JUDGED_CHANGED", name);
});

test("V45 reversing the votes in the key breaks packet consistency", () => {
  const t = base(6, { plain: 6.9 });
  const key = t.key;
  for (const id of ["p1", "p2", "p3"]) {
    const pair = key.pairs[1][id];
    [pair.judge1A, pair.judge2A] = [pair.judge2A, pair.judge1A];
  }
  save(t.path("key.json"), key);
  refuse(t, "E_JUDGED_CHANGED", "judges/1/1/p1.md");
});

test("V46 verdict checks the fixed job before judging", () => {
  const t = base(6);
  write(t.path("jobs/seen/job.md"), "Another job.");
  refuse(t, "E_JOB_CHANGED", "jobs/seen/job.md");
});

test("V47 finished parents wait for active children except on the old side", () => {
  const child = { start: "12:50", unfinished: true, model: "m-kid" };
  for (const id of ["sn1", "j2", "so1"]) {
    const t = base(6);
    if (id === "j2") t.judge(2, { judge2: { child } });
    else if (id === "sn1") t.add(id, "sn", 1, "11:00", { child });
    else t.add(id, "so", 1, "09:00", { child });
    if (id === "so1") expect(t.decide()).toMatchObject(offer);
    else {
      t.time = "13:04:59";
      expect(refuse(t, "E_RUNNING", id)).not.toContain(id + "kid");
      expect(t.decide("13:05:00")).toMatchObject(offer);
    }
  }
});

test("V58 compare exact criterion and packet names independently of order", () => {
  const t = base(6);
  for (const scores of [{ "plain,true": 8 }, { True: 8, plain: 8 }, { "true ": 8, plain: 8 }]) {
    t.judge(1, { edit(p, n) { if (n === 1) p.scores = { A: scores, B: scores }; } });
    refuse(t, "E_REPLY", "judge 1", "form");
  }
  t.judge(1, { transform(body) {
    body.pairs = [{ ...body.pairs[0], pair: "p1,p2,p3" }];
    return JSON.stringify(body);
  } });
  refuse(t, "E_REPLY", "judge 1", "form");
  t.judge(1);
  t.judge(3, { edit(p, n) { if (n === 4) p.scores.A.true = 10.5; } });
  refuse(t, "E_REPLY", "judge 3", "form");
  t.judge(3);
  t.judge(1, { edit(p, n) {
    if (n === 1) p.scores = { A: { plain: 8, true: 8 }, B: { plain: 8, true: 8 } };
  } });
  expect(t.decide()).toMatchObject(offer);
});

test("V59 omit blank closing and collapse the other's whitespace", () => {
  const t = base(7, { transform(body, j) {
    if (j === 1) body.closing = "   ";
    if (j === 2) body.closing = "Two\nlines.";
    return JSON.stringify(body);
  } });
  expect(t.next.split("\n").filter(line => line.startsWith("CLOSING"))).toEqual(["CLOSING 2 Two lines."]);
});

test("V60 fixed old runs precede E_RUNS and E_NO_PAIRS but not unfinished loss", () => {
  for (const kind of ["cut", "replace"] as const) {
    const t = base(6);
    changeRun(t, "so1", kind);
    refuse(t, "E_JUDGED_CHANGED", "so1", "close");
    if (kind === "cut") {
      stopped(t);
      expect(t.decide()).toMatchObject({ outcome: "lost", lostBy: "unfinished runs" });
    }
  }
  const f = secondRuns();
  changeRun(f, "so1", "cut");
  refuse(f, "E_JUDGED_CHANGED", "so1", "close");
});
