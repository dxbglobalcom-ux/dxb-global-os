import { createHash } from "node:crypto";
import { basename } from "node:path";
import { expect, test } from "vitest";
import { Fixture, base, changeRun, json, lines, micro, newTool, read, save, seen, shortRound, write } from "./fixtures";
import { offer } from "./verdict-helpers";

const hash = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");

// §4.9 expanded for BASE, with the path order, bits, identities and costs fixed here.
function baseId(t: Fixture) {
  const key = t.key, lock = json(t.path("lock.json"));
  const old = key.sides[t.old].files, copy = key.sides[t.copy].files;
  const rows = [
    "offer\t1", "skill\t" + t.info.skill, "loop\t" + basename(t.loop), "round\t1",
    "old\tSKILL.md\t" + old["SKILL.md"].sha256 + "\t-",
    "old\ttool.sh\t" + old["tool.sh"].sha256 + "\tx",
    "copy\tSKILL.md\t" + copy["SKILL.md"].sha256 + "\t-",
    "copy\ttool.sh\t" + copy["tool.sh"].sha256 + "\tx",
    "job\tseen\t" + key.jobs.seen, "job\tunseen\t" + key.jobs.unseen,
    "criteria\tseen\t" + lock.files["jobs/seen/criteria.md"],
    "criteria\tunseen\t" + lock.files["jobs/unseen/criteria.md"]
  ];
  for (const name of [
    "1/brief.md", "1/p1.md", "1/p2.md", "1/p3.md", "2/brief.md", "2/p1.md", "2/p2.md", "2/p3.md",
    "3/brief.md", "3/p4.md", "3/p5.md", "4/brief.md", "4/p4.md", "4/p5.md"
  ]) {
    const [j, file] = name.split("/");
    rows.push("judged\t" + name + "\t" + key.judges[1][j][file]);
  }
  for (const [pair, side, id, amount] of [
    ["p1", "old", "so1", "10.000000"], ["p1", "new", "sn1", "9.000000"],
    ["p2", "old", "so2", "10.000000"], ["p2", "new", "sn2", "9.000000"],
    ["p3", "old", "so3", "10.000000"], ["p3", "new", "sn3", "9.000000"],
    ["p4", "old", "uo1", "2.000000"], ["p4", "new", "un1", "2.100000"],
    ["p5", "old", "uo2", "2.000000"], ["p5", "new", "un2", "2.100000"]
  ]) {
    const record = t.rec(id);
    expect(record.total).toMatchObject({ dollars: Number(amount), coldDollars: Number(amount) });
    rows.push(["run", pair, side, record.agentId, key.pairs[1][pair][side + "Result"], amount, amount].join("\t"));
  }
  for (const j of [1, 2, 3, 4]) rows.push(["reply", j, "j" + j, hash(t.replies["j" + j])].join("\t"));
  rows.push("outcome\toffer\tsame quality, cheaper");
  return hash(lines(...rows)).slice(0, 16);
}

function extra(t: Fixture) { t.add("so4", "so", 4, "13:05"); }
function reasons(t: Fixture) {
  t.judge(2, { edit(p, n) { if (n === 1) p.reasons = "Other words."; } });
}
const v2 = { runs: seen({ child: micro }) }, v8 = { plain: 6.9 };

test("V54 bind the exact BASE offer and ignore an unpaired run", () => {
  const t = base(7);
  const id = baseId(t);
  expect(t.verdict.offer).toBe(id);
  expect(t.decide("13:30").offer).toBe(id);
  extra(t);
  expect(t.decide("13:31")).toMatchObject({ offer: id, loopCost: { runs: 11 } });
  for (const options of [v2, v8]) {
    const f = base(7, options);
    expect(f.verdict.offer).toBeNull();
    expect(f.md).not.toMatch(/^OFFER /m);
  }
});

test("V55 a reply or paired cost changes the id reversibly, distinct loops differ", () => {
  const t = base(7);
  const id = t.verdict.offer;
  expect(id).toMatch(/^[a-f0-9]{16}$/);
  for (const agent of ["j2", "sn1"]) {
    const path = t.transcript(agent), original = read(path);
    if (agent === "j2") reasons(t);
    else t.add("sn1", "sn", 1, "11:00", { output: 89999 });
    const updated = t.decide();
    expect(updated).toMatchObject(offer);
    expect(updated.offer).toMatch(/^[a-f0-9]{16}$/);
    expect(updated.offer).not.toBe(id);
    write(path, original);
    expect(t.decide().offer).toBe(id);
  }
  // CONTRACT? V55 identical texts cannot include §7 absolute prompts across loops. Keep results and replies identical.
  const ids = ["one", "two"].map(name => {
    const f = new Fixture();
    f.base(7, {}, f.t + "/" + name);
    expect(f.verdict.offer).toBe(baseId(f));
    return f.verdict.offer;
  });
  expect(ids[0]).not.toBe(ids[1]);
});

function same(t: Fixture, value: string) {
  t.time = "14:00";
  expect(t.run("verdict", "--check")).toBe("SAME " + value + "\n");
  expect(t.ok("verdict", "--check", "--loop", t.loop)).toBe("SAME " + value + "\n");
}
function differs(t: Fixture, code: string, ...details: string[]) {
  t.time = "14:00";
  t.command(["verdict", "--loop", t.loop, "--check"], code, details);
}

test("V56 read-only verification across all outcomes and both flag orders", () => {
  const t = base(7);
  expect(t.verdict.offer).toMatch(/^[0-9a-f]{16}$/);
  same(t, t.verdict.offer);
  same(base(7, v2), "no gain");
  same(base(7, v8), "lost");
  const pending = base(6);
  differs(pending, "E_NO_VERDICT");
  pending.command(["verdict", "--check", "--loop", pending.loop], "E_NO_VERDICT");
});

test("V56 verify the short loss without pairs or judges", () => {
  const short = shortRound();
  short.decide();
  same(short, "lost");
});

test.each(["gain", "loopCost", "offer", "result", "copy"])("V57 read-only mismatch for %s", field => {
  const t = base(7), id = t.verdict.offer;
  if (field === "gain") save(t.report("verdict.json"), { ...t.verdict, gain: "probable" });
  if (field === "loopCost") extra(t);
  if (field === "offer") reasons(t);
  if (field === "result") changeRun(t, "sn1", "replace");
  if (field === "copy") write(t.copyPath + "/tool.sh", newTool + "echo changed\n");
  if (field === "result") differs(t, "E_JUDGED_CHANGED", "sn1");
  else if (field === "copy") differs(t, "E_SIDE_CHANGED", "tool.sh");
  else differs(t, "E_VERDICT_DIFFERS", field);
  if (field === "loopCost") {
    expect(t.decide("14:00").offer).toBe(id);
    same(t, id);
  }
});
