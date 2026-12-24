import { appendFileSync, cpSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { expect, test } from "vitest";
import { base, better, changeRun, Fixture, json, micro, read, save, seen, shortRound, write } from "./fixtures";
import { approve, ID, prepared, put, reasons, YES } from "./install-fixtures";
import { call, installs, ok, refused, usage } from "./install-checks";

test.each(["V2", "V2 added", "V8", "V36", "next round"])("I5 no current offer %s", state => {
  if (state === "next round") {
    const t = prepared();
    t.startRound("13:05");
    refused(t, "E_NO_OFFER", ["none"]);
    return;
  }
  const v2 = state.startsWith("V2");
  const t = state === "V36" ? shortRound() : base(6, v2 ? { runs: seen({ child: micro }) } : { plain: 6.9 });
  const expected = v2 ? "no gain" : "lost";
  expect(t.decide().outcome).toBe(expected);
  if (state === "V2 added") write(t.live + "/extra.txt", "extra");
  refused(t, "E_NO_OFFER", [expected]);
});
test("I5 better at the same cost is an offer", () => {
  const t = base(7, { ...better, runs: seen({ output: 100000 }) });
  expect(t.verdict.title).toBe("better, same cost");
  approve(t);
  installs(t);
});
test.each(["copy", "old"])("I6 changed %s after verdict", side => {
  const t = prepared();
  appendFileSync((side === "copy" ? t.copyPath : t.oldPath) + "/tool.sh", "echo changed\n");
  refused(t, "E_SIDE_CHANGED", [side === "copy" ? t.copy : t.old, "tool.sh"]);
});
test.each(["neither", "both", "value"])("I7 incorrect option combination %s", state => {
  const t = prepared();
  const flags = state === "both" ? ["--ledger-id", ID, "--restore"] : state === "value" ? ["--restore", "yes"] : [];
  usage(t, { args: ["install", "--loop", t.loop, ...flags] });
});

function sameRefusal(t: Fixture, code: string, names: string[]) {
  const check = refused(t, code, names, { args: ["verdict", "--loop", t.loop, "--check"] });
  expect(refused(t, code, names)).toBe(check);
}
test.each([
  ["gain", "E_VERDICT_DIFFERS", "gain"], ["forged", "E_VERDICT_DIFFERS", "offer"],
  ["reasons", "E_VERDICT_DIFFERS", "offer"], ["V43", "E_JUDGED_CHANGED", "sn1"],
  ["running", "E_RUNNING", "sn4"], ["price", "E_VERDICT_DIFFERS", "loopCost"],
  ["transcripts", "E_JUDGED_CHANGED", "close"]
])("I16 check the offer anew after %s", (state, code, name) => {
  const t = state === "forged" ? base(6) : prepared(), file = t.report("verdict.json");
  if (state === "gain") save(file, { ...t.verdict, gain: "probable" });
  if (state === "forged") {
    save(file, { outcome: "offer", offer: "0123456789abcdef", at: "2027-01-01T13:00:00.000Z" });
    put(t, YES("0123456789abcdef"));
  }
  if (state === "reasons") reasons(t);
  if (state === "V43") changeRun(t, "sn1", "replace");
  if (state === "running") t.add("sn4", "sn", 4, "13:50", { unfinished: true });
  if (state === "price") {
    const path = t.t + "/prices.json", prices = json(path);
    prices.models["m-run"].output = 101;
    save(path, prices);
  }
  if (state === "transcripts") rmSync(t.t + "/projects", { recursive: true });
  sameRefusal(t, code, [name]);
});
test("I17 another unpaired run changes cost but preserves approval after recalculation", () => {
  const t = prepared(), offer = t.verdict.offer;
  t.add("so4", "so", 4, "13:05");
  refused(t, "E_VERDICT_DIFFERS", ["loopCost"]);
  ok(call(t, { args: ["verdict", "--loop", t.loop], now: "2027-01-02T09:00:00Z" }));
  expect(t.verdict.offer).toBe(offer);
  installs(t, ["tool.sh"], { now: "2027-01-02T09:10:00Z" });
});
test("I18 forged missing copy path comes before the live link", () => {
  const t = new Fixture();
  write(t.live + "/extra.txt", "extra\n");
  t.base(6);
  rmSync(t.copyPath + "/extra.txt");
  const key = t.key;
  delete key.sides[t.copy].files["extra.txt"];
  save(t.path("key.json"), key);
  t.decide();
  approve(t);
  symlinkSync(t.live + "/SKILL.md", t.live + "/link.md");
  refused(t, "E_COPY_LACKS", ["extra.txt"]);
});
test.each(["empty", "step2", "step6", "cut", "array", "soon", "missing at"])("I19 verdict state %s", state => {
  const t = state === "step2" ? base(2) : state === "step6" ? base(6) : prepared();
  if (state === "empty") {
    t.loop = t.t + "/empty";
    mkdirSync(t.loop);
    refused(t, "E_NO_LOOP");
  } else if (state === "step2") refused(t, "E_NO_ROUND");
  else if (state === "step6") refused(t, "E_NO_OFFER", ["none"]);
  else {
    const file = t.report("verdict.json");
    if (state === "cut" || state === "array") {
      write(file, state === "cut" ? read(file).slice(0, 100) : "[]");
      refused(t, "E_NO_OFFER", ["unreadable"]);
    } else {
      save(file, { ...t.verdict, at: state === "soon" ? "soon" : undefined });
      installs(t);
    }
  }
});
test("I58 same basename leaves offer intact but absolute prompts still bind the loop", () => {
  const t = prepared(), offer = t.verdict.offer;
  const target = t.t + "/elsewhere/demo-20270101";
  cpSync(t.loop, target, { recursive: true });
  t.loop = target;
  expect(t.verdict.offer).toBe(offer);
  sameRefusal(t, "E_JUDGED_CHANGED", ["close"]);
});
