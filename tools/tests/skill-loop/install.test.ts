import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { expect, test } from "vitest";
import { Fixture, base, better, demo, entry, executable, iso, json, lines, micro, newTool, read, save, seen, shortRound, write, yes } from "./fixtures";

function refuse(t: Fixture, code: string, id = yes, ...details: string[]) {
  t.command(["install", "--loop", t.loop, "--ledger-id", id], code, details);
}
function install(t: Fixture, id = yes) {
  const out = t.run("install", "--ledger-id", id);
  expect(out.trimEnd().split("\n").at(-1)).toBe("INSTALLED");
  expect(read(t.live + "/tool.sh")).toBe(newTool);
  expect(executable(t.live + "/tool.sh")).toBe(true);
  expect(t.info.closed).toEqual({ at: iso(t.time), why: "installed", ledgerId: id });
  return out;
}
function ledger(t: Fixture, id: string, value: object) {
  const path = t.t + "/ledger.json";
  save(path, { ...json(path), [id]: value });
}
test("I1 only changed paths written, executable works and HEAD stays put", () => {
  const t = new Fixture();
  const head = t.repository();
  t.base(7, { copy: f => write(f.copyPath + "/more.md", "More.\n") });
  const rows = install(t).trimEnd().split("\n");
  expect(rows.slice(0, -1).sort()).toEqual(["WROTE " + t.live + "/more.md", "WROTE " + t.live + "/tool.sh"]);
  expect(execFileSync(
    t.live + "/tool.sh",
    [],
    { cwd: t.t, env: t.env, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" }
  )).toBe("new\n");
  expect(read(t.live + "/more.md")).toBe("More.\n");
  expect(t.git("status", "--porcelain").split("\n").map(row => row.trim())).toEqual(["M demo/tool.sh", "?? demo/more.md"]);
  expect(t.git("rev-parse", "HEAD")).toBe(head);
});

test("I2 omitted files stay live", () => {
  const t = new Fixture();
  write(t.live + "/extra.txt", "Keep me.");
  t.base(7, { copy: f => rmSync(f.copyPath + "/extra.txt") });
  expect(install(t)).toBe(lines("WROTE " + t.live + "/tool.sh", "LEFT " + t.live + "/extra.txt", "INSTALLED"));
  expect(read(t.live + "/extra.txt")).toBe("Keep me.");
});

test("I3 unknown, reserved and inherited ledger keys", () => {
  const t = base(7);
  for (const id of ["nothing-2027", "_doc", "toString"]) refuse(t, "E_LEDGER", id, id);
});

test("I4 changed, added, missing live files and ignored caches", () => {
  for (const [name, value] of [["SKILL.md", demo + "Changed."], ["new.txt", "Added."], ["tool.sh", null]] as const) {
    const t = base(7);
    const file = t.live + "/" + name;
    if (value === null) rmSync(file);
    else write(file, value);
    refuse(t, "E_LIVE_CHANGED", yes, name);
  }
  const t = base(7);
  write(t.live + "/__pycache__/z.pyc", "z");
  install(t);
}, 15000);
test("I5 only a current offer may install, including better at the same cost", () => {
  refuse(base(7, { runs: seen({ child: micro }) }), "E_NO_OFFER", yes, "no gain");
  refuse(base(7, { plain: 6.9 }), "E_NO_OFFER", yes, "lost");
  const lost = shortRound();
  lost.decide();
  refuse(lost, "E_NO_OFFER", yes, "lost");
  const stale = base(7);
  expect(stale.verdict.outcome).toBe("offer");
  stale.startRound("13:05");
  refuse(stale, "E_NO_OFFER", yes, "none");
  const t = base(7, { ...better, runs: seen({ output: 100000 }) });
  expect(t.verdict.title).toBe("better, same cost");
  install(t);
}, 15000);
test("I6 tampering after verdict", () => {
  const t = base(7);
  write(t.copyPath + "/tool.sh", newTool + "echo tampered\n");
  refuse(t, "E_SIDE_CHANGED");
});

test("I7 ledger id required", () => {
  const t = base(7);
  t.command(["install", "--loop", t.loop], "usage");
});

test("I8 skill name must occur in a string value at any depth", () => {
  const t = base(7);
  const bare = { date: "2027-01-01", what: "It is installed.", verbatim: "evet" };
  for (const id of ["bare-yes", "demo-bare"]) {
    ledger(t, id, bare);
    refuse(t, "E_LEDGER", id, id, "demo");
  }
  ledger(t, "bare-yes", { ...bare, verbatim: { tr: "demo kurulsun" } });
  install(t, "bare-yes");
});

test("I9 missing, malformed, old, equal and later dates", () => {
  const t = base(7), id = "demo-evet";
  for (const date of ["2026-12-31", undefined, "1 January 2027"]) {
    ledger(t, id, { ...entry, date });
    refuse(t, "E_LEDGER", id, id, "2027-01-01");
  }
  ledger(t, id, entry);
  install(t, id);
  const later = base(7);
  ledger(later, id, { ...entry, date: "2027-01-02" });
  install(later, id);
});

test("I10 verdict date is local in Istanbul", () => {
  const t = base(6), id = "demo-evet";
  t.env.TZ = "Europe/Istanbul";
  expect(t.decide("22:30").at).toBe("2027-01-01T22:30:00.000Z");
  ledger(t, id, entry);
  refuse(t, "E_LEDGER", id, id, "2027-01-02");
  ledger(t, id, { ...entry, date: "2027-01-02" });
  install(t, id);
});
