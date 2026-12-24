import { expect, test } from "vitest";
import { Agent, Options, base, better, iso, lines, micro, old, seen, unseen } from "./fixtures";
import { check, improved, lost, offer, rules, sameCost } from "./verdict-helpers";

const none = { outcome: "no gain", title: null, lostBy: null, gain: "none" };
const same = { outcome: "offer", title: sameCost, gain: "none", lostBy: null };

function cost(runs: Record<string, Agent>, expected: object, job = "seen", o: Options = {}) {
  return check({ ...o, runs }, expected).verdict.jobs[job];
}
function equalCost(o: Options = {}) {
  return { ...better, runs: seen({ output: 100000 }), ...o };
}

test("V1 exact cold limits, complete verdict and median table", () => {
  const t = base(7);
  const tied = { judge1: "tie", judge2: "tie", to: "tie" };
  const job = {
    holds: true,
    pairsOld: 0,
    pairsNew: 0,
    meanOld: 8,
    meanNew: 8,
    criteria: { true: { old: 8, new: 8 }, plain: { old: 8, new: 8 } }
  };
  const side = { actions: 1, minutes: 5, refusals: 0, startingLoad: 0 };
  expect(t.verdict).toEqual({
    skill: "demo",
    round: 1,
    at: iso("13:00"),
    ...offer,
    rules,
    invalid: { old: [], new: [] },
    warnings: [],
    loopCost: { runs: 10, judges: 2, dollars: 65.4 },
    jobs: {
      seen: {
        ...job,
        ties: 3,
        pairs: { p1: tied, p2: tied, p3: tied },
        old: {
          ...side,
          runs: ["so1", "so2", "so3"],
          dollars: [10, 10, 10],
          coldDollars: [10, 10, 10],
          median: 10,
          coldMedian: 10
        },
        new: {
          ...side,
          runs: ["sn1", "sn2", "sn3"],
          dollars: [9, 9, 9],
          coldDollars: [9, 9, 9],
          median: 9,
          coldMedian: 9
        }
      },
      unseen: {
        ...job,
        ties: 2,
        pairs: { p4: tied, p5: tied },
        old: { ...side, runs: ["uo1", "uo2"], dollars: [2, 2], coldDollars: [2, 2], median: 2, coldMedian: 2 },
        new: {
          ...side,
          runs: ["un1", "un2"],
          dollars: [2.1, 2.1],
          coldDollars: [2.1, 2.1],
          median: 2.1,
          coldMedian: 2.1
        }
      }
    }
  });
  expect(t.md).toBe(lines(
    "OUTCOME offer — same quality, cheaper — gain certain",
    "",
    "| | seen old | seen new | change | unseen old | unseen new | change |",
    "|---|---|---|---|---|---|---|",
    "| dollars | 10.00 | 9.00 | -10.0 % | 2.00 | 2.10 | +5.0 % |",
    "| cold dollars | 10.00 | 9.00 | -10.0 % | 2.00 | 2.10 | +5.0 % |",
    "| actions | 1 | 1 | +0.0 % | 1 | 1 | +0.0 % |",
    "| minutes | 5.00 | 5.00 | +0.0 % | 5.00 | 5.00 | +0.0 % |",
    "| hook refusals | 0 | 0 | n/a | 0 | 0 | n/a |",
    "| starting load | 0 | 0 | n/a | 0 | 0 | n/a |",
    "| score of 10 | 8.00 | 8.00 | +0.00 | 8.00 | 8.00 | +0.00 |",
    "| pairs won | 0 | 0 | ties 3 | 0 | 0 | ties 2 |",
    "",
    "DECIDED BY cold dollars; the dollars row decides one thing only, that the seen job's must fall.",
    "LOOP COST $65.40 (10 runs, 2 judges, all rounds; the session's own reading and writing is not in it)"
  ));
});

test("V2 one millionth above seen limit", () => {
  expect(cost(seen({ child: micro }), none).new.coldMedian).toBe(9.000001);
});

test("V3 one millionth above unseen limit", () => {
  expect(cost(unseen({ child: micro }), none, "unseen").new.coldMedian).toBe(2.100001);
});

test("V4 cold decides even when raw falls", () => {
  expect(cost(seen({ output: 80000, read: 50000 }), offer).new).toMatchObject({ median: 8.05, coldMedian: 9 });
  expect(cost(seen({ output: 80000, read: 50001 }), none).new).toMatchObject({ median: 8.050001, coldMedian: 9.000020 });
});

test("V5 child totals feed the median", () => {
  const child = { model: "m-kid", output: 250000 };
  expect(cost(seen({ output: 80000 }, { output: 80000, child }, { output: 80000, child }), none).new).toMatchObject({ dollars: [8, 10.5, 10.5], median: 10.5, coldMedian: 10.5 });
});

test("V6 an outlier does not move the median", () => {
  const job = cost({ ...old({ output: 100000 }, { output: 100000 }, { output: 400000 }), ...seen({ output: 95000 }) }, none);
  expect(job.old.median).toBe(10);
  expect(job.new.median).toBe(9.5);
});
const spread = old({ output: 100000 }, { output: 120000 }, { output: 140000 });

test("V7 strict separation for certain gain", () => {
  cost({ ...spread, ...seen({ output: 80000 }, { output: 90000 }, { output: 100000 }) }, { ...offer, gain: "probable" });
  cost({ ...spread, ...seen({ output: 80000 }, { output: 90000 }, { output: 99900 }) }, offer);
});

const warmed = old({ output: 80000, read: 100000 });

test("V27 raw seen median must also fall", () => {
  const job = cost({ ...warmed, ...seen({ output: 81000 }) }, none);
  expect(job.old).toMatchObject({ median: 8.1, coldMedian: 10 });
  expect(job.new).toMatchObject({ median: 8.1, coldMedian: 8.1 });
  expect(cost({ ...warmed, ...seen({ output: 80999 }) }, offer).new.median).toBe(8.0999);
});

test("V28 unseen cold limit applies even when raw doubles or falls", () => {
  const warm = { output: 10000, read: 50000 };
  expect(cost({ uo1: warm, uo2: warm }, offer, "unseen").old).toMatchObject({ median: 1.05, coldMedian: 2 });
  expect(cost(unseen({ output: 11000, read: 50000 }), offer, "unseen").new).toMatchObject({ median: 1.15, coldMedian: 2.1 });
  expect(cost(unseen({ output: 11000, read: 50001 }), none, "unseen").new).toMatchObject({ median: 1.150001, coldMedian: 2.100020 });
});

test("V29 confidence uses both sides' cold extremes", () => {
  const a = { output: 80000 };
  const first = cost({ ...spread, ...seen(a, a, { ...a, read: 100000 }) }, { ...offer, gain: "probable" });
  expect(first.new).toMatchObject({ dollars: [8, 8, 8.1], coldDollars: [8, 8, 10] });
  expect(cost({ ...spread, ...seen(a, a, { ...a, read: 99999 }) }, offer).new.coldDollars).toEqual([8, 8, 9.999980]);
  expect(cost({ ...spread, so1: { ...a, read: 100000 }, ...seen({ output: 85000 }) }, offer).old).toMatchObject({ dollars: [8.1, 12, 14], coldDollars: [10, 12, 14] });
});

test("V30 same-cost offer requires a strictly better mean", () => {
  expect(check(equalCost({ plain: 9 }), none).verdict.jobs.seen.meanNew).toBe(8.25);
  const t = check(equalCost(), same);
  expect(t.verdict.jobs.seen).toMatchObject({ meanNew: 8.275, pairsOld: 0, pairsNew: 1 });
  expect(t.md.split("\n")[0]).toBe("OUTCOME offer — better, same cost — gain none");
});

test("V31 same-cost offer also requires more won pairs", () => {
  for (const [votes, wins] of [[[], 0], [["new", "old"], 1], [[["new", "tie"]], 0]] as [Options["votes"], number][]) {
    expect(check(equalCost({ votes }), none).verdict.jobs.seen).toMatchObject({ pairsOld: wins, pairsNew: wins });
  }
});

test("V32 same-cost limit on each job, to one millionth", () => {
  expect(cost(seen({ output: 105000 }), same, "seen", better).new.coldMedian).toBe(10.5);
  expect(cost(seen({ output: 105000, child: micro }), none, "seen", better).new.coldMedian).toBe(10.500001);
  expect(cost({ ...seen({ output: 100000 }), ...unseen({ child: micro }) }, none, "unseen", better).new.coldMedian).toBe(2.100001);
});

test("V33 same-cost limit uses cold medians", () => {
  expect(cost(seen({ output: 100000, read: 25000 }), same, "seen", better).new).toMatchObject({ median: 10.025, coldMedian: 10.5 });
  expect(cost(seen({ output: 100000, read: 25001 }), none, "seen", better).new).toMatchObject({ median: 10.025001, coldMedian: 10.500020 });
  expect(cost({ ...warmed, ...seen({ output: 100000 }) }, same, "seen", better).old).toMatchObject({ median: 8.1, coldMedian: 10 });
});

test("V34 gain precedes same-cost, loss precedes both, unseen improvement alone fails", () => {
  check(better, { ...offer, title: improved });
  check(equalCost({ votes: ["new", "tie", "tie", "old", "old"] }), lost);
  check({
    runs: seen({ output: 100000 }),
    votes: ["tie", "tie", "tie", "new"],
    edit: (p, n, j, letter) => { if (n >= 4) p.scores[letter].plain = 10; }
  }, none);
});
