import { beforeEach, expect, it } from "vitest";
import { existsSync, linkSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { execFile, spawnSync } from "node:child_process";
import { promisify } from "node:util";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { a, b, day, first, job, load, read, script, temp } from "./support/fixtures";

let mod: any, folder: string, path: string;
const now = new Date(first);
const record = () => mod.readRecord(path);
const change = (request: object, who = "session") => mod.changeRecord(path, request, { who, now });
const add = (title = "Atlas") => change({ kind: "add", title });
const ceo = (kind: string, extra = {}, id = "atlas") => change({ kind, job: id, ...extra }, "ceo");

beforeEach(async () => {
  mod = await load("record");
  folder = temp();
  path = join(folder, "record.json");
});

function rejected(action: () => unknown, code: string, ...words: RegExp[]) {
  const prior = existsSync(path) ? read(path) : null;
  let error: any;
  try {
    action();
  } catch (e) {
    error = e;
  }
  expect(error, code + " " + words.join(" ")).toBeInstanceOf(mod.RecordError);
  expect(error).toMatchObject({ name: "RecordError", code, message: expect.stringMatching(/\S/) });
  for (const word of words) expect(error.message).toMatch(word);
  expect(existsSync(path) ? read(path) : null).toBe(prior);
}

it.each(["session", a])("1. %s cannot perform any CEO-only action, even via set", (who) => {
  add();
  change({ kind: "link", job: "atlas", talk: b });
  for (const req of [
    { kind: "line", text: "A new item" },
    { kind: "unlink", job: "atlas", talk: b },
    { kind: "pick", job: "atlas", date: day },
    { kind: "note", job: "atlas", text: "Keep" },
  ])
    rejected(() => change(req, who), "refused");
  for (const req of [
    { kind: "finish", job: "atlas" },
    { kind: "set", job: "atlas", fields: { state: "done", title: "Changed" } },
  ])
    rejected(() => change(req, who), "refused", /click|tıkla/i, /only|yalnız|sadece/i);
  ceo("pick", { date: day });
  rejected(() => change({ kind: "unpick", job: "atlas" }, who), "refused");
  ceo("finish");
  rejected(() => change({ kind: "reopen", job: "atlas" }, who), "refused");
});

it("2. session changes stop at completion except links, CEO cannot set or ready", () => {
  add();
  const ready = { kind: "ready", job: "atlas" };
  const set = { kind: "set", job: "atlas", fields: { title: "Different" } };
  for (const req of [ready, set]) rejected(() => change(req, "ceo"), "refused");
  ceo("finish");
  for (const req of [ready, set, { ...set, fields: { state: "open" } }])
    rejected(() => change(req, a), "refused");
  expect(change({ kind: "link", job: "atlas", talk: b }, a)).toMatchObject({ state: "done", talks: [b] });
});

it("3. invalid completion transitions and unknown jobs preserve the file", () => {
  add();
  rejected(() => ceo("reopen"), "invalid");
  rejected(() => ceo("finish", {}, "missing"), "unknown");
  ceo("finish");
  rejected(() => ceo("finish"), "invalid");
});

it("4. reopening restores the latest pre-finish state without disturbing the queue", () => {
  add();
  ceo("pick", { date: day });
  ceo("finish");
  expect(ceo("reopen")).toMatchObject({ state: "open", turn: "later", today: { date: day, order: 1 } });
  const ready = change({ kind: "ready", job: "atlas" });
  expect(ready).toMatchObject({ state: "waits_for_his_eye", turn: "his" });
  const done = ceo("finish");
  expect(done).toEqual({
    ...ready,
    state: "done",
    log: [...ready.log, { at: first, who: "ceo", change: "finished", from: "waits_for_his_eye" }],
  });
  expect(ceo("reopen")).toEqual({
    ...ready,
    log: [...done.log, { at: first, who: "ceo", change: "reopened" }],
  });
});

it("5. Turkish ids, collisions, empty slug and whole-word limit", () => {
  expect(add("ç ğ ı İ ö ş ü!").id).toBe("c-g-i-i-o-s-u");
  expect(add("C G I I O S U").id).toBe("c-g-i-i-o-s-u-2");
  expect(add("ç ğ ı İ ö ş ü!").id).toBe("c-g-i-i-o-s-u-3");
  expect(add("! 💬").id).toBe("is");
  expect(add("one two three four five six seven eight nine ten eleven twelve").id).toBe(
    "one-two-three-four-five-six-seven-eight-nine-ten-eleven",
  );
  rejected(() => change({ kind: "add", id: "is", title: "Item" }), "invalid");
});

it("6. title is one line, other text retains internal whitespace, symbols and emoji", () => {
  expect(
    change({
      kind: "add",
      title: " Atlas\nBlue  ",
      what: '  <script> "test"\n  🟢  ',
      next: "  Wait ",
      left: "\n Ask\nagain ",
    }),
  ).toMatchObject({ title: "Atlas Blue", what: '<script> "test"\n  🟢', next: "Wait", left: "Ask\nagain" });
  expect(
    change({ kind: "set", job: "atlas-blue", fields: { title: " A\nB ", what: "  a\n\nb " } }),
  ).toMatchObject({ title: "A B", what: "a\n\nb" });
  expect(ceo("note", { text: "  test\nline  " }, "atlas-blue").log.at(-1)).toMatchObject({
    text: "test\nline",
  });
});

it("6. dictated line keeps every word, including after the title cutoff", () => {
  const line = (text: string) => change({ kind: "line", text, area: "gelir", today: day }, "ceo");
  expect(line("Kısa bir iş")).toMatchObject({
    title: "Kısa bir iş",
    area: "gelir",
    today: { date: day, order: 1 },
  });
  const long =
    "Consider the morning schedule for each individual office before assigning the remaining work to the team";
  expect(line(long)).toMatchObject({
    title: "Consider the morning schedule for each individual office before assigning the remaining",
    what: long,
  });
  const sentence = "İlk işi seç. " + long;
  expect(line(sentence)).toMatchObject({ title: "İlk işi seç.", what: sentence });
});

it("7. deterministic full replacement, two-space JSON and a minimal line diff", () => {
  add();
  const original = read(path);
  const copy = join(temp(), "copy");
  mod.changeRecord(copy, { kind: "add", title: "Atlas" }, { who: "session", now });
  expect(read(copy)).toBe(original);
  expect(JSON.parse(original)).toEqual({ version: 1, jobs: [job] });
  expect(original).toMatch(/^\{\n  "version": 1,\n  "jobs": \[\n    \{\n/);
  expect(original.endsWith("\n")).toBe(true);
  expect([...original.matchAll(/^      "(\w+)":/gm)].map((m) => m[1])).toEqual(Object.keys(job));
  const snapshot = join(temp(), "old");
  linkSync(path, snapshot);
  change({ kind: "set", job: "atlas", fields: { what: "Blue\nGreen" } });
  expect(read(snapshot)).toBe(original);
  const before = original.split("\n");
  const after = read(path).split("\n");
  const index = before.findIndex((line) => line.includes('"added"'));
  expect(index).toBeGreaterThan(0);
  expect(JSON.parse(before[index])).toEqual(job.log[0]);
  expect(JSON.parse(after[index + 1])).toEqual({
    at: first,
    who: "session",
    change: "changed",
    fields: ["what"],
  });
  before[before.indexOf('      "what": "",')] = '      "what": "Blue\\nGreen",';
  before[index] += ",";
  after.splice(index + 1, 1);
  expect(after).toEqual(before);
  expect(readdirSync(folder)).toEqual(["record.json"]);
});

const moduleUrl = pathToFileURL(script("record")).href;
it("8. twenty different Node writers preserve every addition exactly once", async () => {
  const ids = Array.from({ length: 20 }, (_, i) => "item-" + i);
  const results = await Promise.allSettled(
    ids.map((id) =>
      promisify(execFile)(
        process.execPath,
        [
          "--input-type=module",
          "-e",
          'const {changeRecord}=await import(process.argv[1]); changeRecord(process.argv[2],{kind:"add",title:process.argv[3]},{who:"session"})',
          moduleUrl,
          path,
          id,
        ],
        { cwd: folder, timeout: 10000 },
      ),
    ),
  );
  for (const result of results) expect(result).toMatchObject({ status: "fulfilled" });
  expect(
    record()
      .jobs.map((j: any) => j.id)
      .sort(),
  ).toEqual(ids.sort());
  expect(readdirSync(folder)).toEqual(["record.json"]);
}, 15000);

it("8. a writer killed just before publication leaves the previous record usable", () => {
  add();
  const child = spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      [
        'import fs from "node:fs"; import {syncBuiltinESMExports} from "node:module";',
        "const rename=fs.renameSync;",
        'fs.renameSync=(src,dest)=>{if(String(dest)===process.argv[2]) process.kill(process.pid,"SIGKILL"); return rename(src,dest)};',
        "syncBuiltinESMExports(); const {changeRecord}=await import(process.argv[1]);",
        'changeRecord(process.argv[2],{kind:"add",title:"Interrupted"},{who:"session"});',
      ].join("\n"),
      moduleUrl,
      path,
    ],
    { cwd: folder, timeout: 3000 },
  );
  expect(child.signal).toBe("SIGKILL");
  expect(record().jobs).toEqual([job]);
  add("Next");
  expect(record().jobs.map((j: any) => j.id)).toEqual(["atlas", "next"]);
}, 10000);

it("9. missing file reads empty, first change creates it with the contract defaults", () => {
  expect(record()).toEqual({ version: 1, jobs: [] });
  expect(existsSync(path)).toBe(false);
  expect(add()).toEqual(job);
  expect(record()).toEqual({ version: 1, jobs: [job] });
  expect([...mod.AREAS].sort()).toEqual([
    "bilgisayar",
    "diger",
    "duzen",
    "gelir",
    "linkler",
    "studyo",
    "temel",
  ]);
  expect([...mod.STATES].sort()).toEqual(["done", "open", "waits_for_his_eye"]);
  expect([...mod.TURNS].sort()).toEqual(["his", "later", "ours"]);
});

it("9. broken records are diagnosed without partial recovery or overwrite", () => {
  for (const bytes of [
    "{",
    "null",
    '{"version":1}',
    '{"version":2,"jobs":[]}',
    '{"version":1,"jobs":[],"extra":1}',
    JSON.stringify({ version: 1, jobs: [job, job] }),
  ]) {
    writeFileSync(path, bytes);
    rejected(record, "broken");
    rejected(() => add(), "broken");
  }
  for (const [key, value] of Object.entries({
    area: "misc",
    state: "finished",
    turn: "us",
    title: "",
    what: 3,
    next: "a".repeat(4001),
    left: null,
    started: "yesterday",
    last_talked: "tomorrow",
    talks: [a, a],
    sources: ["docs/../a"],
    today: { date: day, order: 0 },
    log: [{ at: first, who: "visitor", change: "added" }],
    unexpected: true,
  })) {
    writeFileSync(path, JSON.stringify({ version: 1, jobs: [{ ...job, [key]: value }] }));
    rejected(record, "broken", /atlas/, new RegExp(key, "i"));
    rejected(() => add(), "broken");
  }
  for (const key of Object.keys(job)) {
    const row: Record<string, unknown> = { ...job };
    delete row[key];
    writeFileSync(path, JSON.stringify({ version: 1, jobs: [row] }));
    rejected(record, "broken");
  }
});

it("9. malformed changes, extra fields and out-of-range values never write", () => {
  add();
  for (const fields of [
    { id: "Bad_id" },
    { id: "x".repeat(81) },
    { id: "x--y" },
    { title: " " },
    { title: "x".repeat(301) },
    { what: "a".repeat(4001) },
    { sources: [""] },
    { sources: ["/docs/x"] },
    { sources: ["../x"] },
    { talks: [a] },
    { state: "done" },
  ])
    rejected(() => change({ kind: "add", title: "Other", ...fields }), "invalid");
  for (const req of [
    { kind: "bogus" },
    { kind: "ready", job: "atlas", more: true },
    { kind: "link", job: "atlas", talk: a.toUpperCase() },
    { kind: "set", job: "atlas", fields: { title: "Partial", id: "new" } },
  ])
    rejected(() => change(req), "invalid");
  for (const text of ["", "x".repeat(1001)]) rejected(() => ceo("note", { text }), "invalid");
  for (const order of [0, 1.5]) rejected(() => ceo("pick", { date: day, order }), "invalid");
});

it("10. links coexist, history stays intact, repeated links and identical sets do not write", () => {
  add();
  add("Second");
  const req = { kind: "link", job: "atlas", talk: b };
  change(req, a);
  const before = statSync(path, { bigint: true });
  change(req, a);
  change({ kind: "set", job: "atlas", fields: { title: "Atlas", sources: [] } });
  expect(statSync(path, { bigint: true })).toMatchObject({ ino: before.ino, mtimeNs: before.mtimeNs });
  ceo("link", { talk: b }, "second");
  expect(record().jobs[0]).toEqual({
    ...job,
    talks: [b],
    log: [...job.log, { at: first, who: a, change: "linked", talk: b }],
  });
  expect(record().jobs[1].talks).toEqual([b]);
  const result = ceo("unlink", { talk: b }, "second");
  expect(result.talks).toEqual([]);
  expect(record().jobs[0].talks).toEqual([b]);
  expect(result.log).toEqual([
    ...job.log,
    { at: first, who: "ceo", change: "linked", talk: b },
    { at: first, who: "ceo", change: "unlinked", talk: b },
  ]);
  expect(ceo("note", { text: "Review" }).log.at(-1)).toEqual({
    who: "ceo",
    at: first,
    change: "note",
    text: "Review",
  });
});

it("10. moving, replacing and removing picks close gaps without logging bystanders", () => {
  const tomorrow = "2026-12-23";
  for (const title of ["Red", "Blue", "Green"]) change({ kind: "add", title, today: day }, "ceo");
  const queue = () => record().jobs.map((j: any) => j.today);
  ceo("pick", { date: day, order: 1 }, "green");
  expect(queue()).toEqual([
    { date: day, order: 2 },
    { date: day, order: 3 },
    { date: day, order: 1 },
  ]);
  ceo("pick", { date: day }, "green");
  expect(queue()).toEqual([
    { date: day, order: 1 },
    { date: day, order: 2 },
    { date: day, order: 3 },
  ]);
  ceo("pick", { date: tomorrow }, "blue");
  expect(queue()).toEqual([
    { date: day, order: 1 },
    { date: tomorrow, order: 1 },
    { date: day, order: 2 },
  ]);
  ceo("unpick", {}, "red");
  expect(queue()).toEqual([null, { date: tomorrow, order: 1 }, { date: day, order: 1 }]);
  expect(record().jobs.map((j: any) => j.log.map((e: any) => e.change))).toEqual([
    ["added", "unpicked"],
    ["added", "picked"],
    ["added", "picked", "picked"],
  ]);
  expect(record().jobs[1].log.at(-1)).toEqual({ who: "ceo", at: first, change: "picked", date: tomorrow });
});

it("9. local midnight sets the start day while the log and last talk retain the instant", () => {
  const local = new Date(2026, 11, 22, 0, 1);
  const added = mod.changeRecord(path, { kind: "add", title: "Night" }, { who: b, now: local });
  expect(added.started).toBe("2026-12-22");
  expect(added.last_talked).toBe(local.toISOString());
  expect(added.log).toEqual([{ at: local.toISOString(), who: b, change: "added" }]);
});

it("10. changes record only differing fields and preserve every earlier log entry", () => {
  add();
  const changed = change(
    { kind: "set", job: "atlas", fields: { title: "Atlas", turn: "ours", left: "Read" } },
    a,
  );
  expect(changed.log).toHaveLength(2);
  expect(changed.log[0]).toEqual(job.log[0]);
  expect(changed.log[1]).toMatchObject({ at: first, who: a, change: "changed" });
  expect([...changed.log[1].fields].sort()).toEqual(["left", "turn"]);
  const ready = change({ kind: "ready", job: "atlas" }, b);
  expect(ready.log).toEqual([...changed.log, { at: first, who: b, change: "ready" }]);
  expect(record().jobs).toEqual([ready]);
});
