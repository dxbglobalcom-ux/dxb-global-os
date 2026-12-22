#!/usr/bin/env node
// The server of his screen "İşlerim", on 127.0.0.1 only: it shows the record of open jobs with what is live around it,
// takes his clicks, keeps each talk's file, and asks VS Code to open a job. A page of another origin gets nothing here.
import { execFile } from "node:child_process";
import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync, statSync, watch } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { askEditor, firstPrompt } from "./editor.mjs";
import { openTalks } from "./live.mjs";
import { parseMarkdown, picturePaths } from "./markdown.mjs";
import { TEXT } from "./page/strings.mjs";
import { writePrivate } from "./private-file.mjs";
import { RecordError, changeRecord, dayOf, readRecord } from "./record.mjs";
import { keepTalk, keptTalks } from "./talk-file.mjs";
import { TalkShelf } from "./talks.mjs";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const REPOSITORY = resolve(HERE, "../../..");
const QUICK_LOOK = 500; // milliseconds: the record and the open talks
const FULL_LOOK = 3000; // all session files, should the kernel's word about one be missed
const HEARTBEAT = 15_000; // the state again, so that the page can say when it was last looked
const SETTLE = 200; // a talk is written in bursts
const START_TAKES = 20_000; // a new session needs this long until it is seen as open
const BODY_LIMIT = 64 * 1024;
const PICTURE_LIMIT = 32 * 1024 * 1024;

const SCRIPTS = ["page.js", "state.js", "table.js", "sheet.js", "pieces.js", "reading.js", "dom.js", "strings.mjs"];
const FILES = {
  "/": ["page/index.html", "text/html"],
  "/page.css": ["page/page.css", "text/css"],
  "/icon.svg": ["page/icon.svg", "image/svg+xml"],
  "/markdown.mjs": ["markdown.mjs", "text/javascript"],
  ...Object.fromEntries(SCRIPTS.map((name) => [`/${name}`, [`page/${name}`, "text/javascript"]])),
};
// VS Code shows the page in a frame of its own; no web page may.
const POLICY = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; "
  + "form-action 'none'; frame-ancestors 'self' vscode-webview: vscode-file:";
const ERROR_STATUS = { unknown: 404, invalid: 400, refused: 409, broken: 409, busy: 409 };

class Answer extends Error {
  constructor(status, code, detail) {
    super(detail);
    Object.assign(this, { status, code });
  }
}
const deny = (detail) => { throw new Answer(403, "forbidden", detail); };
const unknown = (detail) => { throw new Answer(404, "unknown", detail); };
const invalid = (detail) => { throw new Answer(400, "invalid", detail); };

async function leadModel(repository) {
  const seats = join(repository, "tools/scripts/governance/seats.mjs");
  const { stdout } = await promisify(execFile)(process.execPath, [seats, "value", "lead"]);
  const [model, effort] = stdout.trim().split(/\s+/);
  return { model, effort };
}

function keptKey(stateDir) {
  const path = join(stateDir, "key");
  const key = existsSync(path) ? readFileSync(path, "utf8").trim() : "";
  if (/^[0-9a-f]{64}$/.test(key)) return key;
  const made = randomBytes(32).toString("hex");
  writePrivate(path, `${made}\n`);
  return made;
}

const PICTURE_SHAPES = [
  ["image/png", (b) => b.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))],
  ["image/jpeg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["image/webp", (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP"],
  ["image/gif", (b) => /^GIF8[79]a/.test(b.toString("latin1", 0, 6))],
];

const homeOr = (path) => path.replace(/^~(?=\/)/, homedir());

export async function startServer(options = {}) {
  const claude = join(homedir(), ".claude");
  const {
    port = 0, repository = REPOSITORY, recordPath = join(repository, "work/open-jobs.json"),
    sessionsDir = join(claude, "projects", repository.replace(/[^A-Za-z0-9]/g, "-")), liveDir = join(claude, "sessions"), procDir = "/proc",
    stateDir = join(homedir(), ".local/state/dxb/open-jobs"), talksDir = join(homedir(), "DxB Konuşmalar"),
    keepFrom = "2026-12-07", model, takeWithin, answerWithin,
  } = options;

  const key = keptKey(stateDir);
  const shelf = new TalkShelf({ sessionsDir, hiddenPath: join(stateDir, "hidden.json") });
  const kept = keptTalks(talksDir);
  const streams = new Set();
  let record = { ok: true, detail: null, jobs: [], mark: undefined };
  let open = new Map();
  let ready = false; // the first look at all talks is over; before it no text is shown, a secret in it might not be known yet
  let closing = false;
  let lastSent = "";

  // ── Looking ──────────────────────────────────────────────────────────────────────────────────────────────────

  function readTheRecord() {
    const found = statSync(recordPath, { throwIfNoEntry: false });
    const mark = found ? `${found.ino} ${found.size} ${found.mtimeMs}` : "none";
    if (mark === record.mark) return;
    try {
      record = { ok: true, detail: null, jobs: readRecord(recordPath).jobs, mark };
    } catch (error) {
      record = { ...record, ok: false, detail: error.message, mark };
    }
    if (ready) keepFiles([...shelf.talks.values()].filter((t) => !kept.has(t.id)));
  }

  const tiedTo = (id) => record.jobs.filter((j) => j.talks.includes(id)).map((j) => j.id);

  function keepFiles(talks) {
    for (const talk of talks) {
      if (!talk.last || (dayOf(new Date(talk.last)) < keepFrom && !tiedTo(talk.id).length)) continue;
      try {
        const { path } = keepTalk(talksDir, talk);
        kept.set(talk.id, { id: talk.id, title: talk.title, began: talk.began, last: talk.last, path });
      } catch (error) {
        console.error(`the file of talk ${talk.id} was not written: ${error.message}`);
      }
    }
  }

  function summary(id) {
    const talk = shelf.talks.get(id);
    const { title = TEXT.file.untitled, began = null, last = null } = talk ?? kept.get(id) ?? {};
    return {
      id, title, began, last, live: open.get(id)?.status ?? null,
      hisLast: talk?.hisLast ?? null, answered: talk?.lastAnswer?.at ?? null, jobs: tiedTo(id), file: kept.get(id)?.path ?? null,
    };
  }

  function state() {
    const ids = ready ? new Set([...open.keys(), ...kept.keys(), ...[...shelf.talks].filter(([, t]) => t.last).map(([id]) => id)]) : [];
    const newest = (t) => t.last ?? new Date(open.get(t.id)?.at ?? 0).toISOString();
    return {
      today: dayOf(new Date()),
      record: { ok: record.ok, detail: record.detail },
      jobs: record.jobs,
      talks: [...ids].map(summary).sort((a, b) => newest(b).localeCompare(newest(a))),
      reading: ready ? { done: shelf.progress.total, total: shelf.progress.total } : { ...shelf.progress },
    };
  }
  const withTime = (body) => JSON.stringify({ lookedAt: new Date().toISOString(), ...body });

  function tell({ always = false } = {}) {
    const now = state();
    const text = JSON.stringify(now);
    if (text === lastSent && !always) return;
    lastSent = text;
    const event = `data: ${withTime(now)}\n\n`;
    for (const stream of streams) stream.write(event);
  }

  function quickLook() {
    readTheRecord();
    open = openTalks({ liveDir, procDir, cwd: repository });
    tell();
  }

  // One look at the session files at a time; what is asked for meanwhile is looked at after it.
  let looking = Promise.resolve();
  const look = (ids) => {
    looking = looking.then(async () => {
      if (closing) return;
      const changed = await shelf.look(ids);
      ready = true;
      keepFiles(changed);
      tell();
    }).catch((error) => console.error(`a look at the talks failed: ${error.message}`));
    return looking;
  };

  let lookingAtAll = false;
  async function fullLook() {
    if (lookingAtAll) return;
    lookingAtAll = true;
    await look();
    lookingAtAll = false;
  }

  const touched = new Set();
  let settle = null;
  function onSessionFile(_, name) {
    if (!name?.endsWith(".jsonl")) return;
    touched.add(name.slice(0, -".jsonl".length));
    settle ??= setTimeout(() => {
      settle = null;
      look([...touched]);
      touched.clear();
    }, SETTLE);
  }

  // ── The door ─────────────────────────────────────────────────────────────────────────────────────────────────

  function checkDoor(request, url) {
    const hosts = ["127.0.0.1", "localhost"].map((h) => `${h}:${server.address().port}`);
    const { host, origin } = request.headers;
    if (!hosts.includes(host)) deny("this host is not served");
    if (origin !== undefined && !hosts.some((h) => origin === `http://${h}`)) deny("this origin is not served");
    if (!url.pathname.startsWith("/api/")) return;
    if (request.headers["sec-fetch-site"] === "cross-site") deny("this origin is not served");
    const given = Buffer.from(String(request.headers["x-open-jobs-key"] ?? url.searchParams.get("key") ?? ""));
    if (given.length !== key.length || !timingSafeEqual(given, Buffer.from(key))) deny("the page's key is missing or wrong");
  }

  async function bodyOf(request) {
    if (!/^application\/json\s*(;|$)/i.test(request.headers["content-type"] ?? "")) throw new Answer(415, "invalid", "only JSON is taken");
    const pieces = [];
    let size = 0;
    for await (const piece of request) {
      size += piece.length;
      if (size > BODY_LIMIT) throw new Answer(413, "invalid", "the body is too long");
      pieces.push(piece);
    }
    let body;
    try {
      body = JSON.parse(Buffer.concat(pieces).toString("utf8"));
    } catch {
      invalid("the body is not JSON");
    }
    if (body === null || typeof body !== "object" || Array.isArray(body)) invalid("the body must be an object");
    return body;
  }

  const hasOnly = (body, required, optional = []) => required.every((k) => body[k] !== undefined)
    && Object.keys(body).every((k) => required.includes(k) || optional.includes(k));
  const jobOf = (id) => record.jobs.find((j) => j.id === id) ?? unknown("no such job");

  // ── What a call does ─────────────────────────────────────────────────────────────────────────────────────────

  function change(body) {
    const job = changeRecord(recordPath, body, { who: "ceo" });
    quickLook();
    return { job };
  }

  const ask = (request) => askEditor(stateDir, request, { takeWithin, answerWithin });
  const front = async (id) => ({ ...await ask({ kind: "front", pid: open.get(id).pid }), session: id });

  const lastTalked = (ids) => ids.map(summary).sort((a, b) => String(b.last).localeCompare(String(a.last)))[0];
  const starting = new Map(); // job → { session, at }: the second click of a double click must not start a second session

  async function start(job) {
    const session = randomUUID();
    starting.set(job.id, { session, at: Date.now() });
    const talkFile = lastTalked(job.talks.filter((id) => kept.has(id)))?.file;
    const request = { kind: "start", session, name: job.title, ...(model ?? await leadModel(repository)), prompt: firstPrompt({ job: job.id, talkFile }) };
    const answer = await ask(request).catch((error) => {
      starting.delete(job.id);
      throw error;
    });
    if (!answer.ok) starting.delete(job.id);
    else {
      try {
        change({ kind: "link", job: job.id, talk: session });
      } catch (error) { // the session is open all the same: the page shows it among the talks tied to no job
        console.error(`talk ${session} was not tied to ${job.id}: ${error.message}`);
      }
    }
    return { ...answer, session: answer.ok ? session : null };
  }

  async function openWork(body) {
    quickLook();
    if (hasOnly(body, ["talk"])) return open.has(body.talk) ? front(body.talk) : unknown("this talk is not open");
    if (!hasOnly(body, ["job"], ["fresh"]) || ![undefined, true, false].includes(body.fresh)) invalid("say a job, or a talk");
    const job = jobOf(body.job);
    if (job.state === "done") throw new Answer(409, "refused", "this job is finished; bring it back first");
    await looking;
    const talks = job.talks.filter((id) => open.has(id));
    if (talks.length && !body.fresh) return front(lastTalked(talks).id);
    const begun = starting.get(job.id);
    if (begun && !body.fresh && !open.has(begun.session) && Date.now() - begun.at < START_TAKES) return { ok: false, reason: "starting", session: begun.session };
    return start(job);
  }

  function showFile(body) {
    if (hasOnly(body, ["talk"])) return ask({ kind: "show", path: kept.get(body.talk)?.path ?? unknown("this talk has no file") });
    if (!hasOnly(body, ["job", "source"])) invalid("say a talk, or a job and the number of its source");
    const path = jobOf(body.job).sources[body.source] ?? unknown("no such source");
    if (!existsSync(join(repository, path))) unknown("this file is no longer there");
    return ask({ kind: "show", path: join(repository, path) });
  }

  async function talkOf(id) {
    await looking;
    const talk = shelf.talks.get(id);
    const { title, began, last, live, file } = summary(id);
    if (talk?.last) return { id, title, began, last, file, live, lastAnswer: talk.lastAnswer, entries: talk.entries };
    if (!file || !existsSync(file)) unknown("no such talk");
    return { id, title, began, last, file, live: null, markdown: readFileSync(file, "utf8") };
  }

  async function picture(id, wanted) {
    const { entries, markdown } = await talkOf(id);
    const texts = entries ? entries.map((e) => e.text) : [markdown];
    if (!wanted || !texts.some((t) => t.includes(wanted) && picturePaths(parseMarkdown(t)).includes(wanted))) unknown("this talk shows no such picture");
    const path = resolve(repository, homeOr(wanted));
    const found = statSync(path, { throwIfNoEntry: false });
    if (!found?.isFile() || found.size > PICTURE_LIMIT) unknown("the picture is no longer there");
    const bytes = readFileSync(path);
    const type = PICTURE_SHAPES.find(([, fits]) => fits(bytes))?.[0] ?? unknown("this file is not a picture");
    return { type, bytes };
  }

  function stream(request, response) {
    response.writeHead(200, { ...headers("text/event-stream"), Connection: "keep-alive" });
    response.write(`data: ${withTime(state())}\n\n`);
    streams.add(response);
    request.on("close", () => streams.delete(response));
  }

  // ── Answers ──────────────────────────────────────────────────────────────────────────────────────────────────

  const headers = (type) => ({
    "Content-Type": type.startsWith("text/") || type.endsWith("json") ? `${type}; charset=utf-8` : type,
    "Content-Security-Policy": POLICY, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store",
    "Cross-Origin-Resource-Policy": "same-origin",
  });
  const send = (response, status, type, body) => response.writeHead(status, headers(type)).end(body);
  const sendJson = (response, status, body) => send(response, status, "application/json", JSON.stringify(body));

  const ROUTES = [
    ["GET", /^\/api\/state$/, (_, response) => sendJson(response, 200, { lookedAt: new Date().toISOString(), ...state() })],
    ["GET", /^\/api\/stream$/, stream],
    ["GET", /^\/api\/talk\/([0-9a-f-]{36})$/, async (_, response, url, [id]) => sendJson(response, 200, await talkOf(id))],
    ["GET", /^\/api\/talk\/([0-9a-f-]{36})\/picture$/, async (_, response, url, [id]) => {
      const { type, bytes } = await picture(id, url.searchParams.get("path"));
      send(response, 200, type, bytes);
    }],
    ["POST", /^\/api\/change$/, async (request, response) => sendJson(response, 200, change(await bodyOf(request)))],
    ["POST", /^\/api\/open$/, async (request, response) => sendJson(response, 200, await openWork(await bodyOf(request)))],
    ["POST", /^\/api\/show$/, async (request, response) => sendJson(response, 200, await showFile(await bodyOf(request)))],
  ];

  function sendFile(response, [name, type]) {
    const text = readFileSync(join(HERE, name), "utf8");
    send(response, 200, type, name.endsWith(".html") ? text.replace("{{key}}", key) : text);
  }

  async function answer(request, response) {
    const url = new URL(request.url, "http://127.0.0.1");
    checkDoor(request, url);
    const file = Object.hasOwn(FILES, url.pathname) && FILES[url.pathname];
    const routes = ROUTES.filter(([, path]) => path.test(url.pathname));
    if (!file && !routes.length) unknown("nothing is here");
    const route = routes.find(([method]) => method === request.method);
    if (file ? request.method !== "GET" : !route) throw new Answer(405, "invalid", "not with this method");
    if (file) return sendFile(response, file);
    const [, path, act] = route;
    return act(request, response, url, url.pathname.match(path).slice(1));
  }

  const server = createServer((request, response) => {
    answer(request, response).catch((error) => {
      const known = error instanceof Answer || error instanceof RecordError;
      if (!known) console.error(error);
      if (response.headersSent) return response.end();
      const status = error.status ?? ERROR_STATUS[error.code] ?? 500;
      if (status === 413) response.setHeader("Connection", "close");
      return sendJson(response, status, { error: known ? error.code : "failed", detail: known ? error.message : "the server failed at this" });
    });
  });

  await new Promise((done, failed) => {
    server.once("error", failed);
    server.listen(port, "127.0.0.1", done);
  });

  quickLook();
  let watcher = null;
  try {
    watcher = watch(sessionsDir, onSessionFile);
    watcher.on("error", () => watcher.close()); // the full look goes on without it
  } catch (error) {
    console.error(`the sessions folder is not watched, only looked at: ${error.message}`);
  }
  fullLook();
  const timers = [setInterval(quickLook, QUICK_LOOK), setInterval(fullLook, FULL_LOOK), setInterval(() => tell({ always: true }), HEARTBEAT)];

  return {
    port: server.address().port,
    url: `http://127.0.0.1:${server.address().port}`,
    key,
    async close() {
      closing = true;
      timers.forEach(clearInterval);
      clearTimeout(settle);
      watcher?.close();
      for (const response of streams) response.end();
      const closed = new Promise((done) => { server.close(done); });
      server.closeAllConnections();
      await Promise.all([closed, looking]);
    },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { OPEN_JOBS_PORT, OPEN_JOBS_RECORD, OPEN_JOBS_SESSIONS, OPEN_JOBS_LIVE, OPEN_JOBS_STATE, OPEN_JOBS_TALKS } = process.env;
  const { url, close } = await startServer({
    port: Number(OPEN_JOBS_PORT || 8197), recordPath: OPEN_JOBS_RECORD, sessionsDir: OPEN_JOBS_SESSIONS, liveDir: OPEN_JOBS_LIVE,
    stateDir: OPEN_JOBS_STATE, talksDir: OPEN_JOBS_TALKS,
  });
  console.log(`open jobs: ${url}`);
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => close().then(() => process.exit(0)));
}
