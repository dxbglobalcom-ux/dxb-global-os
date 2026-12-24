import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { base, criteria, files, Fixture, lines, noNotes, pairIds, prompt, read, stopped, tpl, write } from "./fixtures";

let shared: Fixture;
function drawn() { return shared ??= new Fixture({ shared: true }).base(5); }
function untouched(t: Fixture) {
  expect(existsSync(t.path("judges"))).toBe(false);
  expect(t.key.pairs).toEqual({});
}
test("P1 packets, briefs and draw match the first runs by start", () => {
  const t = drawn();
  expect(t.paired).toBe(lines(...[1, 2].map(j => "PROMPT\tjudge\t" + j + "\t1\t" + prompt(t.judgeFile(j)))));
  const pairs = t.key.pairs[1];
  expect(Object.keys(pairs).sort()).toEqual(pairIds);
  for (const j of [1, 2]) {
    expect(files(t.path("judges/1/" + j))).toEqual(["brief.md", "p1.md", "p2.md", "p3.md", "p4.md", "p5.md"]);
    const list = pairIds.map(p => "- " + p + ": " + t.judgeFile(j, p + ".md") + " · criteria: true, plain").join("\n");
    expect(read(t.judgeFile(j)).replace(list, "{{PACKETS}}")).toBe(tpl("judge-brief"));
    for (const [p, job, i, old, fresh] of [
      ["p1", "seen", 1, "so1", "sn1"],
      ["p2", "seen", 2, "so2", "sn2"],
      ["p3", "seen", 3, "so3", "sn3"],
      ["p4", "unseen", 1, "uo1", "un1"],
      ["p5", "unseen", 2, "uo2", "un2"]
    ] as const) {
      expect(pairs[p]).toMatchObject({ job, old, new: fresh });
      const a = pairs[p]["judge" + j + "A"], b = a === "old" ? "new" : "old";
      expect(["old", "new"]).toContain(a);
      const packet = read(t.judgeFile(j, p + ".md"));
      // CONTRACT? §5.6 P1 does not specify the final LF. Use one as in the fenced example.
      expect(packet).toBe(lines(
        "=== JOB ===",
        "Do the " + job + " job.",
        "=== MEASURE ===",
        criteria.trim(),
        "=== A ===",
        `Result of ${job} ${a} ${i}.`,
        "=== B ===",
        `Result of ${job} ${b} ${i}.`,
        "=== END ==="
      ));
      for (const forbidden of [t.copy, t.old, t.loop, "=== RUN NOTES ==="]) expect(packet).not.toContain(forbidden);
    }
  }
});

test("P2 judge two sees every pair reversed", () => {
  const t = drawn();
  for (const p of pairIds) {
    const pair = t.key.pairs[1][p];
    expect([pair.judge1A, pair.judge2A].sort()).toEqual(["new", "old"]);
    const halves = (j: number) => read(t.judgeFile(j, p + ".md")).split("=== A ===\n")[1].split("\n=== END ===")[0].split("\n=== B ===\n");
    const [a, b] = halves(1);
    expect(halves(2)).toEqual([b, a]);
  }
});

test("P3 both sides occur among sixty draws", () => {
  const choices = new Set<string>();
  for (let i = 0; i < 12; i++) {
    const t = new Fixture();
    t.prefix = "draw" + i + "-";
    t.base(5, {}, t.t + "/draw-" + i);
    const pairs = t.key.pairs[1];
    for (const p of pairIds) choices.add(pairs[p].judge1A);
  }
  expect([...choices].sort()).toEqual(["new", "old"]);
}, 30000);
test("P4 reject leaked token and loop path before publishing packets", () => {
  for (const token of [true, false]) {
    const t = base(4, { beforeLock: f => write(f.path("jobs/seen/criteria.md"), criteria + (token ? f.old : f.loop) + "\n") });
    t.fail("pairs", "E_LEAK", "p1", token ? t.old : t.loop);
    untouched(t);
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
