import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { base, criteria, files, Fixture, lines, noNotes, pairIds, judges, judgeLine, badScore, changeRun, secondRuns, json, save, sha, read, stopped, tpl, write } from "./fixtures";

let shared: Fixture;
function drawn() { return shared ??= new Fixture({ shared: true }).base(5); }
function untouched(t: Fixture) {
  expect(existsSync(t.path("judges"))).toBe(false);
  expect(t.key.pairs).toEqual({});
}
test("P1 packets, briefs and draw match the first runs by start", () => {
  const t = drawn();
  expect(t.paired).toBe(lines(...judges.map(j => judgeLine(t, j))));
  const pairs = t.key.pairs[1];
  expect(Object.keys(pairs).sort()).toEqual(pairIds);
  const hashes: Record<string, Record<string, string>> = {};
  const digest = (body: string) => createHash("sha256").update(body).digest("hex");
  for (const j of judges) {
    const ids = j <= 2 ? ["p1", "p2", "p3"] : ["p4", "p5"];
    const names = ["brief.md", ...ids.map(p => p + ".md")];
    expect(files(t.path("judges/1/" + j))).toEqual(names);
    const list = ids.map(p => "- " + p + ": " + t.judgeFile(j, p + ".md") + " · criteria: true, plain").join("\n");
    expect(read(t.judgeFile(j))).toBe(tpl("judge-brief").replace("{{PACKETS}}", () => list));
    hashes[j] = Object.fromEntries(names.map(name => [name, sha(t.judgeFile(j, name))]));
  }
  expect(t.key.judges).toEqual({ 1: hashes });
  for (const [p, job, old, fresh, a, b, j, k] of [
    ["p1", "seen", "so1", "sn1", 1, 4, 1, 2],
    ["p2", "seen", "so2", "sn2", 2, 5, 1, 2],
    ["p3", "seen", "so3", "sn3", 3, 6, 1, 2],
    ["p4", "unseen", "uo1", "un1", 1, 3, 3, 4],
    ["p5", "unseen", "uo2", "un2", 2, 4, 3, 4]
  ] as const) {
    const left = `Result of ${job} run ${a}.`, right = `Result of ${job} run ${b}.`;
    expect(pairs[p]).toEqual({
      job, old, new: fresh, oldResult: digest(left), newResult: digest(right),
      ["judge" + j + "A"]: expect.stringMatching(/^(old|new)$/),
      ["judge" + k + "A"]: expect.stringMatching(/^(old|new)$/)
    });
    for (const judge of [j, k]) {
      const firstOld = pairs[p]["judge" + judge + "A"] === "old";
      const packet = read(t.judgeFile(judge, p + ".md"));
      expect(packet).toBe(lines(
        "=== JOB ===", "Do the " + job + " job.", "=== MEASURE ===", criteria.trim(),
        "=== A ===", firstOld ? left : right, "=== B ===", firstOld ? right : left, "=== END ==="
      ));
      for (const forbidden of [t.copy, t.old, t.loop, "=== RUN NOTES ==="]) expect(packet).not.toContain(forbidden);
    }
  }
});

test("P2 the two judges of each job see reversed packets", () => {
  const t = drawn();
  for (const p of pairIds) {
    const pair = t.key.pairs[1][p];
    const [first, second] = ["p4", "p5"].includes(p) ? [3, 4] : [1, 2];
    expect([pair["judge" + first + "A"], pair["judge" + second + "A"]].sort()).toEqual(["new", "old"]);
    const halves = (j: number) => read(t.judgeFile(j, p + ".md")).split("=== A ===\n")[1].split("\n=== END ===")[0].split("\n=== B ===\n");
    const [a, b] = halves(first);
    expect(halves(second)).toEqual([b, a]);
  }
});

test("P3 both sides occur among sixty draws", () => {
  const choices = new Set<string>();
  for (let i = 0; i < 12; i++) {
    const t = new Fixture();
    t.prefix = "draw" + i + "-";
    t.base(5, {}, t.t + "/draw-" + i);
    const pairs = t.key.pairs[1];
    for (const p of ["p1", "p2", "p3"]) choices.add(pairs[p].judge1A);
    for (const p of ["p4", "p5"]) choices.add(pairs[p].judge3A);
  }
  expect([...choices].sort()).toEqual(["new", "old"]);
}, 30000);
test("P4 reject leaked token and loop path before publishing packets", () => {
  for (const token of [true, false]) {
    const t = base(4);
    const page = "jobs/seen/criteria.md", path = t.path("lock.json");
    write(t.path(page), criteria + (token ? t.old : t.loop) + "\n");
    const lock = json(path);
    lock.files[page] = sha(t.path(page));
    save(path, lock);
    t.fail("pairs", "E_LEAK", "p1", token ? t.old : t.loop);
    untouched(t);
    expect.soft(t.key.judges).toEqual({});
  }
});

test("P5 missing markers exclude a run and a fourth replaces it", () => {
  const t = base(4, { runs: { sn3: { final: noNotes } } });
  t.fail("pairs", "E_RUNS", "seen new 2/3", "sn3", "markers");
  t.add("sn4", "sn", 4, "11:30");
  t.pairs();
  expect(t.key.pairs[1].p3.new).toBe("sn4");
});

test("P6 only first three valid starts count", () => {
  const t = base(4);
  t.add("fourth", "sn", 4, "11:03");
  t.pairs();
  const pairs = t.key.pairs[1];
  expect([pairs.p1.new, pairs.p2.new, pairs.p3.new]).toEqual(["sn1", "sn2", "sn3"]);
});

test("P7 changed criteria", () => {
  const t = base(4);
  write(t.path("jobs/seen/criteria.md"), criteria + " ");
  t.fail("pairs", "E_LOCK_CHANGED", "jobs/seen/criteria.md");
});

test("P8 never redraw pairs", () => { base(5).fail("pairs", "E_EXISTS"); });

test("P9 no round", () => { base(2).fail("pairs", "E_NO_ROUND"); });

test("P10 no judges for two unfinished runs, one is allowed", () => {
  const t = base(4);
  stopped(t);
  t.fail("pairs", "E_LOST", "lateSeen", "lateUnseen");
  untouched(t);
  const one = base(4);
  stopped(one, false);
  one.pairs("12:00");
  expect(Object.keys(one.key.pairs[1]).sort()).toEqual(pairIds);
});

test("P11 running precedes loss until the exact cutoff", () => {
  const t = base(4);
  stopped(t);
  t.time = "11:45:59";
  expect(t.fail("pairs", "E_RUNNING", "lateUnseen")).not.toContain("lateSeen");
  untouched(t);
  t.time = "11:46:00";
  t.fail("pairs", "E_LOST", "lateSeen", "lateUnseen");
  const one = base(4);
  stopped(one, false);
  one.time = "11:40";
  one.fail("pairs", "E_RUNNING", "lateSeen");
});

test("P12 cap stops a due run but allows judging, retries and verdict", () => {
  const cap = "65.20";
  const t = base(4, { cap });
  expect(t.run("brief").split("\n")[0]).toBe("DUE none");
  const all = judges.map(j => judgeLine(t, j));
  expect(t.pairs()).toBe(lines(...all));
  const prompts = () => t.run("brief").split("\n").filter(row => row.startsWith("PROMPT"));
  expect(prompts()).toEqual(all);
  t.judges(badScore);
  t.time = "13:00";
  expect(prompts()).toEqual([all[0]]);
  expect(base(7, { cap }).verdict).toMatchObject({
    outcome: "offer", title: "same quality, cheaper", gain: "certain", loopCost: { runs: 10, judges: 4, dollars: 65.600000 }
  });
  const f = base(4, { cap, runs: { sn3: { unfinished: true } } });
  expect(f.fail("brief", "E_CAP").match(/\$65\.20/g)).toHaveLength(2);
});

test("P13 fixed old run changes precede missing runs and duplicate draws", () => {
  const t = base(5);
  changeRun(t, "so1", "cut");
  t.fail("pairs", "E_JUDGED_CHANGED", "so1", "close");
  for (const change of ["cut", "replace"] as const) {
    const f = secondRuns();
    changeRun(f, "uo1", change);
    f.fail("pairs", "E_JUDGED_CHANGED", "uo1", "close");
    expect(existsSync(f.path("judges/2"))).toBe(false);
  }
});
