import { expect, test } from "vitest";
import { base, demo, executable, files, newTool, oldTool, pairIds, read, save, shortRound, write } from "./fixtures";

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
function next() {
  const t = base(7, { plain: 6.9 });
  expect(t.verdict.outcome).toBe("lost");
  const prior = t.copy;
  t.startRound("13:05");
  expect(t.copy).not.toBe(prior);
  expect(t.info.round).toBe(2);
  expect(read(t.copyPath + "/tool.sh")).toBe(newTool);
  return t;
}
test("N2 second round inherits the lost copy", () => { next(); });

test("N3 four rounds maximum", () => {
  const t = base(1);
  save(t.path("loop.json"), { ...t.info, round: 4 });
  save(t.path("rounds/4/verdict.json"), { outcome: "lost" });
  t.fail("round", "E_ROUNDS");
});

test("N4 second round reuses the first draw's old runs", () => {
  const t = next();
  const first = t.key.pairs[1];
  write(t.copyPath + "/tool.sh", newTool + "echo next\n");
  t.prefix = "second";
  const out = t.issue("13:10");
  expect(out.split("\n").filter(r => r.startsWith("PROMPT")).map(r => r.split("\t").slice(1, 4))).toEqual([["seen", "new", "3"], ["unseen", "new", "2"]]);
  t.step4({}, true, true);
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
