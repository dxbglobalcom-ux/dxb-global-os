#!/usr/bin/env node
// The server of his screen "İşlerim", on 127.0.0.1 only: it shows the record of open jobs with what is live around it,
// takes his clicks, keeps each talk's file, and asks VS Code to open a job. A page of another origin gets nothing here.
import { execFile } from "node:child_process";
import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { Desktop } from "./desktop.mjs";
import { askEditor, firstPrompt } from "./editor.mjs";
import { Looking } from "./looking.mjs";
import { parseMarkdown, picturePaths } from "./markdown.mjs";
import { closeFolder, writePrivate } from "./private-file.mjs";
import { RecordError, changeRecord, withTexts } from "./record.mjs";
import { spokenSecrets } from "./spoken.mjs";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const REPOSITORY = resolve(HERE, "../../..");
const HEARTBEAT = 15_000; // milliseconds: the state again, so that the page can say when it was last looked
const START_TAKES = 20_000; // a new session needs this long until it is seen as open
const START_FORGOTTEN = 300_000; // one that has not come by then is not waited for
const LOCK_WAIT = 2; // seconds: nobody is answered while the server waits for another writer
const BODY_LIMIT = 64 * 1024;
const PICTURE_LIMIT = 32 * 1024 * 1024;

const SCRIPTS = ["page.js", "state.js", "table.js", "sheet.js", "pieces.js", "reading.js", "desktop.js", "dom.js", "strings.mjs"];
const FILES = {
  "/": ["page/index.html", "text/html"],
  "/page.css": ["page/page.css", "text/css"],
  "/desktop.css": ["page/desktop.css", "text/css"],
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
    keepFrom = "2026-11-30", model, takeWithin, answerWithin,
    desktopDir, runProgram, // his Desktop is looked at only where it is named: a trial never meets it by chance
  } = options;

  for (const folder of [stateDir, join(stateDir, "requests"), join(stateDir, "answers")]) closeFolder(folder);
  const key = keptKey(stateDir);
  const desktop = desktopDir ? new Desktop({ folder: desktopDir, run: runProgram }) : null;
  const streams = new Set();
  const dropped = new Map(); // job → { whole, place }: what he took off the list since the server began, should he want it back
  let lastSent = "";
  const looking = new Looking({ recordPath, sessionsDir, liveDir, procDir, stateDir, talksDir, repository, keepFrom }, () => {
    tieStarted();
    tell();
  });

  // ── What the page is told ────────────────────────────────────────────────────────────────────────────────────

  const state = () => ({
    ...looking.state(), dropped: [...dropped.values()].map(({ whole }) => ({ id: whole.id, title: whole.title })), desktop: desktop?.seen ?? null,
  });
  const withTime = (body) => JSON.stringify({ lookedAt: new Date().toISOString(), ...body });

  function tell({ always = false } = {}) {
    const now = state();
    const text = JSON.stringify(now);
    if (text === lastSent && !always) return;
    lastSent = text;
    const event = `data: ${withTime(now)}\n\n`;
    for (const stream of streams) stream.write(event);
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
  const jobOf = (id) => looking.record.jobs.find((j) => j.id === id) ?? unknown("no such job");

  // ── What a call does ─────────────────────────────────────────────────────────────────────────────────────────

  const write = (what, who = "ceo") => changeRecord(recordPath, what, { who, wait: LOCK_WAIT });

  async function change(body) {
    if (body.kind === "return") return { job: bringBack(body) };
    const texts = [];
    withTexts(body, (text) => texts.push(text));
    const hide = await looking.hidingIn(texts, texts.flatMap((text) => spokenSecrets(text)));
    const place = looking.record.jobs.findIndex((j) => j.id === body.job);
    const job = write(withTexts(body, hide));
    if (body.kind === "drop") dropped.set(job.id, { whole: job, place });
    looking.quickLook();
    return { job };
  }

  function bringBack(body) {
    if (!hasOnly(body, ["kind", "job"])) invalid("say which job comes back");
    const job = write({ kind: "return", ...dropped.get(body.job) ?? unknown("this job was not taken off the list here") });
    dropped.delete(body.job);
    looking.quickLook();
    return job;
  }

  const ask = (request) => askEditor(stateDir, request, { takeWithin, answerWithin });
  const front = async (id) => ({ ...await ask({ kind: "front", pid: looking.open.get(id).pid }), session: id });

  const lastTalked = (ids) => ids.map((id) => looking.summary(id)).sort((a, b) => String(b.last).localeCompare(String(a.last)))[0];
  // job → { session, at, tied }: the second click of a double click must not start a second session, and a talk is tied
  // to its job once its session was seen open, by the extension or here.
  const starting = new Map();

  async function start(job) {
    const begun = { session: randomUUID(), at: Date.now(), tied: false };
    starting.set(job.id, begun);
    let answer = null;
    try {
      const talkFile = lastTalked(job.talks.filter((id) => looking.summary(id).file))?.file;
      const seat = model ?? await leadModel(repository);
      answer = await ask({ kind: "start", session: begun.session, name: job.title, ...seat, prompt: firstPrompt({ job: job.id, talkFile }) });
    } finally {
      if (!answer?.ok) starting.delete(job.id);
    }
    if (answer.ok && answer.result !== "starting") tie(job.id, begun);
    return { ...answer, session: answer.ok ? begun.session : null };
  }

  function tie(id, begun) {
    begun.tied = true;
    try {
      write({ kind: "link", job: id, talk: begun.session }, begun.session);
      looking.quickLook();
    } catch (error) { // the session is open all the same: the page shows it among the talks tied to no job
      begun.tied = error.code !== "busy"; // the next look tries again
      console.error(`talk ${begun.session} was not tied to ${id}: ${error.message}`);
    }
  }

  function tieStarted() {
    for (const [id, begun] of starting) {
      if (!begun.tied && looking.open.has(begun.session)) tie(id, begun);
      if (Date.now() - begun.at > START_FORGOTTEN) starting.delete(id);
    }
  }

  async function openWork(body) {
    looking.quickLook();
    if (hasOnly(body, ["talk"])) return looking.open.has(body.talk) ? front(body.talk) : unknown("this talk is not open");
    if (!hasOnly(body, ["job"], ["fresh"]) || ![undefined, true, false].includes(body.fresh)) invalid("say a job, or a talk");
    if (!looking.record.ok) throw new RecordError("broken", looking.record.detail);
    const job = jobOf(body.job);
    if (job.state === "done") throw new Answer(409, "refused", "this job is finished; bring it back first");
    await looking.settled;
    const talks = job.talks.filter((id) => looking.open.has(id));
    if (talks.length && !body.fresh) return front(lastTalked(talks).id);
    const begun = starting.get(job.id);
    if (begun && !body.fresh && !looking.open.has(begun.session) && Date.now() - begun.at < START_TAKES) return { ok: false, reason: "starting", session: begun.session };
    return start(job);
  }

  async function desktopAct(body) {
    const no = { open: "not-opened", trash: "not-trashed", restore: "not-restored" };
    if (!hasOnly(body, ["act", "name"]) || !Object.hasOwn(no, body.act) || typeof body.name !== "string") invalid("say what to do, and with which thing");
    const done = await desktop?.[body.act](body.name) ?? unknown("this is not on the Desktop");
    tell();
    return done ? { ok: true } : { ok: false, reason: no[body.act] };
  }

  function showFile(body) {
    if (hasOnly(body, ["talk"])) return ask({ kind: "show", path: looking.summary(body.talk).file ?? unknown("this talk has no file") });
    if (!hasOnly(body, ["job", "source"])) invalid("say a talk, or a job and the number of its source");
    const path = jobOf(body.job).sources[body.source] ?? unknown("no such source");
    if (!existsSync(join(repository, path))) unknown("this file is no longer there");
    return ask({ kind: "show", path: join(repository, path) });
  }

  async function talkOf(id) {
    await looking.settled;
    const talk = looking.talk(id);
    const { title, began, last, live, file } = looking.summary(id);
    if (talk) return { id, title, began, last, file, live, lastAnswer: talk.lastAnswer, entries: talk.entries };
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
    ["POST", /^\/api\/change$/, async (request, response) => sendJson(response, 200, await change(await bodyOf(request)))],
    ["POST", /^\/api\/open$/, async (request, response) => sendJson(response, 200, await openWork(await bodyOf(request)))],
    ["POST", /^\/api\/show$/, async (request, response) => sendJson(response, 200, await showFile(await bodyOf(request)))],
    ["POST", /^\/api\/desktop$/, async (request, response) => sendJson(response, 200, await desktopAct(await bodyOf(request)))],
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
      return sendJson(response, status, known ? { error: error.code, detail: error.message, reason: error.reason }
        : { error: "failed", detail: "the server failed at this" });
    });
  });

  await new Promise((done, failed) => {
    server.once("error", failed);
    server.listen(port, "127.0.0.1", done);
  });

  looking.begin();
  desktop?.begin(() => tell());
  const heart = setInterval(() => tell({ always: true }), HEARTBEAT);

  return {
    port: server.address().port,
    url: `http://127.0.0.1:${server.address().port}`,
    key,
    async close() {
      clearInterval(heart);
      desktop?.end();
      const looked = looking.end();
      for (const response of streams) response.end();
      const closed = new Promise((done) => { server.close(done); });
      server.closeAllConnections();
      await Promise.all([closed, looked]);
    },
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { OPEN_JOBS_PORT, OPEN_JOBS_RECORD, OPEN_JOBS_SESSIONS, OPEN_JOBS_LIVE, OPEN_JOBS_STATE, OPEN_JOBS_TALKS, OPEN_JOBS_DESKTOP } = process.env;
  const { url, close } = await startServer({
    port: Number(OPEN_JOBS_PORT || 8197), recordPath: OPEN_JOBS_RECORD, sessionsDir: OPEN_JOBS_SESSIONS, liveDir: OPEN_JOBS_LIVE,
    stateDir: OPEN_JOBS_STATE, talksDir: OPEN_JOBS_TALKS, desktopDir: OPEN_JOBS_DESKTOP || join(homedir(), "Desktop"),
  });
  console.log(`open jobs: ${url}`);
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => close().then(() => process.exit(0)));
}
