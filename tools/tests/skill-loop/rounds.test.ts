import { expect, test } from "vitest";
import { base, demo, executable, files, newTool, oldTool, pairIds, read, nextCopy, secondRuns, noNotes, shortRound, write } from "./fixtures";

test("N1 first round starts from the unmodified snapshot, unsealed", () => {
  const t = base(2);
  t.startRound();
  expect(t.info.round).toBe(1);
  expect(files(t.path("sides"))).toEqual([t.old, t.copy].sort());
  expect(files(t.copyPath)).toEqual(["SKILL.md", "tool.sh"]);
  expect(read(t.copyPath + "/SKILL.md")).toBe(demo);
  expect(read(t.copyPath + "/tool.sh")).toBe(oldTool);
  expect(executable(t.copyPath + "/tool.sh")).toBe(true);
  expect(t.key.sides[t.copy]).toEqual({ side: "new", round: 1, sealedAt: null, files: null });
  t.fail("round", "E_NO_VERDICT");
});
test("N2 second round inherits the lost copy", () => { nextCopy(); });

test("N3 four real losses exhaust the rounds", () => {
  const t = shortRound();
  expect(t.decide().outcome).toBe("lost");
  for (const [prefix, start, end] of [["r2", "14", "15"], ["r3", "16", "17"], ["r4", "18", "19"]]) {
    t.startRound(start + ":00");
    write(t.copyPath + "/tool.sh", newTool + "echo " + prefix + "\n");
    t.prefix = prefix;
    t.issue(start + ":05");
    t.add("a", "sn", 1, start + ":10", { unfinished: true });
    t.add("b", "sn", 2, start + ":11", { unfinished: true });
    expect(t.decide(end + ":00").outcome).toBe("lost");
  }
  expect(t.info.round).toBe(4);
  t.fail("round", "E_ROUNDS");
});

test("N4 second round reuses the first draw's old runs", () => {
  const t = secondRuns();
  const first = t.key.pairs[1];
  const out = t.second;
  expect(out.split("\n").filter(r => r.startsWith("PROMPT")).map(r => r.split("\t").slice(1, 4))).toEqual([["seen", "new", "3"], ["unseen", "new", "2"]]);
  expect(pairIds.map(id => first[id].old)).toEqual(["so1", "so2", "so3", "uo1", "uo2"]);
  t.pairs("14:40");
  const second = t.key.pairs[2];
  for (const p of pairIds) {
    expect(second[p].old).toBe(first[p].old);
    expect(second[p].new).toBe("second" + first[p].new);
  }
});

test("N5 only this round's unfinished runs can lose it", () => {
  const t = shortRound();
  expect(t.decide().lostBy).toBe("unfinished runs");
  t.startRound("13:05");
  write(t.copyPath + "/tool.sh", newTool + "echo next\n");
  const out = t.issue("13:10");
  expect(out.split("\n").filter(r => r.startsWith("PROMPT")).map(r => r.split("\t").slice(1, 4))).toEqual([["seen", "new", "3"], ["unseen", "old", "2"], ["unseen", "new", "2"]]);
  t.step4({}, true);
  t.add("late", "sn", 4, "14:03", { unfinished: true });
  t.pairs("14:40");
  t.judges({}, true);
  expect(t.paired.trim().split("\n")).toHaveLength(4);
  expect(t.decide("16:00")).toMatchObject({ outcome: "offer", lostBy: null, invalid: { new: [{ agentId: "late", why: ["unfinished"] }] } });
});

test("N6 block the next round until ten minutes of silence", () => {
  const t = base(7);
  t.add("late", "sn", 4, "13:00", { unfinished: true });
  t.time = "13:14:59";
  t.fail("round", "E_RUNNING", "late");
  expect(t.info.round).toBe(1);
  expect(files(t.path("sides"))).toHaveLength(2);
  t.startRound("13:15:00");
  expect(t.info.round).toBe(2);
});

test("N7 insist on three valid old runs before opening round one", () => {
  const t = base(2, { runs: { so3: { final: noNotes } } });
  t.fail("round", "E_RUNS", "seen old 2/3", "so3", "markers");
  expect(t.info.round).toBe(0);
  expect(files(t.path("sides"))).toEqual([t.old]);
  t.add("so4", "so", 4, "09:03");
  t.startRound();
  base("firstBrief").fail("round", "E_RUNS", "seen old 0/3");
});
