import { expect, test } from "vitest";
import { base, beta, demo, Fixture, json, lines, read, write } from "./fixtures";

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
  expect(json(t.report("marks.json"))).toEqual({ pass, missing: [], extra: [], name: true, description: true, linesNotFound: n, ...changes });
}
test("K1 a ruling moved between pages survives", () => {
  const t = copy(demo.replace(beta + "\n", ""));
  write(t.copyPath + "/more.md", beta + "\n");
  marks(t);
});

test("K2 one of two equal marks lost", () => {
  const t = copy(demo.replace(" <!-- CEO-OK: " + alpha + " -->", ""));
  marks(
    t,
    [alpha],
    ["MISSING " + alpha + " old 2 copy 1"],
    1,
    { missing: [{ id: alpha, old: 2, copy: 1 }] }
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
  marks(t, [], [], 1);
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
