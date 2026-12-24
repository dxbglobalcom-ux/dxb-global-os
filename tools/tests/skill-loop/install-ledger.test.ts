import { execFileSync } from "node:child_process";
import { mkdirSync, renameSync, symlinkSync } from "node:fs";
import { expect, test } from "vitest";
import { entry, json, newTool, save, result, write, yes, type Fixture } from "./fixtures";
import { approve, ID, ledger, prepared, put, reasons, SECOND, twins, YES } from "./install-fixtures";
import { args, installs, refused } from "./install-checks";

const other = "9b1c22d0e8f74a35";
const d2 = (t: Fixture) => ["demo", t.verdict.offer, "a yes to this offer, in an entry of its own"];
function deny(t: Fixture, details: string[], id = ID, now?: string) {
  refused(t, "E_LEDGER", [id, ...details], { args: args(t, id), now });
}

test.each(["nothing-2027", "_doc", "toString"])("I3 unknown, reserved or inherited key %s", id => {
  deny(prepared(), [], id);
});

test("I3 a reserved key cannot open even a complete entry", () => {
  const t = prepared(), path = ledger(t), entries = json(path);
  entries._doc = entries[ID];
  delete entries[ID];
  save(path, entries);
  deny(t, [], "_doc");
});

test.each([1, 2, 3, 4, 5])("I8 section D negative example %i", n => {
  const t = prepared(), x = t.verdict.offer;
  const { date, what, verbatim } = YES(x);
  put(t, [
    { date, what: "Do not install demo.", verbatim: "Hayır, kurmayın." },
    { ...entry, installs: "demo " + other },
    { ...entry, what: `Offer ${x} of demo is installed.` },
    { ...entry, verbatim: null, installs: "demo " + x },
    { date, what, verbatim }
  ][n - 1]);
  deny(t, n === 4 ? ["verbatim"] : d2(t));
});
test("I8 the original entry opens nothing", () => {
  const t = prepared();
  deny(t, d2(t), yes);
});
test("I8 section D second positive example", () => {
  const t = prepared();
  put(t, { date: "2027-01-01", what: "Kurulum.", verbatim: "tamam", conditions: null, installs: "demo " + t.verdict.offer });
  installs(t);
});

test.each([
  undefined, "1 January 2027", 20270101, "2027-01-02", "2026-02-30", "2026-13-01", "2026-00-10"
])("I9 invalid or future date %s", date => {
  const t = prepared();
  put(t, { ...YES(t.verdict.offer), date });
  deny(t, ["date", "2027-01-01"]);
});
test.each(["2026-12-31", "2027-01-01"])("I9 valid day %s", date => {
  const t = prepared();
  put(t, { ...YES(t.verdict.offer), date });
  installs(t);
});
test.each(["Europe/Istanbul", "UTC"])("I10 local date in %s", zone => {
  const t = prepared(), now = "2027-01-01T22:30:00Z";
  put(t, { ...YES(t.verdict.offer), date: "2027-01-02" });
  t.env.TZ = zone;
  if (zone === "UTC") deny(t, ["date", "2027-01-01"], ID, now);
  else installs(t, ["tool.sh"], { now });
});
test("I10 Istanbul refuses January 3 and names the local January 2", () => {
  const t = prepared();
  put(t, { ...YES(t.verdict.offer), date: "2027-01-03" });
  t.env.TZ = "Europe/Istanbul";
  deny(t, ["date", "2027-01-02"], ID, "2027-01-01T22:30:00Z");
});

const forms: Record<string, (x: string, value: string) => unknown> = {
  "offer only": x => x, "skill only": () => "demo", "wrong skill": x => "other " + x,
  truncated: x => "demo " + x.slice(0, 15), capitals: (_, value) => value.toUpperCase(),
  "trailing space": (_, value) => value + " ", "two spaces": x => "demo  " + x,
  multiple: (_, value) => value + ", demo " + other, array: (_, value) => [value],
  object: x => ({ skill: "demo", offer: x })
};
test.each(Object.keys(forms))("I11 installs field rejects %s", form => {
  const t = prepared(), x = t.verdict.offer;
  put(t, { ...YES(x), installs: forms[form](x, "demo " + x) });
  deny(t, d2(t));
});
test.each(["Installs", "conditions", "array entry"])("I11 misplaced field in %s", form => {
  const t = prepared(), yesEntry = YES(t.verdict.offer), { installs, ...rest } = yesEntry;
  if (form === "Installs") put(t, { ...rest, Installs: installs });
  if (form === "conditions") put(t, { ...rest, conditions: { installs } });
  if (form === "array entry") put(t, [yesEntry]);
  deny(t, form === "array entry" ? [] : d2(t));
});

test("I12 changed judge reasons require a fresh yes", () => {
  const t = prepared(), old = t.verdict.offer;
  reasons(t);
  const x = t.decide("13:30").offer;
  expect(x).not.toBe(old);
  deny(t, d2(t));
  approve(t, SECOND);
  installs(t, ["tool.sh"], { args: args(t, SECOND) });
});
test("I13 a yes binds one loop, live changes invalidate the other", () => {
  const { first, second } = twins();
  deny(second, d2(second));
  installs(first);
  refused(second, "E_LIVE_CHANGED", ["changed tool.sh"], { args: args(second, SECOND) });
}, 15000);
test.each([undefined, "", "   ", { tr: "evet" }])("I14 missing or invalid verbatim %j", verbatim => {
  const t = prepared();
  put(t, { ...YES(t.verdict.offer), verbatim });
  deny(t, ["verbatim"]);
});
test.each(["missing", "cut", "array", "directory", "link", "fifo"])("I15 bad ledger %s", async kind => {
  const t = prepared(), file = ledger(t);
  renameSync(file, file + ".real");
  if (kind === "cut") write(file, '{"a": ');
  if (kind === "array") write(file, "[]");
  if (kind === "directory") mkdirSync(file);
  if (kind === "link") symlinkSync(file + ".real", file);
  if (kind === "fifo") execFileSync("mkfifo", [file], { stdio: "ignore" });
  await refused(t, "E_LEDGER", [ID, file], {}, true);
}, 60000);

test("I40 round two needs its own yes even when round one was offered", () => {
  const t = prepared(), old = t.verdict.offer;
  t.startRound("13:05");
  write(t.copyPath + "/tool.sh", newTool + "echo third\n");
  t.issue("13:10");
  t.prefix = "round2";
  t.step4({
    runs: {
      sn1: { final: result("Result of seen run 7.") }, sn2: { final: result("Result of seen run 8.") },
      sn3: { final: result("Result of seen run 9.") }, un1: { final: result("Result of unseen run 5.") },
      un2: { final: result("Result of unseen run 6.") }
    }
  }, true, true);
  t.pairs("14:40");
  t.judges({}, true);
  const v = t.decide("16:00"), now = "2027-01-01T16:10:00Z";
  expect(v.outcome).toBe("offer");
  expect(v.offer).not.toBe(old);
  deny(t, d2(t), ID, now);
  approve(t, SECOND);
  installs(t, ["tool.sh"], { args: args(t, SECOND), now });
  expect(execFileSync(t.live + "/tool.sh", { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })).toBe("new\nthird\n");
  expect(t.info.closed).toEqual({ at: "2027-01-01T16:10:00.000Z", why: "installed", ledgerId: SECOND, offer: v.offer });
}, 15000);

test.each([ID, SECOND])("I41 duplicate offer refuses either id %s", id => {
  const t = prepared();
  approve(t, SECOND);
  deny(t, [ID, SECOND], id);
});
test("I41 hidden duplicate counts even without other fields", () => {
  const t = prepared();
  put(t, { installs: "demo " + t.verdict.offer }, "_note");
  deny(t, ["_note"]);
});
test("I41 two distinct offers may coexist", () => {
  const t = prepared();
  put(t, YES(other), SECOND);
  installs(t);
});
