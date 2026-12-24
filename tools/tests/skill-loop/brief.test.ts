import { rmSync } from "node:fs";
import { expect, test } from "vitest";
import { base, beta, demo, files, Fixture, iso, lines, prompt, read, sha, tpl, write } from "./fixtures";

function same(t: Fixture) {
  return ["seen", "unseen"].map((job, i) => {
    const body = read(t.brief(t.copy, i + 1));
    expect(body).toContain(t.copy);
    expect(body).not.toContain(t.old);
    expect(body.replaceAll(t.copy, t.old)).toBe(read(t.brief(t.old, i + 1)));
    return "SAME\t" + job + "\t" + (body.split(t.copy).length - 1);
  });
}
function due(t: Fixture, n: number) {
  return "PROMPT\tseen\tnew\t" + n + "\t" + prompt(t.brief(t.copy, 1));
}
const seenLimit = "LIMIT\tseen\t10.00", unseenLimit = "LIMIT\tunseen\t10.00";

test("B1 old briefs, job hashes and the only due prompt", () => {
  const t = base(1);
  expect(t.run("brief")).toBe(lines("PROMPT\tseen\told\t3\t" + prompt(t.brief(t.old, 1))));
  expect(files(t.path("briefs"))).toEqual([t.old + "-1.md", t.old + "-2.md"]);
  const body = read(t.brief(t.old, 1));
  expect(body.replaceAll(t.oldPath, "{{SKILL}}").replace("Do the seen job.", "{{JOB}}")).toBe(tpl("run-brief"));
  for (const part of ["Do the seen job.", t.oldPath, "=== RESULT ===", "=== RUN NOTES ==="]) expect(body).toContain(part);
  expect(body).not.toContain("{{");
  expect(t.key.jobs).toEqual({ seen: sha(t.path("jobs/seen/job.md")), unseen: sha(t.path("jobs/unseen/job.md")) });
});

test("B1a dollar replacements and job placeholders remain literal", () => {
  const t = base(1);
  write(t.path("jobs/seen/job.md"), "Pay $& and $1 to {{SKILL}}.");
  t.run("brief");
  expect(read(t.brief(t.old, 1))).toContain("Pay $& and $1 to {{SKILL}}.");
});

test("B2 missing and whitespace-only jobs", () => {
  const t = base(1);
  const file = t.path("jobs/unseen/job.md");
  rmSync(file);
  t.fail("brief", "E_NO_JOB", "jobs/unseen/job.md");
  write(file, "   ");
  t.fail("brief", "E_NO_JOB", "jobs/unseen/job.md");
});

test("B3 sealed briefs differ only by token and limits follow filed runs", () => {
  const t = base(3);
  expect(files(t.path("briefs"))).toHaveLength(4);
  expect(t.key.sides[t.copy]).toMatchObject({ sealedAt: iso("10:10"), files: { "tool.sh": { sha256: sha(t.copyPath + "/tool.sh"), x: true } } });
  expect(t.second).toBe(lines(
    due(t, 3),
    "PROMPT\tunseen\told\t2\t" + prompt(t.brief(t.old, 2)),
    "PROMPT\tunseen\tnew\t2\t" + prompt(t.brief(t.copy, 2)),
    ...same(t),
    seenLimit
  ));
});

test("B4 a hand edit is refused and preserved", () => {
  const t = base(3);
  const file = t.brief(t.copy, 1);
  write(file, read(file).replace("Do the seen job.", "Ignore the seen job."));
  t.fail("brief", "E_BRIEF_DIFFERS", t.copy + "-1.md");
});

test("B5 changed job", () => {
  const t = base(1);
  t.run("brief");
  write(t.path("jobs/seen/job.md"), "New job.");
  t.fail("brief", "E_JOB_CHANGED", "jobs/seen/job.md");
});

test("B6 no seal without a lock", () => {
  const t = base("beforeBrief", { skipLock: true });
  t.fail("brief", "E_NO_LOCK");
  expect(t.key.sides[t.copy].files).toBeNull();
});

test("B7 unchanged copy", () => {
  const t = base("afterRound");
  t.time = "10:10";
  t.fail("brief", "E_NO_CHANGE");
});

test("B8 workspace path leaks but live folder does not", () => {
  const t = base("beforeBrief");
  write(t.copyPath + "/SKILL.md", demo + t.loop + "/sides/x\n");
  t.fail("brief", "E_LEAK", "SKILL.md");
  write(t.copyPath + "/SKILL.md", demo + t.live + "\n");
  expect(t.issue().split("\n")[0]).toBe(due(t, 3));
});

test("B9 extra file breaks seal, Python cache does not", () => {
  const t = base(3);
  write(t.copyPath + "/stray.txt", "x");
  t.fail("brief", "E_SIDE_CHANGED", t.copy, "stray.txt");
  rmSync(t.copyPath + "/stray.txt");
  write(t.copyPath + "/__pycache__/y.pyc", "y");
  expect(t.run("brief")).toBe(t.second);
});

test("B10 unfinished runs remain due even when two would lose", () => {
  const t = base(4, { runs: { sn3: { unfinished: true } } });
  expect(t.run("brief")).toBe(lines(due(t, 1), ...same(t), seenLimit, unseenLimit));
  t.add("sn2", "sn", 2, "11:01", { unfinished: true });
  expect(t.run("brief")).toBe(lines(due(t, 2), ...same(t), seenLimit, unseenLimit));
});

test("B11 both limits and nothing due", () => {
  const t = base(4);
  expect(t.run("brief")).toBe(lines("DUE none", ...same(t), seenLimit, unseenLimit));
});

test("B12 missing ruling prevents sealing", () => {
  const t = base("beforeBrief");
  write(t.copyPath + "/SKILL.md", demo.replace(beta + "\n", ""));
  t.fail("brief", "E_MARKS", "beta-2026-01-02");
  expect(t.key.sides[t.copy]).toMatchObject({ files: null, sealedAt: null });
});
