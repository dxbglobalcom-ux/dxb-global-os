import { expect, test } from "vitest";
import { base, beta, demo, Fixture, json, lines, newTool, read, write } from "./fixtures";

const alpha = "alpha-2026-01-01";
function copy(body: string) {
  const t = base("afterRound");
  write(t.copyPath + "/SKILL.md", body);
  return t;
}
function marks(t: Fixture, details: string[] = [], rows: string[] = [], n = 0, changes: object = {}) {
  const pass = !details.length;
  const { out } = t.command(["marks", "--loop", t.loop], pass ? undefined : "E_MARKS", details);
  expect(out).toBe(lines(...rows, "LINES not found " + n, pass ? "MARKS pass" : "MARKS fail"));
  expect(json(t.report("marks.json"))).toEqual({ pass, missing: [], extra: [], unreached: [], reworded: [], name: true, description: true, linesNotFound: n, ...changes });
}
test("K1 a ruling moved between pages survives", () => {
  const t = copy(demo.replace(beta + "\n", "") + "See more.md.\n");
  write(t.copyPath + "/more.md", beta + "\n");
  marks(t);
});

const reworded = [{ id: alpha, file: "SKILL.md", line: 8 }];
const changed = "REWORDED alpha-2026-01-01 SKILL.md:8";

test("K2 one of two equal marks lost", () => {
  const t = copy(demo.replace(" <!-- CEO-OK: " + alpha + " -->", ""));
  marks(
    t,
    [alpha],
    ["MISSING " + alpha + " old 2 copy 1", changed],
    1,
    { reworded, missing: [{ id: alpha, old: 2, copy: 1 }] }
  );
});

test("K3 a text file preserves the line but not the ruling", () => {
  const t = copy(demo.replace(beta + "\n", ""));
  write(t.copyPath + "/notes.txt", beta + "\n");
  marks(
    t,
    ["beta-2026-01-02"],
    ["MISSING beta-2026-01-02 old 1 copy 0"],
    0,
    { missing: [{ id: "beta-2026-01-02", old: 1, copy: 0 }] }
  );
});

test("K4 protect description and name, permit other keys", () => {
  marks(
    copy(demo.replace("wanted.", "wanted now.")),
    ["description"],
    ["CHANGED description"],
    1,
    { description: false }
  );
  marks(copy(demo.replace("name: demo", "name: demo2")), ["name"], ["CHANGED name"], 0, { name: false });
  marks(copy(demo.replace("name: demo", "name: demo\nmodel: x")));
});

test("K5 rewrapping preserves text, changed wording is reported", () => {
  const t = copy(demo.replace("plainly.", "clearly.").replace("Then read\nthe answer.", "Then read the answer."));
  marks(t, [], [changed], 1, { reworded });
  expect(read(t.report("lines-not-found.md"))).toBe("SKILL.md:8: Say it plainly. <!-- CEO-OK: alpha-2026-01-01 -->\n");
});

test("K6 extra ruling is listed", () => {
  const t = copy(demo + "<!-- CEO-OK: gamma-2026-01-03 -->\n");
  marks(
    t,
    [],
    ["EXTRA gamma-2026-01-03 old 0 copy 1"],
    0,
    { extra: [{ id: "gamma-2026-01-03", old: 0, copy: 1 }] }
  );
});

test("K7 no copy yet", () => { base(1).fail("marks", "E_NO_ROUND"); });

function move(reference: string, page = "more.md") {
  const t = copy(demo.replace(beta + "\n", "") + reference);
  write(t.copyPath + "/" + page, beta + "\n");
  return t;
}
function unreachable(t: Fixture, page = "more.md") {
  const id = "beta-2026-01-02";
  marks(t, [id, page], ["UNREACHED " + id + " in " + page], 0, { unreached: [{ id, pages: [page] }] });
}

test("K8 an unreachable ruling prevents sealing", () => {
  const t = move("");
  unreachable(t);
  write(t.copyPath + "/tool.sh", newTool);
  t.time = "10:10";
  t.fail("brief", "E_MARKS", "beta-2026-01-02", "more.md");
  expect(t.key.sides[t.copy]).toMatchObject({ files: null, sealedAt: null });
});

test("K9 only references from reachable pages lead to a nested page", () => {
  const t = move("See pages/a.md.\n", "pages/b.md");
  write(t.copyPath + "/pages/a.md", "See b.md.\n");
  marks(t);
  unreachable(move("See b.md.\n", "pages/b.md"), "pages/b.md");
  const f = move("", "pages/b.md");
  write(f.copyPath + "/pages/a.md", "See pages/b.md.\n");
  unreachable(f, "pages/b.md");
});

test("K10 match whole case-sensitive paths with punctuation", () => {
  for (const line of ["See my-more.md.", "See more.md.bak.", "See More.md."]) unreachable(move(line + "\n"));
  for (const line of ["Open ./more.md", "(.claude/skills/demo/more.md)", "See more.md, then go on."]) marks(move(line + "\n"));
});

test("K11 one reachable copy of a repeated ruling suffices", () => {
  const second = "Say it twice. <!-- CEO-OK: alpha-2026-01-01 -->\n";
  const t = copy(demo.replace(second, ""));
  write(t.copyPath + "/more.md", second);
  marks(t);
});
