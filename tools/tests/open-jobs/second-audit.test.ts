import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { appendFileSync, chmodSync, existsSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { a, b, c, answer, first, job, last, lines, liveFixture, load, read, script, sessionFile, temp, user } from "./support/fixtures";
import { requests, take } from "./support/editor";
import { client, options, type Server } from "./support/http";

// What the second auditor found, cases 72 to 79 without the extension's own (extension.test.ts).
const word = "Zorb" + "lat77";
const plain = "zorb" + "lat";

it("72. right beside the word a value is taken whatever its shape", async () => {
  const { spokenSecrets } = await load("talks");
  const values = ["Zorb" + "lat@77", "zorb" + "/lat77", "zorb" + "\\lat77", "1907" + "fener", "2024" + "kedi", "cafe" + "2024", "Password" + "1!", "Parola" + "12", "ab" + "12"];
  for (const value of values) {
    expect(spokenSecrets("Şifre " + value)).toEqual([value]);
    expect(spokenSecrets(value + " parolası bu")).toEqual([value]);
    expect(spokenSecrets("parolam: " + value)).toEqual([value]);
  }
  for (const value of ["1907" + "fener", "cafe" + "2024", "zorb" + "/lat77", "ab" + "12"])
    expect(spokenSecrets(`şifre ekranı gelince şunu yaz ${value}`), value).toEqual([]);
  expect(spokenSecrets(`parolam ${word}'yi unutma`)).toEqual([word]);
});
it("72 and 77. beside the word but kept: endings, addresses, paths, sizes, amounts", async () => {
  const { spokenSecrets } = await load("talks");
  for (const text of ["şifre12", "şifre12 ekranı", "şifre 3440x1440", "2026'da şifre", "10.000TL şifre", "şifre 50mb", "şifre someone7@example.invalid", "şifre https://example.invalid/a7", "şifre ~/notes7", "şifre 79f3297f", "parola 20px", "şifre a/b7/c"])
    expect(spokenSecrets(text), text).toEqual([]);
});
it("76. words of our own work are not learned, however near they stand", async () => {
  const { TalkShelf, spokenSecrets } = await load("talks");
  for (const own of ["dxb-team3", "localhost:8197", "sunucu7:8197", "RTX4090", "WPA2", "1Password", "base64", "B85", "LV001", "seedance2"])
    for (const text of [`şifre ${own}`, `parola: ${own}`, `${own}'in şifresi`]) expect(spokenSecrets(text), text).toEqual([]);
  const dir = temp();
  writeFileSync(sessionFile(dir), lines(user("şifre web-site-2 işinde"), user(`parolam ${word}`)));
  const shelf = new TalkShelf({ sessionsDir: dir, isOurs: (w: string) => w === "web-site-2" });
  await shelf.look();
  expect(shelf.talks.get(a).entries.map((e: any) => e.text)).toEqual(["şifre web-site-2 işinde", "parolam [gizli]"]);
});
it("72. the engineer's words teach a value given directly, and nothing looser", async () => {
  const { TalkShelf } = await load("talks");
  const dir = temp();
  writeFileSync(sessionFile(dir), lines(user(`Is ${word} right?`), answer(`Yeni şifreniz: ${word}. Şifre: kasada, dosyası rapor77x.`)));
  writeFileSync(sessionFile(dir, b), lines(user("kasada rapor77x var")));
  const shelf = new TalkShelf({ sessionsDir: dir });
  await shelf.look();
  expect(shelf.talks.get(a).entries.map((e: any) => e.text)).toEqual(["Is [gizli] right?", "Yeni şifreniz: [gizli] Şifre: kasada, dosyası rapor77x."]);
  expect(shelf.talks.get(b).entries[0].text).toBe("kasada rapor77x var");
});
it("72. a value behind an English name is learned as well as hidden in its place", async () => {
  const { TalkShelf } = await load("talks");
  const dir = temp();
  writeFileSync(sessionFile(dir), lines(user(`password: ${word}`)));
  writeFileSync(sessionFile(dir, b), lines(user(`Then ${word} came`)));
  const shelf = new TalkShelf({ sessionsDir: dir });
  await shelf.look();
  expect(shelf.talks.get(b).entries[0].text).toBe("Then [gizli] came");
});

it("73. every text of a change is cleaned by the record's own writer", async () => {
  const { changeRecord } = await load("record");
  const path = join(temp(), "jobs.json");
  const at = { who: "session" };
  const made = changeRecord(path, { kind: "add", title: `Parola ${word}`, what: `parolam: ${plain}`, left: `pin ${"48" + "12"}`, next: `sk-${"Sample0x".repeat(4)}` }, at);
  expect(made).toMatchObject({ id: "parola-gizli", title: "Parola [gizli]", what: "parolam: [gizli]", left: "pin [gizli]", next: "[gizli]" });
  changeRecord(path, { kind: "set", job: made.id, fields: { next: `şifresi ${word}` } }, at);
  changeRecord(path, { kind: "note", job: made.id, text: `şifresi ${word}` }, { who: "ceo" });
  changeRecord(path, { kind: "line", text: `Modemin şifresi ${word} olsun` }, { who: "ceo" });
  expect(read(path)).not.toMatch(/zorb|4812|Sample0x/i);
  const own = changeRecord(path, { kind: "set", job: made.id, fields: { next: `parola parola-gizli-7 ve ${made.id}` } }, at);
  expect(own.next).toContain(made.id);
});

let server: Server | undefined, dirs: ReturnType<typeof options>, http: ReturnType<typeof client>;
beforeEach(() => {
  dirs = options();
});
afterEach(async () => {
  http?.disconnect();
  await server?.close();
  server = undefined;
});
async function boot() {
  const { startServer } = await load("server");
  server = (await startServer(dirs)) as Server;
  http = client(server);
}
const seed = (...jobs: object[]) => writeFileSync(dirs.recordPath, JSON.stringify({ version: 1, jobs }));
const record = () => JSON.parse(read(dirs.recordPath));
const soon = (test: () => Promise<void>, timeout = 5000) => vi.waitFor(test, { timeout, interval: 30 });
const change = (what: object) => http.post("change", what);

it("73. the server hides in his line and note what a talk taught, and learns from them", async () => {
  seed(job);
  writeFileSync(sessionFile(dirs.sessionsDir), lines(user(`parolam ${word}`)));
  writeFileSync(sessionFile(dirs.sessionsDir, b), lines(user(`Later ${plain} was said`)));
  await boot();
  await soon(async () => expect((await http.get()).talks).toHaveLength(2));
  await change({ kind: "note", job: "atlas", text: `Modemde ${word} yazıyor` });
  expect((await change({ kind: "line", text: `Yazıcıda ${word} dene` })).job.title).toBe("Yazıcıda [gizli] dene");
  await change({ kind: "note", job: "atlas", text: `parolam: ${plain}` });
  expect(read(dirs.recordPath)).not.toMatch(/zorb/i);
  await soon(async () => expect((await http.get()).talks.find((t: any) => t.id === b).hisLast.text).toBe("Later [gizli] was said"));
});
it("73. a session's command hides what is remembered in the state folder", async () => {
  const { TalkShelf } = await load("talks");
  seed(job);
  writeFileSync(sessionFile(dirs.sessionsDir), lines(user(`parolam ${word}`), user(`parola: ${plain}`)));
  await new TalkShelf({ sessionsDir: dirs.sessionsDir, hiddenPath: join(dirs.stateDir, "hidden.json") }).look();
  const hidden = read(join(dirs.stateDir, "hidden.json"));
  const run = (args: string[]) =>
    spawnSync(process.execPath, [script("jobs"), ...args], { encoding: "utf8", env: { PATH: process.env.PATH, HOME: temp(), OPEN_JOBS_RECORD: dirs.recordPath, OPEN_JOBS_STATE: dirs.stateDir } });
  const set = run(["set", "atlas", "--left", `Girişte ${word} soruldu`, "--next", `Yine ${plain} denenecek`]);
  expect(set.status, set.stderr).toBe(0);
  expect(record().jobs[0]).toMatchObject({ left: "Girişte [gizli] soruldu", next: "Yine [gizli] denenecek" });
  expect(run(["add", `Bak: ${word}`]).status).toBe(0);
  expect(read(dirs.recordPath)).not.toMatch(/zorb/i);
  expect(read(join(dirs.stateDir, "hidden.json"))).toBe(hidden);
});

const started = async (reply: object, body: object = { job: "atlas" }) => {
  const pending = http.post("open", body);
  const received = await take(dirs.stateDir);
  received.answer(reply);
  return pending;
};
it("74. a talk that is only starting is tied when its session is seen open, not before", async () => {
  seed(job);
  await boot();
  const { session, result } = await started({ ok: true, result: "starting" });
  expect(result).toBe("starting");
  await new Promise((done) => setTimeout(done, 1200));
  expect(record().jobs[0].talks).toEqual([]);
  liveFixture({ ...dirs, cwd: dirs.repository }, 222, session, "idle");
  await soon(async () => expect(record().jobs[0].talks).toEqual([session]));
  expect(record().jobs[0].log.at(-1)).toMatchObject({ who: session, change: "linked" });
});
it("74. when the model cannot be asked the next click is not told that a talk is starting", async () => {
  seed(job);
  delete (dirs as any).model;
  await boot();
  const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
  for (let i = 0; i < 2; i += 1) await http.post("open", { job: "atlas" }, 500);
  quiet.mockRestore();
  expect(requests(dirs.stateDir)).toEqual([]);
});
it("77. a second click within the start is held back, fresh is not, and a no does not hold back the next", async () => {
  seed(job);
  await boot();
  expect(await started({ ok: false, reason: "elsewhere" })).toMatchObject({ ok: false, reason: "elsewhere", session: null });
  const { session } = await started({ ok: true, result: "opened" });
  expect(await http.post("open", { job: "atlas" })).toEqual({ ok: false, reason: "starting", session });
  expect(requests(dirs.stateDir)).toEqual([]);
  expect((await started({ ok: true, result: "opened" }, { job: "atlas", fresh: true })).session).not.toBe(session);
});
it("77. the state comes again every 15 seconds with a new look, though nothing changed", async () => {
  await boot();
  const stream = await http.stream();
  const { lookedAt, ...before } = await stream.until();
  const { lookedAt: again, ...after } = await stream.until(() => true, 16500);
  expect(after).toEqual(before);
  expect(Date.parse(again) - Date.parse(lookedAt)).toBeGreaterThan(10000);
}, 20000);
it("77. a file that did not change is not opened, even when opening it would fail", async () => {
  const { TalkShelf } = await load("talks");
  writeFileSync(sessionFile(dirs.sessionsDir), lines(user("One")));
  const shelf = new TalkShelf({ sessionsDir: dirs.sessionsDir });
  await shelf.look();
  chmodSync(sessionFile(dirs.sessionsDir), 0o200); // may be written, not read; the change time of its content stays
  expect(await shelf.look()).toEqual([]);
  appendFileSync(sessionFile(dirs.sessionsDir), lines(user("Two")));
  await expect(shelf.look()).rejects.toThrow(); // the measure itself: now it is opened
});
it("77. an old talk tied to nothing gets no file", async () => {
  writeFileSync(sessionFile(dirs.sessionsDir, a), lines(user("Old", { timestamp: "2026-11-02T10:00:00.000Z" })));
  writeFileSync(sessionFile(dirs.sessionsDir, b), lines(user("New")));
  await boot();
  await soon(async () => {
    const { talks } = await http.get();
    expect(talks.find((t: any) => t.id === b).file).toBeTruthy();
    expect(talks.find((t: any) => t.id === a).file).toBeNull();
  });
  expect(existsSync(join(dirs.talksDir, "2026-11-02"))).toBe(false);
});

it("75. a file's name holds no backtick and no line break", async () => {
  const { keepTalk } = await load("talk-file");
  const { path } = keepTalk(temp(), { id: a, title: "Run `rm` now\u2028then\nrest\u0085end", began: first, last, entries: [], lastAnswer: null });
  expect(path).toMatch(/ - Run rm now then rest end\.md$/);
});
it("75. a prompt that begins like an option is refused", async () => {
  const { readRequest } = await load("decisions");
  const request = { id: a, at: first, kind: "start", session: b, name: "Sample", model: "model-2", effort: "high", prompt: "Begin -here" };
  const readIt = (prompt: string) => readRequest(JSON.stringify({ ...request, prompt }), { now: Date.parse(first), roots: [] });
  expect(readIt("Begin -here")).not.toBeNull();
  for (const prompt of ["-p", "--dangerously-skip-permissions go"]) expect(readIt(prompt)).toBeNull();
});

it("78. a row of another shape costs that row alone, in its talk and on the whole screen", async () => {
  const odd = [
    user([null, 7]),
    user({ text: "an object" }),
    { type: "assistant", timestamp: last, message: { content: [{ type: "text" }, null], stop_reason: "end_turn" } },
    { type: "assistant", message: null },
    { type: "attachment", timestamp: first, attachment: { type: "queued_command", commandMode: "prompt", prompt: 5, origin: { kind: "human" } } },
    { type: "custom-title", customTitle: 12 },
    { type: "ai-title", aiTitle: { a: 1 } },
    user("No time", { timestamp: undefined }),
    user("Bad time", { timestamp: "yesterday" }),
    { type: 9, entrypoint: 4 },
    [1, 2],
  ];
  writeFileSync(sessionFile(dirs.sessionsDir), lines(user("Before"), ...odd, answer("After")));
  writeFileSync(sessionFile(dirs.sessionsDir, c), lines(user("Another")));
  await boot();
  await soon(async () => expect((await http.get()).talks).toHaveLength(2));
  const talk = await http.get("/api/talk/" + a);
  expect(talk.entries.map((e: any) => e.text)).toEqual(["Before", "After"]);
  expect(talk.title).toBe("Before");
});

it("79. a refused change says why", async () => {
  seed(job, { ...job, id: "closed", state: "done" });
  await boot();
  for (const [what, reason] of [
    [{ kind: "note", job: "atlas", text: "x".repeat(1001) }, "too-long"],
    [{ kind: "note", job: "atlas", text: "  " }, "empty"],
    [{ kind: "line", text: " " }, "empty"],
    [{ kind: "line", text: "word ".repeat(900) }, "too-long"],
    [{ kind: "finish", job: "closed" }, "finished-already"],
    [{ kind: "reopen", job: "atlas" }, "not-finished"],
    [{ kind: "unlink", job: "atlas", talk: a }, "not-tied"],
  ] as const)
    expect(await http.post("change", what, 400), what.kind).toMatchObject({ error: "invalid", reason });
  const { TEXT } = await import("file://" + join(script("record"), "../page/strings.mjs").replaceAll(" ", "%20"));
  for (const reason of ["too-long", "empty", "finished-already", "not-finished", "not-tied", "taken"]) expect(TEXT.whyNot[reason]).toMatch(/\S/);
});
