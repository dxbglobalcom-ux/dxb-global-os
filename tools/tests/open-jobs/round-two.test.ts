import { afterEach, beforeEach, expect, it } from "vitest";
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { a, answer, block, cli, day, first, job, lines, liveFixture, load, mode, read, script, sessionFile, temp, user } from "./support/fixtures";
import { requests, take } from "./support/editor";
import { client, options, type Server } from "./support/http";

// The second round, cases 58, 60 to 64, 66 and 71.
const shown = async (...rows: unknown[]) => {
  const { TalkShelf } = await load("talks");
  const dir = temp();
  writeFileSync(sessionFile(dir), lines(...rows));
  const shelf = new TalkShelf({ sessionsDir: dir });
  await shelf.look();
  return shelf.talks.get(a).entries.map((e: any) => e.text);
};
const plain = "zorb" + "lat";
const pin = "48" + "12";

it("58. digits alone within three words of the word, and values given directly, are hidden", async () => {
  const long = pin + "05778899";
  const texts = [
    `telefonun pini ${pin} olsun`,
    `${long} bilgisayarın şifresi`,
    `şifre sorarsa gir ${pin}'yi`,
    `parolam: ${plain}`,
    `Şifre "${plain}"`,
    `Şifresi = ${plain}, unutma`,
    `**Wi-Fi şifresi:** ${plain}`,
    `parola şu: ${plain}`,
    `Şifrem:\n${plain}\nBunu yaz`,
    `parola: “${plain}”`,
  ];
  expect(await shown(...texts.map((text) => user(text)))).toEqual([
    "telefonun pini [gizli] olsun",
    "[gizli] bilgisayarın şifresi",
    "şifre sorarsa gir [gizli]'yi",
    "parolam: [gizli]",
    'Şifre "[gizli]"',
    "Şifresi = [gizli], unutma",
    "**Wi-Fi şifresi:** [gizli]",
    "parola şu: [gizli]",
    "Şifrem:\n[gizli]\nBunu yaz",
    "parola: “[gizli]”",
  ]);
  // Each by itself: above, one could have been hidden by what another taught.
  const { spokenSecrets } = await load("talks");
  expect(texts.map((text) => spokenSecrets(text))).toEqual([[pin], [long], [pin], ...Array(7).fill([plain])]);
});
it("58. ordinary talk about passwords, counts and years stays as it was said", async () => {
  const { spokenSecrets } = await load("talks");
  for (const text of [
    "şifre ekranı gelmesin",
    "parola istemeyen bir yol bulun",
    "şifre: yok",
    "Şifre: değişti, yenisini sonra veririm",
    "Şifre:\nBunu her gün soruyor, istemiyorum",
    "password: required",
    "şifreyi 2026 yılında değiştirdik",
    "şifre 22.12.2026 00:41",
    "parola için 4000 TL istediler",
    "şifreleme 4096 bit olsun",
    "port 8197 şifre istemesin",
    "Pinterest 2400 oldu",
    "parolayı üç kez yanlış girdim, sonra beş dakika bekledim 1500",
    'şifre "ekranı açılmıyor" diyor',
    "parola: https://example.invalid/reset",
    "şifre dosyası: notlar.md",
    'input type="password" name="password" id="login"',
  ])
    expect(spokenSecrets(text), text).toEqual([]);
});
it("58. a hidden pin takes no digits out of a longer number or a date", async () => {
  expect(await shown(user(`pin ${pin}`), user(`1${pin}, ${pin}3, 3.${pin}, ${pin}-01-02 and ${pin}.`))).toEqual([
    "pin [gizli]",
    `1${pin}, ${pin}3, 3.${pin}, ${pin}-01-02 and [gizli]`,
  ]);
});

it("60. the engineer's and a queued row with isMeta are never entries", async () => {
  const queued = { type: "queued_command", commandMode: "prompt", prompt: [block("Inner prompt")], origin: { kind: "human" } };
  expect(
    await shown(
      user("Question"),
      { ...answer("Inner words"), isMeta: true },
      { ...answer("Inner note", "msg-x", "tool_use"), isMeta: true },
      { type: "attachment", timestamp: first, isMeta: true, attachment: queued },
      answer("Answer"),
    ),
  ).toEqual(["Question", "Answer"]);
});

let server: Server | undefined, dirs: ReturnType<typeof options>, http: ReturnType<typeof client> | undefined;
beforeEach(() => {
  dirs = options();
});
afterEach(async () => {
  http?.disconnect();
  await server?.close();
  http = server = undefined;
});
async function boot() {
  const { startServer } = await load("server");
  server = (await startServer(dirs)) as Server;
  return (http = client(server));
}
const seed = (...jobs: object[]) => writeFileSync(dirs.recordPath, JSON.stringify({ version: 1, jobs }));
const record = () => JSON.parse(read(dirs.recordPath));

it("61. a broken record opens no job, neither a new talk nor the open one", async () => {
  seed({ ...job, talks: [a] }, { ...job, id: "other" });
  liveFixture({ ...dirs, cwd: dirs.repository }, 111, a, "busy");
  const page = await boot();
  expect((await page.get()).jobs).toHaveLength(2);
  writeFileSync(dirs.recordPath, "{");
  for (const id of ["atlas", "other"])
    expect(await page.post("open", { job: id }, 409)).toMatchObject({ error: "broken", detail: expect.stringMatching(/\S/) });
  expect(requests(dirs.stateDir)).toEqual([]);
});
it("61. the tie the server makes by itself is not written down as his act", async () => {
  seed(job);
  const pending = (await boot()).post("open", { job: "atlas" });
  const received = await take(dirs.stateDir);
  received.answer({ ok: true, result: "opened" });
  const { session } = await pending;
  expect(record().jobs[0].log.at(-1)).toEqual({ at: expect.any(String), who: session, change: "linked", talk: session });
});

it("62. the next writer clears what killed ones left beside the record, and nothing else", async () => {
  const { changeRecord } = await load("record");
  const folder = temp();
  const others = [".jobs.json.swp", ".other.json.4711.tmp", "notes.tmp"];
  for (const name of [".jobs.json.4711.tmp", ".jobs.json.99.tmp", ...others]) writeFileSync(join(folder, name), "half");
  changeRecord(join(folder, "jobs.json"), { kind: "add", title: "Atlas" }, { who: "session" });
  expect(readdirSync(folder).sort()).toEqual([...others, "jobs.json"].sort());
});
it("62. a writer killed before its rename is cleared up by the next command", () => {
  seed(job);
  const code = `import fs from "node:fs"; import {syncBuiltinESMExports} from "node:module";
fs.renameSync=()=>process.kill(process.pid,"SIGKILL"); syncBuiltinESMExports();
(await import(${JSON.stringify("file://" + script("record").replaceAll(" ", "%20"))}))
  .changeRecord(${JSON.stringify(dirs.recordPath)},{kind:"add",title:"Lost"},{who:"session"});`;
  expect(spawnSync(process.execPath, ["--input-type=module", "-e", code]).signal).toBe("SIGKILL");
  const folder = join(dirs.recordPath, "..");
  expect(readdirSync(folder)).toHaveLength(2);
  expect(cli(dirs.recordPath, ["add", "Next"]).status).toBe(0);
  expect(readdirSync(folder)).toEqual(["jobs.json"]);
});
it("63. while another writer holds the lock the screen hears busy within about two seconds", async () => {
  seed(job);
  const page = await boot();
  const holder = spawn("flock", [join(dirs.recordPath, ".."), "sh", "-c", "echo held; sleep 6"], { detached: true });
  try {
    await new Promise((done) => holder.stdout.once("data", done));
    const began = performance.now();
    expect(await page.post("change", { kind: "finish", job: "atlas" }, 409)).toMatchObject({ error: "busy" });
    expect(performance.now() - began).toBeLessThan(3000);
    expect(record().jobs).toEqual([job]);
  } finally {
    process.kill(-holder.pid!);
  }
}, 10000);
it("64. folders that stood open are private after a start", async () => {
  const folders = [dirs.stateDir, join(dirs.stateDir, "requests"), join(dirs.stateDir, "answers")];
  for (const folder of folders) {
    mkdirSync(folder, { recursive: true });
    chmodSync(folder, 0o775);
  }
  await boot();
  expect(folders.map(mode)).toEqual([0o700, 0o700, 0o700]);
});
it("66. web and mail addresses are opened outside VS Code, nothing else is", async () => {
  const { isAddress } = await load("decisions");
  for (const link of ["https://example.invalid/a", "HTTP://example.invalid", "mailto:someone@example.invalid"])
    expect(isAddress(link)).toBe(true);
  for (const link of ["file:///etc/hosts", "command:quit", "javascript:alert(1)", "vscode://x", "", null, { a: 1 }])
    expect(isAddress(link)).toBe(false);
});

const note = { at: first, who: "ceo", change: "note", text: "Private note" };
const three = () => [
  { ...job, today: { date: day, order: 1 } },
  { ...job, id: "second", title: "Second", today: { date: day, order: 2 }, log: [...job.log, note] },
  { ...job, id: "third", title: "Third", today: { date: day, order: 3 } },
];
const withCode = (code: string) => expect.objectContaining({ code });
it("71. dropping leaves no trace of the job, and returning it gives the same bytes", async () => {
  const { changeRecord } = await load("record");
  seed(...three());
  const change = (what: object, who = "ceo") => changeRecord(dirs.recordPath, what, { who, now: new Date(first) });
  change({ kind: "note", job: "third", text: "Settled" }); // the file now stands in the writer's own form
  const before = read(dirs.recordPath);
  const whole = change({ kind: "drop", job: "second" });
  expect(whole).toEqual(three()[1]);
  expect(read(dirs.recordPath)).not.toMatch(/second|private/i);
  expect(record().jobs.map((j: any) => [j.id, j.today.order])).toEqual([["atlas", 1], ["third", 2]]);
  expect(change({ kind: "return", whole, place: 1 })).toEqual(whole);
  expect(read(dirs.recordPath)).toBe(before);
  expect(() => change({ kind: "return", whole, place: 1 })).toThrow(withCode("invalid"));
  expect(() => change({ kind: "return", whole: { ...whole, id: "new", area: "misc" }, place: 0 })).toThrow(withCode("invalid"));
  for (const who of ["session", a])
    for (const what of [{ kind: "drop", job: "atlas" }, { kind: "return", whole, place: 0 }])
      expect(() => change(what, who)).toThrow(withCode("refused"));
  expect(read(dirs.recordPath)).toBe(before);
});
it("71. a session's command refuses to drop, in one sentence", () => {
  seed(job);
  const result = cli(dirs.recordPath, ["drop", "atlas"], a);
  expect(result.status).toBe(1);
  expect(result.stderr.trim()).toMatch(/^only he .*list.*$/i);
  expect(record().jobs).toEqual([job]);
});
it("71. the screen drops a job and brings it back; a job from outside is not taken", async () => {
  seed(...three());
  const page = await boot();
  await page.post("change", { kind: "drop", job: "second" });
  expect(await page.get()).toMatchObject({ dropped: [{ id: "second", title: "Second" }] });
  expect(read(dirs.recordPath)).not.toMatch(/second/i);
  await page.post("change", { kind: "return", whole: three()[1], place: 0 }, 400);
  await page.post("change", { kind: "return", job: "third" }, 404);
  expect((await page.post("change", { kind: "return", job: "second" })).job).toEqual(three()[1]);
  expect(await page.get()).toMatchObject({ dropped: [] });
  expect(record().jobs).toEqual(three());
  await page.post("change", { kind: "return", job: "second" }, 404);
});
