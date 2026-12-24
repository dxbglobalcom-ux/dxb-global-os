import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { Options, Fixture, base, beta, complete, criteria, demo, iso, json, lines, load, noNotes, read, save, seen, sha, shortRound, stopped, write } from "./fixtures";
import { check, improved, lost, offer, rules } from "./verdict-helpers";

const unfinished = { outcome: "lost", title: null, lostBy: "unfinished runs", gain: "none", offer: null, jobs: null, warnings: [] };
const pending = (agentId: string) => ({ agentId, why: ["unfinished"] });
const missing = (agentId: string) => ({ agentId, why: ["markers"] });
const unseenLost: Options = { votes: ["tie", "tie", "tie", "old", "old"] };

function noVerdict(t: Fixture, code: string, ...details: string[]) {
  const detail = t.fail("verdict", code, ...details);
  expect(existsSync(t.report("verdict.json"))).toBe(false);
  return detail;
}
function invalidReply(t: Fixture, reason: string, j = 1) {
  const detail = noVerdict(t, "E_REPLY", reason);
  expect(detail).toMatch(new RegExp("judge " + j + "\\b"));
}

test("V8 weighted mean at and below the quality floor", () => {
  expect(check({ plain: 7 }, offer).verdict.jobs.seen).toMatchObject({ meanNew: 7.75, holds: true });
  const t = check({ plain: 6.9 }, { ...lost, gain: "certain" });
  expect(t.verdict.jobs.seen).toMatchObject({ meanNew: 7.725, holds: false });
  expect(t.md.split("\n")[0]).toBe("OUTCOME lost — by quality");
});

test("V9 better requires strictly more than a quarter point", () => {
  expect(check({ plain: 9 }, offer).verdict.jobs.seen.meanNew).toBe(8.25);
  expect(check({ plain: 9.1 }, { ...offer, title: improved }).verdict.jobs.seen.meanNew).toBe(8.275);
});

test("V10 won pairs protect quality independently of mean", () => {
  expect(check({ votes: ["new", "old", "tie"] }, offer).verdict.jobs.seen).toMatchObject({ holds: true, pairsOld: 1, pairsNew: 1 });
  expect(check({ votes: ["new", "old", "old"] }, lost).verdict.jobs.seen).toMatchObject({ holds: false, pairsOld: 2, pairsNew: 1 });
});

test("V11 split votes are ties", () => {
  expect(check({ votes: [["new", "old"], ["old", "tie"], "old"] }, lost).verdict.jobs.seen.pairs).toEqual({
    p1: { judge1: "new", judge2: "old", to: "tie" },
    p2: { judge1: "old", judge2: "tie", to: "tie" },
    p3: { judge1: "old", judge2: "old", to: "old" }
  });
});

test("V12 choosing A everywhere cancels position bias", () => {
  const { seen, unseen } = check({ votes: ["A", "A", "A", "A", "A"] }, offer).verdict.jobs;
  expect([seen.pairs.p1.to, seen.pairs.p2.to, seen.pairs.p3.to, unseen.pairs.p4.to, unseen.pairs.p5.to]).toEqual(["tie", "tie", "tie", "tie", "tie"]);
});

test("V13 unseen alone can lose", () => {
  expect(check(unseenLost, lost).verdict.jobs).toMatchObject({ seen: { holds: true }, unseen: { holds: false } });
});

test("V14 quality loss precedes no gain", () => {
  expect(check({ ...unseenLost, runs: seen({ output: 90001 }) }, { ...lost, gain: "none" }).verdict.jobs.seen.new.median).toBe(9.0001);
});
const wrong = 'WRONG new "Result of seen run 4.": made up';
function errors(all: boolean): Options {
  return {
    edit: (p, n, j, letter) => {
      if (j !== 1 && j !== 3) return;
      if (n === 1) p.wrong.push({ in: letter, quote: "Result of seen run 4.", why: "made up" });
      if (all && n === 2) p.wrong.push({ in: letter, quote: "never written", why: "also" });
      if (all && n === 4) p.wrong.push({ in: letter, quote: "UNSEEN-SECRET quote", why: "UNSEEN-SECRET why" });
    }
  };
}
test("V15 reveal seen reasons only and flag absent quotes", () => {
  const t = check({ ...unseenLost, ...errors(true) }, lost);
  for (const line of [
    "Seen reason p1 1.",
    "Seen reason p3 2.",
    wrong,
    'WRONG new "never written": also (quote not found in the result)',
    "| criterion | old | new |",
    "| true | 8.00 | 8.00 |",
    "| plain | 8.00 | 8.00 |",
    "UNSEEN quality not held"
  ]) expect(t.next.split("\n")).toContain(line);
  const rows = t.next.split("\n").filter(Boolean);
  expect(rows.slice(rows.indexOf("Seen reason p3 2.") + 1, rows.indexOf("| criterion | old | new |"))).toEqual([
    "CLOSING 1 Seen closing 1.", "CLOSING 2 Seen closing 2."
  ]);
  for (const page of [read(t.report("verdict.json")), t.md, t.next]) expect(page).not.toContain("UNSEEN-SECRET");
});

test("V16 an offer still reports wrong statements", () => {
  expect(check(errors(false), offer).next.split("\n")).toContain(wrong);
});
function changeTime(t: Fixture, time: string) {
  const path = t.path("lock.json");
  save(path, { ...json(path), at: iso(time) });
}
test("V17 lock content and millisecond ordering", () => {
  const t = base(6);
  write(t.path("jobs/seen/criteria.md"), criteria + " ");
  noVerdict(t, "E_LOCK_CHANGED");
  const f = base(6);
  changeTime(f, "09:00:00.001");
  noVerdict(f, "E_LOCK_LATE");
  changeTime(f, "09:00:00.000");
  expect(f.decide()).toMatchObject(offer);
});

test("V18 earliest invalid run also sets the lock deadline", () => {
  const t = base(6);
  t.add("early", "so", 4, "08:59", { final: noNotes });
  changeTime(t, "08:59:30");
  noVerdict(t, "E_LOCK_LATE", "early");
});

test("V19 recheck a paired run after transcript truncation", () => {
  const t = base(6);
  const path = t.transcript("sn1");
  write(path, lines(...read(path).trimEnd().split("\n").slice(0, -1)));
  noVerdict(t, "E_RUNS", "sn1");
});

test("V20 validate every reply field, boundaries, fence and absent judge", () => {
  const t = base(6);
  const bad: ((body: any, p: any) => void)[] = [
    (_, p) => { p.scores.A.true = 10.5; },
    (_, p) => { p.scores.A.true = "8"; },
    (_, p) => { delete p.scores.B.plain; },
    (_, p) => { p.scores.A.extra = 8; },
    (_, p) => { p.winner = "C"; },
    body => { body.pairs.pop(); },
    (body, p) => { body.pairs.push(p); },
    (body, p) => { body.pairs.push({ ...p, pair: "p4" }); },
    (_, p) => { p.wrong.push({ in: "A", quote: "", why: "absent" }); }
  ];
  for (const change of bad) {
    t.judge(1, {
      transform: body => {
        change(body, body.pairs[0]);
        return JSON.stringify(body);
      }
    });
    invalidReply(t, "form");
  }
  t.judge(1, { transform: body => JSON.stringify(body) + " trailing" });
  invalidReply(t, "json");
  // Use a clean workspace for the absent judge, without an earlier filed reply.
  const absent = base(5);
  absent.judge(1);
  absent.judge(3);
  absent.judge(4);
  absent.time = "13:00";
  invalidReply(absent, "no reply", 2);
  t.judge(1, {
    edit: p => {
      p.scores.A = { true: 0, plain: 10 };
      p.scores.B = { true: 0, plain: 10 };
    }
  });
  expect(t.decide()).toMatchObject(offer);
  t.judge(1, { transform: body => "\x60\x60\x60json\n" + JSON.stringify(body) + "\n\x60\x60\x60" });
  expect(t.decide()).toMatchObject(offer);
}, 15000);
test("V21 first valid retry wins, failed judge still costs money", () => {
  const t = base(6, { edit: (p, n, j) => { if (j === 1 && n === 1) p.scores.A.true = 10.5; } });
  t.judge(1, {}, "retry", "12:30");
  expect(t.decide()).toMatchObject({ ...offer, loopCost: { runs: 10, judges: 5, dollars: 65.700000 } });
});

test("V22 no pairs", () => { noVerdict(base(4), "E_NO_PAIRS"); });

test("V23 ordered warnings leave weighted result intact", () => {
  const t = new Fixture();
  const call = load(t.live + "/SKILL.md");
  t.base(7, {
    judge2: { model: "m-run" },
    runs: { sn1: { calls: [call, call] } },
    votes: [["new", "tie"]],
    edit: (p, n, j, letter) => { if (n === 1 && j === 1) p.scores[letter].true = 7; }
  });
  const warnings = [
    "judge 2 is of the runner's model",
    "run sn1 reached the live skill 2 times",
    "judge 1, p1: the winner has the lower score"
  ];
  expect(t.rec("sn1")).toMatchObject({ touchedLive: 2, valid: true });
  expect(t.verdict).toMatchObject({ ...offer, warnings, jobs: { seen: { meanNew: 7.875, pairs: { p1: { to: "tie" } } } } });
  expect(t.md.split("\n").filter(r => r.startsWith("WARNING "))).toEqual(warnings.map(w => "WARNING " + w));
});

test("V24 matching seal cannot override missing ruling", () => {
  const t = base(6);
  const path = t.copyPath + "/SKILL.md";
  write(path, demo.replace(beta + "\n", ""));
  const key = t.key;
  key.sides[t.copy].files["SKILL.md"].sha256 = sha(path);
  save(t.path("key.json"), key);
  noVerdict(t, "E_MARKS", "beta-2026-01-02");
});

test("V25 invalid runs are listed and paid for", () => {
  const t = base(4, { runs: { sn3: { final: noNotes } } });
  t.add("sn4", "sn", 4, "11:30");
  t.pairs();
  t.judges();
  expect(t.decide()).toMatchObject({ invalid: { new: [missing("sn3")] }, loopCost: { runs: 11, judges: 4, dollars: 74.600000 } });
  expect(t.md.split("\n")).toContain("INVALID sn3 seen new: markers");
});

test("V26 repeatable verdict except for its clock", () => {
  const t = base(7);
  const first = t.verdict;
  expect(t.decide()).toEqual(first);
  expect(t.decide("13:01")).toEqual({ ...first, at: iso("13:01") });
});

test("V35 one unfinished and two missing markers do not lose", () => {
  const t = base(4);
  t.add("sn4", "sn", 4, "11:03", { unfinished: true });
  t.add("sn5", "sn", 5, "11:04", { final: noNotes });
  t.add("sn6", "sn", 6, "11:05", { final: noNotes });
  t.pairs();
  t.judges();
  expect(t.decide()).toMatchObject({
    ...offer,
    invalid: { new: [pending("sn4"), missing("sn5"), missing("sn6")] },
    loopCost: { runs: 13, judges: 4, dollars: 92.600000 }
  });
});

test("V36 two unfinished lose before pairs, include child action and no-call case", () => {
  for (const noCall of [false, true]) {
    const t = shortRound(noCall);
    expect(t.decide()).toEqual({
      skill: "demo",
      round: 1,
      at: iso("13:00"),
      rules,
      ...unfinished,
      invalid: { old: [], new: [pending("u1"), pending("u2")] },
      loopCost: { runs: 5, judges: 0, dollars: 48 }
    });
    expect(t.md).toBe(lines(
      "OUTCOME lost — by unfinished runs",
      "",
      "LOOP COST $48.00 (5 runs, 0 judges, all rounds; the session's own reading and writing is not in it)",
      "INVALID u1 seen new: unfinished",
      "INVALID u2 seen new: unfinished"
    ));
    expect(t.next).toBe(lines(
      "# Round 2: work list",
      "OUTCOME lost — by unfinished runs",
      "UNFINISHED u1 seen: last action 3.2",
      noCall ? "UNFINISHED u2 seen: last action none" : "UNFINISHED u2 seen: last action 1"
    ));
  }
});

test("V37 unfinished loss overrides existing pairs, judges and changed page", () => {
  const t = base(6);
  stopped(t);
  write(t.path("jobs/seen/criteria.md"), criteria + " ");
  expect(t.decide()).toMatchObject({ ...unfinished, loopCost: { runs: 12, judges: 4, dollars: 76.700000 } });
  expect(t.next).toBe(lines(
    "# Round 2: work list",
    "OUTCOME lost — by unfinished runs",
    "UNFINISHED lateSeen seen: last action 1",
    "UNFINISHED lateUnseen unseen"
  ));
});

test("V38 unfinished old runs affect only reporting and cost", () => {
  const t = base(4);
  t.add("so4", "so", 4, "09:03", { unfinished: true });
  t.add("so5", "so", 5, "09:04", { unfinished: true });
  t.pairs();
  t.judges();
  expect(t.decide()).toMatchObject({
    ...offer,
    invalid: { old: [pending("so4"), pending("so5")] },
    loopCost: { runs: 12, judges: 4, dollars: 85.600000 }
  });
  expect(t.md.split("\n").filter(r => r.startsWith("INVALID "))).toEqual(["INVALID so4 seen old: unfinished", "INVALID so5 seen old: unfinished"]);
});

test("V39 completed transcripts cancel the earlier unfinished loss", () => {
  const t = shortRound();
  expect.soft(t.decide()).toMatchObject(unfinished);
  complete(t, "u1");
  complete(t, "u2");
  t.fail("verdict", "E_NO_PAIRS");
});

test("V40 last active run reaches ten minutes exactly", () => {
  const t = shortRound();
  t.time = "11:15:59";
  expect(noVerdict(t, "E_RUNNING", "u2")).not.toContain("u1");
  expect(t.decide("11:16:00")).toMatchObject(unfinished);
});

test("V41 one active new run or child delays verdict, an old run does not", () => {
  for (const child of [false, true]) {
    const t = base(6);
    t.add(
      "late",
      "sn",
      4,
      "12:50",
      { unfinished: true, ...(child ? { end: "12:51", child: { start: "12:51", end: "12:55" } } : {}) }
    );
    t.time = child ? "13:04:59" : "13:00";
    noVerdict(t, "E_RUNNING", "late");
    expect(t.decide("13:05:00")).toMatchObject({ ...offer, invalid: { new: [pending("late")] } });
  }
  const t = base(6);
  t.add("late", "so", 4, "12:50", { unfinished: true });
  expect(t.decide()).toMatchObject(offer);
});

test("V42 unfinished judge transitions from running to invalid reply", () => {
  const t = base(6, { judge2: { start: "12:50", unfinished: true } });
  noVerdict(t, "E_RUNNING", "j2");
  t.time = "13:05:00";
  invalidReply(t, "unfinished", 2);
});
