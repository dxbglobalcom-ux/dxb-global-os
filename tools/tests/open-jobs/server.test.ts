import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { appendFileSync, existsSync, mkdirSync, unlinkSync, watch, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  a,
  b,
  c,
  d,
  answer,
  cli,
  first,
  job,
  last,
  lines,
  liveFixture,
  load,
  mode,
  read,
  sessionFile,
  user,
} from "./support/fixtures";
import { requests, take } from "./support/editor";
import { client, options, type Server } from "./support/http";

let dirs: ReturnType<typeof options>, server: Server | undefined, http: ReturnType<typeof client>;
const record = () => JSON.parse(read(dirs.recordPath));
const seed = (...jobs: object[]) => writeFileSync(dirs.recordPath, JSON.stringify({ version: 1, jobs }));
const save = (id: string, ...rows: unknown[]) =>
  writeFileSync(sessionFile(dirs.sessionsDir, id), lines(...rows));
const live = (id: string) => liveFixture({ ...dirs, cwd: dirs.repository }, 111, id, "busy");
const talkPath = "/api/talk/" + a;
const open = { job: "atlas" };
const add = { kind: "add", title: "New" };
const ok = { ok: true, result: "shown" };
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
async function boot() {
  const { startServer } = await load("server");
  const started: Server = await startServer(dirs);
  server = started;
  http = client(started);
  return started;
}
async function stop() {
  if (!server) return;
  const running = server;
  server = undefined;
  http.disconnect();
  await running.close();
}
beforeEach(() => {
  dirs = options();
});
afterEach(stop);

async function roundTrip(body: object, reply: object = ok, route = "open") {
  const pending = http.post(route, body);
  const [response, request] = await Promise.all([
    pending,
    take(dirs.stateDir).then((received) => {
      received.answer(reply);
      return received.request;
    }),
  ]);
  return { response, request };
}
async function noEditor(action: () => Promise<void>) {
  const folder = join(dirs.stateDir, "requests");
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const names: string[] = [];
  const watcher = watch(folder, (_, name) => {
    if (name) names.push(name);
  });
  try {
    await action();
    await new Promise((resolve) => setImmediate(resolve));
    expect(names).toEqual([]);
    expect(requests(dirs.stateDir)).toEqual([]);
  } finally {
    watcher.close();
  }
}
async function stateWith(id: string) {
  let row: any;
  await vi.waitFor(
    async () => {
      const state = await http.get();
      row = state.talks.find((t: any) => t.id === id);
      expect(row).toBeDefined();
    },
    { timeout: 3000, interval: 25 },
  );
  return row;
}

it("40. loopback URL and a persistent private key", async () => {
  const { port, key, url } = await boot();
  expect(port).toBeGreaterThan(0);
  expect(new URL(url).origin).toBe("http://127.0.0.1:" + port);
  expect(/^[a-f0-9]{64}$/i.test(key)).toBe(true);
  const keyFile = join(dirs.stateDir, "key");
  expect(mode(keyFile)).toBe(0o600);
  expect(read(keyFile).trim() === key).toBe(true);
  await stop();
  expect((await boot()).key === key).toBe(true);
});
it("40. the page exposes its own key and applies restrictive headers to local assets", async () => {
  const { url, key } = await boot();
  const page = await http.call("/", 200, { anonymous: true });
  expect(page.text.includes('<meta name="open-jobs-key" content="' + key + '"')).toBe(true);
  function checkHeaders(headers: typeof page.headers) {
    const csp = headers["content-security-policy"];
    expect(csp).toMatch(/\S/);
    expect(csp).not.toMatch(/unsafe-inline|unsafe-eval|https?:|\/\/|\*/i);
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["cache-control"]).toContain("no-store");
  }
  checkHeaders(page.headers);
  for (const match of page.text.matchAll(/<(?:script|link)\b[^>]*\b(?:href|src)=["']([^"']+)["']/gi)) {
    const resource = new URL(match[1], url);
    if (resource.protocol === "data:") continue;
    expect(resource.origin).toBe(new URL(url).origin);
    checkHeaders((await http.call(resource.pathname + resource.search, 200, { anonymous: true })).headers);
  }
});
it("40. Host is checked for page, data, stream and writes with the exact port", async () => {
  seed(job);
  const { port } = await boot();
  for (const host of ["example.invalid:" + port, "localhost", "127.0.0.1:1"]) {
    for (const path of ["/", "/api/state", "/api/stream", "/api/change"])
      await http.call(path, 403, {
        headers: { Host: host },
        body: path.endsWith("change") ? JSON.stringify(add) : undefined,
      });
  }
  await http.call("/api/state", 200, { headers: { Host: "localhost:" + port } });
  expect(record().jobs).toEqual([job]);
});
it("41. invalid or null Origin and cross-site API requests fail even with a key", async () => {
  seed(job);
  const { port } = await boot();
  for (const origin of [
    "null",
    "https://localhost:" + port,
    "http://example.invalid:" + port,
    "http://localhost:1",
  ]) {
    await http.call("/", 403, { headers: { Origin: origin } });
    await http.call("/api/change", 403, { body: JSON.stringify(add), headers: { Origin: origin } });
  }
  await http.call("/api/state", 403, { headers: { "Sec-Fetch-Site": "cross-site" } });
  await http.call("/api/change", 403, {
    headers: { "Sec-Fetch-Site": "cross-site" },
    body: JSON.stringify(add),
  });
  for (const host of ["localhost", "127.0.0.1"])
    await http.call("/api/state", 200, {
      headers: { Host: host + ":" + port, Origin: "http://" + host + ":" + port },
    });
  expect(record().jobs).toEqual([job]);
});
it("42. missing and wrong keys cannot read data, write the record or ask the editor", async () => {
  seed(job);
  await boot();
  await noEditor(async () => {
    for (const headers of [{}, { "X-Open-Jobs-Key": "wrong" }] as Record<string, string>[]) {
      for (const path of ["/api/state", "/api/stream", talkPath, talkPath + "/picture?path=a.png"])
        await http.call(path, 403, { anonymous: true, headers });
      for (const [route, data] of [
        ["change", add],
        ["open", open],
        ["show", { talk: a }],
      ] as const)
        await http.call("/api/" + route, 403, { anonymous: true, headers, body: JSON.stringify(data) });
    }
  });
  expect(record().jobs).toEqual([job]);
});
it("42. media type, byte limit, syntax, route and method failures never change jobs", async () => {
  seed(job);
  await boot();
  await http.call("/api/change", 415, {
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(add),
  });
  await http.call("/api/change", 413, { body: JSON.stringify({ ...add, what: "🟢".repeat(17000) }) });
  await http.call("/api/change", 400, { body: "{" });
  await http.call("/api/unknown", 404);
  await http.call("/missing", 404);
  await http.call("/api/change", 405);
  await http.call("/api/state", 405, { body: "{}" });
  expect(record().jobs).toEqual([job]);
});
it("43. record errors keep their codes and details, a valid finish records the CEO", async () => {
  seed(job);
  await boot();
  for (const [body, status, error] of [
    [{ kind: "finish", job: "unknown" }, 404, "unknown"],
    [{ kind: "reopen", job: "atlas" }, 400, "invalid"],
    [{ kind: "ready", job: "atlas" }, 409, "refused"],
  ] as const) {
    expect(await http.post("change", body, status)).toMatchObject({
      error,
      detail: expect.stringMatching(/\S/),
    });
    expect(record().jobs).toEqual([job]);
  }
  const result = await http.post("change", { kind: "finish", job: "atlas" });
  expect(result.job.state).toBe("done");
  expect(result.job.log.at(-1)).toMatchObject({ who: "ceo", change: "finished", from: "open" });
  expect(record().jobs).toEqual([result.job]);
});
it("44. unknown jobs and extra open keys create no requests", async () => {
  seed(job);
  await boot();
  await noEditor(async () => {
    await http.call("/api/open", 404, { body: JSON.stringify({ job: "missing" }) });
    for (const body of [
      { ...open, prompt: "Other" },
      { ...open, model: "other" },
      { talk: a, extra: 1 },
    ]) {
      await http.call("/api/open", 400, { body: JSON.stringify(body) });
    }
  });
});
it("45. live talk goes to the front, fresh opens a new linked talk with the configured model", async () => {
  seed({
    ...job,
    talks: [a],
    title: "PrivateTitle",
    what: "PrivateText",
    left: "PrivateLeft",
    next: "PrivateNext",
    log: [...job.log, { change: "note", text: "PrivateNote", at: first, who: "ceo" }],
  });
  live(a);
  await boot();
  const row = await stateWith(a);
  expect(row.live).toBe("working");
  const front = await roundTrip(open);
  expect(front.request).toMatchObject({ kind: "front", pid: 111 });
  expect(front.response).toMatchObject({ ...ok, session: a });
  const fresh = await roundTrip({ ...open, fresh: true });
  expect(fresh.request).toMatchObject({
    kind: "start",
    name: "PrivateTitle",
    ...dirs.model,
    session: expect.stringMatching(uuid),
  });
  expect(fresh.request.session).not.toBe(a);
  expect(fresh.request.prompt).toContain("node tools/scripts/open-jobs/jobs.mjs show atlas");
  expect(fresh.request.prompt).not.toContain("Private");
  expect(fresh.response).toMatchObject({ ok: true, session: fresh.request.session });
  expect(record().jobs[0].talks).toEqual(expect.arrayContaining([a, fresh.request.session]));
});
it("45. without a live talk only a successful start links the session, never before reply", async () => {
  seed(job);
  await boot();
  const before = read(dirs.recordPath);
  const failure = { ok: false, reason: "unavailable" };
  const failed = await roundTrip(open, failure);
  expect(failed.request.kind).toBe("start");
  expect(failed.response).toMatchObject(failure);
  expect(read(dirs.recordPath)).toBe(before);
  const pending = http.post("open", open);
  const received = await take(dirs.stateDir);
  const prior = read(dirs.recordPath);
  received.answer(ok);
  const result = await pending;
  expect(prior).toBe(before);
  expect(received.request.kind).toBe("start");
  expect(result.session).toMatch(uuid);
  expect(result.session).not.toBe(failed.request.session);
  expect(record().jobs[0].talks).toEqual([received.request.session]);
  expect(received.request.session).toBe(result.session);
});
it("45. completed jobs never create a request, even with fresh", async () => {
  seed(job);
  await boot();
  await http.post("change", { ...open, kind: "finish" });
  await noEditor(async () => {
    for (const body of [open, { ...open, fresh: true }])
      await http.call("/api/open", 409, { body: JSON.stringify(body) });
  });
});
it("46. only an open talk can be brought forward, including one with no entries yet", async () => {
  live(a);
  save(b, user("Earlier"));
  await boot();
  await stateWith(a);
  const { response, request } = await roundTrip({ talk: a });
  expect(request).toMatchObject({ kind: "front", pid: 111 });
  expect(response).toMatchObject({ ok: true, session: a });
  await noEditor(async () => {
    await http.call("/api/open", 404, { body: JSON.stringify({ talk: b }) });
  });
});
it("47. closed editor returns a normal response without tying a session", async () => {
  seed(job);
  dirs.takeWithin = 100;
  await boot();
  expect(await http.post("open", open)).toMatchObject({ ok: false, reason: "closed" });
  expect(record().jobs).toEqual([job]);
  expect(requests(dirs.stateDir)).toEqual([]);
});
it("48. the first state arrives on connection and a separate CLI write reaches the stream within two seconds", async () => {
  seed();
  await boot();
  const stream = await http.stream();
  expect(await stream.until()).toMatchObject({
    record: { ok: true },
    jobs: [],
    talks: [],
    reading: { done: 0, total: 0 },
    lookedAt: expect.any(String),
    today: expect.stringMatching(/^\d{4}-\d\d-\d\d$/),
  });
  const result = cli(dirs.recordPath, ["add", "Atlas"]);
  expect(result.status, result.stderr).toBe(0);
  const state = await stream.until((s) => s.jobs.some((j: any) => j.id === "atlas"));
  expect(state.jobs).toEqual(record().jobs);
});
it("49. appended answer is published in the stream and on disk within five seconds", async () => {
  save(a, user("Question"));
  await boot();
  const stream = await http.stream();
  await stream.until((s) => s.talks.some((t: any) => t.id === a && t.answered === null));
  const deadline = performance.now() + 5000;
  appendFileSync(sessionFile(dirs.sessionsDir), lines(answer("Answer text")));
  const state = await stream.until((s) => s.talks.some((t: any) => t.answered === last && t.file), 5000);
  const row = state.talks.find((t: any) => t.id === a);
  expect(row).toMatchObject({
    id: a,
    began: first,
    last,
    live: null,
    jobs: [],
    hisLast: { text: "Question", at: first },
  });
  await vi.waitFor(() => expect(read(row.file)).toContain("Answer text"), {
    timeout: Math.max(1, deadline - performance.now()),
    interval: 20,
  });
  expect(performance.now()).toBeLessThanOrEqual(deadline);
  expect(await http.get(talkPath)).toMatchObject({
    id: a,
    began: first,
    last,
    live: null,
    file: row.file,
    lastAnswer: { at: last, text: "Answer text" },
    entries: [
      { who: "ceo", text: "Question" },
      { who: "engineer", part: "answer", text: "Answer text" },
    ],
  });
}, 10000);
it("50. startup keeps talks spanning the cutoff and old shared talks, sorted by last entry", async () => {
  const old = "2026-11-02T10:00:00.000Z";
  const cutoff = new Date(2026, 11, 7, 0, 0).toISOString();
  seed({ ...job, talks: [a] }, { ...job, id: "other", title: "Other", talks: [a] });
  save(a, user("Old", { timestamp: old }));
  save(b, user("Started", { timestamp: old }), { ...answer("Boundary"), timestamp: cutoff });
  save(c, user("New"));
  await boot();
  await vi.waitFor(
    async () => {
      const state = await http.get();
      expect(state.talks.map((t: any) => t.id)).toEqual([c, b, a]);
      expect([...state.talks[2].jobs].sort()).toEqual(["atlas", "other"]);
      for (const row of state.talks) expect(existsSync(row.file)).toBe(true);
    },
    { timeout: 4000, interval: 30 },
  );
  const { file } = await http.get(talkPath);
  await stop();
  unlinkSync(sessionFile(dirs.sessionsDir));
  await boot();
  expect(await http.get(talkPath)).toMatchObject({
    id: a,
    file,
    began: old,
    last: old,
    markdown: read(file),
    live: null,
  });
}, 8000);
it("50. show sends only the selected source or archived talk path to the fake editor", async () => {
  seed({ ...job, sources: ["one.md", "two.md"] });
  writeFileSync(join(dirs.repository, "two.md"), "Sample");
  save(a, user("Read"));
  await boot();
  const row = await stateWith(a);
  for (const [body, path] of [
    [{ ...open, source: 1 }, join(dirs.repository, "two.md")],
    [{ talk: a }, row.file],
  ] as const) {
    const { request, response } = await roundTrip(body, ok, "show");
    expect(request).toMatchObject({ kind: "show", path });
    expect(response).toMatchObject(ok);
  }
});
it("50. picture replies require a reference in that talk and recognized file bytes", async () => {
  const png = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
  const extra = [
    ["photo.jpg", Buffer.from("ffd8ffe000104a464946000101000001", "hex")],
    ["shape.gif", Buffer.from("GIF89a0000000000")],
    ["image.webp", Buffer.from("RIFF0000WEBPVP8 ")],
  ] as const;
  for (const [name, bytes] of extra) writeFileSync(join(dirs.repository, name), bytes);
  writeFileSync(join(dirs.repository, "sample.png"), png);
  writeFileSync(join(dirs.repository, "other.png"), png);
  writeFileSync(join(dirs.repository, "wrong.png"), "ordinary text");
  save(a, user("![image](sample.png) ![text](wrong.png) ![a](photo.jpg) ![b](shape.gif) ![c](image.webp)"));
  save(d, user("![image](other.png)"));
  const { key } = await boot();
  await stateWith(a);
  const picture = talkPath + "/picture?path=";
  expect((await http.call(picture + "sample.png&key=" + key, 200, { anonymous: true })).bytes).toEqual(png);
  for (const [name, bytes] of extra) expect((await http.call(picture + name)).bytes).toEqual(bytes);
  for (const path of ["other.png", "wrong.png", "missing.png"]) await http.call(picture + path, 404);
});
it("51. broken at startup gives empty jobs and a reason, failed changes leave the bytes untouched", async () => {
  writeFileSync(dirs.recordPath, "{");
  await boot();
  expect(await http.get()).toMatchObject({
    jobs: [],
    record: { ok: false, detail: expect.stringMatching(/\S/) },
  });
  expect(await http.post("change", add, 409)).toMatchObject({
    error: "broken",
    detail: expect.stringMatching(/\S/),
  });
  expect(read(dirs.recordPath)).toBe("{");
});
it("51. the stream retains good jobs through corruption and announces recovery without a request", async () => {
  seed(job);
  await boot();
  const stream = await http.stream();
  await stream.until((s) => s.record.ok && s.jobs.length === 1);
  writeFileSync(dirs.recordPath, "{");
  expect(await stream.until((s) => !s.record.ok, 4000)).toMatchObject({
    jobs: [job],
    record: { detail: expect.stringMatching(/\S/) },
  });
  seed({ ...job, title: "Recovered" });
  expect((await stream.until((s) => s.record.ok, 4000)).jobs).toEqual([{ ...job, title: "Recovered" }]);
}, 12000);
it("52. close resolves and ends all still-connected streams", async () => {
  const running = await boot();
  const one = await http.stream(),
    two = await http.stream();
  await Promise.all([one.until(), two.until()]);
  await Promise.all([running.close(), one.end, two.end]);
  server = undefined;
});
it("54. spoken values are absent from server state, talk and archived files", async () => {
  const word = "Zorb" + "lat77";
  save(a, user("parolam " + word));
  save(b, user("Keep " + word), answer("Seen " + word));
  await boot();
  await vi.waitFor(
    async () => {
      const state = await http.get();
      expect(state.talks).toHaveLength(2);
      expect(JSON.stringify(state)).not.toContain(word);
      for (const row of state.talks) {
        expect(read(row.file)).not.toContain(word);
        expect(read(row.file)).toContain("[gizli]");
      }
    },
    { timeout: 5000, interval: 40 },
  );
  expect((await http.get("/api/talk/" + b)).lastAnswer.text).toBe("Seen [gizli]");
  expect(mode(join(dirs.stateDir, "hidden.json"))).toBe(0o600);
}, 8000);
