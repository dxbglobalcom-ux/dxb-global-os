// The record of open jobs, work/open-jobs.json: the one code that reads and writes it, for the command and for the screen.
// A change is checked, made under a lock shared by all processes, written whole beside the file and renamed into place.
import { spawnSync } from "node:child_process";
import { closeSync, fsyncSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { hideSpoken } from "./secrets.mjs";

export const AREAS = ["temel", "linkler", "gelir", "studyo", "duzen", "bilgisayar", "diger"];
export const TURNS = ["his", "ours", "later"];
export const STATES = ["open", "waits_for_his_eye", "done"];

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const TITLE_LIMIT = 300;
const TEXT_LIMIT = 4000;
const NOTE_LIMIT = 1000;
const BRIEF_LIMIT = 90;
const LINE_TITLE_LIMIT = 90;
const LOCK_WAIT = 20; // seconds
const HIS_LIST = "only he takes a job off the list, on the screen";
const HIS_CLICK = "only his click on the screen finishes a job; say \"ready\" when it waits for his eye";

export class RecordError extends Error {
  /** `reason`: for a wrong value he himself can meet on the screen, a word the page has a sentence for. */
  constructor(code, message, reason) {
    super(message);
    this.name = "RecordError";
    this.code = code;
    this.reason = reason;
  }
}
const invalid = (message, reason) => { throw new RecordError("invalid", message, reason); };
const refused = (message) => { throw new RecordError("refused", message); };

// ── What a job is ────────────────────────────────────────────────────────────────────────────────────────────────

/** The local calendar day of a moment, YYYY-MM-DD. */
export function dayOf(date) {
  const two = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

const isDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)
  && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const isTime = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}T[\d:.]+(Z|[+-]\d{2}:\d{2})$/.test(v) && !Number.isNaN(Date.parse(v));
const isText = (limit, least = 0) => (v) => typeof v === "string" && v.length >= least && v.length <= limit;
const isListOf = (test) => (v) => Array.isArray(v) && v.every(test) && new Set(v).size === v.length;
const isPath = (v) => typeof v === "string" && v !== "" && !v.startsWith("/") && !v.split("/").includes("..");
const isWriter = (v) => v === "ceo" || v === "session" || (typeof v === "string" && UUID.test(v));
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// The keys of a job in the order they stand in the file, each with its test and the words for a wrong value.
const FIELDS = {
  id: [(v) => typeof v === "string" && v.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), "small letters, digits and single dashes, at most 80"],
  area: [(v) => AREAS.includes(v), `one of ${AREAS.join(", ")}`],
  title: [isText(TITLE_LIMIT, 1), `1 to ${TITLE_LIMIT} characters`],
  what: [isText(TEXT_LIMIT), `text of at most ${TEXT_LIMIT} characters`],
  left: [isText(TEXT_LIMIT), `text of at most ${TEXT_LIMIT} characters`],
  next: [isText(TEXT_LIMIT), `text of at most ${TEXT_LIMIT} characters`],
  brief: [isText(BRIEF_LIMIT), `text of at most ${BRIEF_LIMIT} characters`], // "next" in a few words, for the card
  turn: [(v) => TURNS.includes(v), `one of ${TURNS.join(", ")}`],
  state: [(v) => STATES.includes(v), `one of ${STATES.join(", ")}`],
  started: [(v) => isDay(v) || isTime(v), "a day (YYYY-MM-DD) or a time"],
  last_talked: [(v) => isDay(v) || isTime(v), "a day (YYYY-MM-DD) or a time"],
  talks: [isListOf((v) => typeof v === "string" && UUID.test(v)), "a list of session ids, none twice"],
  sources: [isListOf(isPath), "a list of paths inside the repository, none twice"],
  today: [(v) => v === null || (isObject(v) && Object.keys(v).length === 2 && isDay(v.date) && Number.isInteger(v.order) && v.order > 0),
    "null, or a day and an order number"],
  log: [(v) => Array.isArray(v) && v.every((e) => isObject(e) && isTime(e.at) && isWriter(e.who) && typeof e.change === "string"),
    "a list of entries with at, who and change"],
};
const TEXTS = ["title", "what", "left", "next", "brief"];
const SETTABLE = ["area", "title", "what", "left", "next", "brief", "turn", "started", "last_talked", "sources", "state"];

function check(key, value) {
  const [test, words] = FIELDS[key];
  if (!test(value)) invalid(`${key} must be ${words}`, TEXTS.includes(key) && value ? "too-long" : undefined);
  return value;
}

const tidy = (key, value) => {
  if (!TEXTS.includes(key) || typeof value !== "string") return value;
  return key === "title" ? value.trim().replace(/\s+/g, " ") : value.trim();
};

// ── The file ─────────────────────────────────────────────────────────────────────────────────────────────────────

/** The record as it stands. No file is an empty record; a file that is not a record throws "broken". */
export function readRecord(path) {
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return { version: 1, jobs: [] };
    throw broken(error.message);
  }
  let record;
  try {
    record = JSON.parse(text);
  } catch (error) {
    throw broken(`not JSON: ${error.message}`);
  }
  const extra = isObject(record) ? Object.keys(record).filter((k) => k !== "version" && k !== "jobs") : [];
  if (!isObject(record) || record.version !== 1 || !Array.isArray(record.jobs) || extra.length) {
    throw broken("it must hold version 1 and a list of jobs, nothing else");
  }
  const ids = new Set();
  record.jobs.forEach((job, index) => {
    const name = typeof job?.id === "string" ? `job "${job.id}"` : `job number ${index + 1}`;
    if (!isObject(job)) throw broken(`${name} is not an object`);
    for (const key of Object.keys(job)) if (!FIELDS[key]) throw broken(`${name} has an unknown key "${key}"`);
    for (const [key, [test, words]] of Object.entries(FIELDS)) {
      if (!(key in job)) throw broken(`${name} has no "${key}"`);
      if (!test(job[key])) throw broken(`${name}: "${key}" must be ${words}`);
    }
    if (ids.has(job.id)) throw broken(`${name} stands twice`);
    ids.add(job.id);
  });
  return record;
}
const broken = (why) => new RecordError("broken", `the record cannot be read: ${why}`);

function recordText({ jobs }) {
  const line = (value) => JSON.stringify(value);
  const log = (entries) => (entries.length ? `[\n${entries.map((e) => `        ${line(e)}`).join(",\n")}\n      ]` : "[]");
  const job = (j) => `    {\n${Object.keys(FIELDS)
    .map((key) => `      ${line(key)}: ${key === "log" ? log(j.log) : line(j[key])}`).join(",\n")}\n    }`;
  return `{\n  "version": 1,\n  "jobs": ${jobs.length ? `[\n${jobs.map(job).join(",\n")}\n  ]` : "[]"}\n}\n`;
}

// Runs under the lock, so a temporary file found here belongs to a writer that was killed.
function writeWhole(path, text) {
  const [folder, start] = [dirname(path), `.${basename(path)}.`];
  for (const name of readdirSync(folder)) {
    if (name.startsWith(start) && /^\d+\.tmp$/.test(name.slice(start.length))) rmSync(join(folder, name), { force: true });
  }
  const beside = join(folder, `${start}${process.pid}.tmp`);
  try {
    const file = openSync(beside, "w", 0o664);
    try {
      writeFileSync(file, text);
      fsyncSync(file);
    } finally {
      closeSync(file);
    }
    renameSync(beside, path);
  } catch (error) {
    rmSync(beside, { force: true });
    throw error;
  }
}

// The lock is the kernel's own on the record's folder. The small `flock` program takes it on the file descriptor we
// share with it, so it stays ours when the program ends, and is gone by itself when this process closes it or dies.
function underLock(path, wait, work) {
  const folder = openSync(dirname(path), "r");
  try {
    const got = spawnSync("flock", ["--exclusive", "--timeout", String(wait), "3"], { stdio: ["ignore", "ignore", "ignore", folder] });
    if (got.status !== 0) throw new RecordError("busy", "another writer holds the record; try again");
    return work();
  } finally {
    closeSync(folder);
  }
}

// ── The changes ──────────────────────────────────────────────────────────────────────────────────────────────────

const PLAIN = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u", Ç: "c", Ğ: "g", Ö: "o", Ş: "s", Ü: "u" };

/** The words of a text that fit the limit; a single longer word is cut. */
export function wordsWithin(text, limit) {
  if (text.length <= limit) return text;
  const space = text.lastIndexOf(" ", limit);
  return text.slice(0, space > 0 ? space : limit).trimEnd();
}

function newId(title, taken) {
  const words = title.replace(/[çğıİöşüÇĞÖŞÜ]/g, (c) => PLAIN[c]).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const base = wordsWithin(words, 60).replaceAll(" ", "-") || "is";
  let id = base;
  for (let n = 2; taken.has(id); n += 1) id = `${base}-${n}`;
  return id;
}

/** The jobs picked for a day, in his order. */
const picksOf = (jobs, date) => jobs.filter((j) => j.today?.date === date).sort((a, b) => a.today.order - b.today.order);
const renumber = (picks, date) => picks.forEach((j, i) => { j.today = { date, order: i + 1 }; });

function unpick(jobs, job) {
  if (!job.today) return;
  const { date } = job.today;
  job.today = null;
  renumber(picksOf(jobs, date), date);
}

function pick(jobs, job, date, order) {
  if (!isDay(date)) invalid("date must be a day, YYYY-MM-DD");
  if (order !== undefined && !(Number.isInteger(order) && order > 0)) invalid("order must be a whole number from 1");
  unpick(jobs, job);
  const picks = picksOf(jobs, date);
  picks.splice(order === undefined ? picks.length : order - 1, 0, job);
  renumber(picks, date);
}

function addJob({ jobs, now }, { today, ...given }) {
  const title = tidy("title", given.title);
  check("title", title);
  const taken = new Set(jobs.map((j) => j.id));
  if (given.id !== undefined && taken.has(given.id)) invalid(`the id "${given.id}" is taken`, "taken");
  const values = {
    id: newId(title, taken), area: "diger", what: "", left: "", next: "", brief: "", turn: "later", state: "open",
    started: dayOf(now), last_talked: now.toISOString(), talks: [], sources: [], today: null, log: [], ...given, title,
  };
  const job = Object.fromEntries(Object.keys(FIELDS).map((key) => [key, check(key, tidy(key, values[key]))]));
  jobs.push(job);
  if (today !== undefined) pick(jobs, job, today);
  return { job, entry: { change: "added" } };
}

// His dictated line: a short one is the title; of a long one the first sentence is, and the whole line stands beneath.
function addLine(context, { text, ...rest }) {
  if (typeof text !== "string" || !text.trim()) invalid("text must be a line of words", "empty");
  const line = text.trim().replace(/\s+/g, " ");
  if (line.length <= LINE_TITLE_LIMIT) return addJob(context, { ...rest, title: line });
  const sentence = line.match(/^.*?[.!?](?=\s)/)?.[0];
  const title = sentence && sentence.length <= LINE_TITLE_LIMIT ? sentence : wordsWithin(line, LINE_TITLE_LIMIT);
  return addJob(context, { ...rest, title, what: text });
}

function setFields({ job }, { fields }) {
  if (!isObject(fields)) invalid("fields must be an object");
  for (const key of Object.keys(fields)) if (!SETTABLE.includes(key)) invalid(`"${key}" cannot be set`);
  if (fields.state === "done") refused(HIS_CLICK);
  if (job.state === "done") refused(`"${job.id}" is finished; only his click brings it back`);
  const changed = [];
  for (const [key, given] of Object.entries(fields)) {
    const value = check(key, tidy(key, given));
    if (JSON.stringify(value) === JSON.stringify(job[key])) continue;
    job[key] = value;
    changed.push(key);
  }
  return changed.length ? { job, entry: { change: "changed", fields: changed } } : { job };
}

function linkTalk({ job }, { talk }) {
  if (typeof talk !== "string" || !UUID.test(talk)) invalid("talk must be a session id");
  if (job.talks.includes(talk)) return { job };
  job.talks.push(talk);
  return { job, entry: { change: "linked", talk } };
}

const BOTH = ["ceo", "session"];
// kind → who may do it, its keys (a "?" marks one that may be missing), and what it does.
const CHANGES = {
  add: [BOTH, ["title", "id?", "area?", "what?", "left?", "next?", "brief?", "turn?", "started?", "last_talked?", "sources?", "today?"], (context, change) => {
    if (change.today !== undefined && context.role !== "ceo") refused("only he picks a job for a day");
    return addJob(context, change);
  }],
  line: [["ceo"], ["text", "today?", "area?"], addLine],
  set: [["session"], ["job", "fields"], setFields],
  ready: [["session"], ["job"], ({ job }) => {
    if (job.state === "done") refused(`"${job.id}" is finished; only his click brings it back`);
    if (job.state === "waits_for_his_eye" && job.turn === "his") return { job };
    Object.assign(job, { state: "waits_for_his_eye", turn: "his" });
    return { job, entry: { change: "ready" } };
  }],
  link: [BOTH, ["job", "talk"], linkTalk],
  unlink: [["ceo"], ["job", "talk"], ({ job }, { talk }) => {
    if (!job.talks.includes(talk)) invalid("this talk is not tied to this job", "not-tied");
    job.talks = job.talks.filter((t) => t !== talk);
    return { job, entry: { change: "unlinked", talk } };
  }],
  finish: [["ceo"], ["job"], ({ job }) => {
    if (job.state === "done") invalid(`"${job.id}" is finished already`, "finished-already");
    const from = job.state;
    job.state = "done";
    return { job, entry: { change: "finished", from } };
  }],
  reopen: [["ceo"], ["job"], ({ job }) => {
    if (job.state !== "done") invalid(`"${job.id}" is not finished`, "not-finished");
    const { from } = job.log.findLast((e) => e.change === "finished") ?? {};
    job.state = from === "waits_for_his_eye" ? from : "open";
    return { job, entry: { change: "reopened" } };
  }],
  pick: [["ceo"], ["job", "date", "order?"], ({ jobs, job }, { date, order }) => {
    pick(jobs, job, date, order);
    return { job, entry: { change: "picked", date } };
  }],
  unpick: [["ceo"], ["job"], ({ jobs, job }) => {
    if (!job.today) return { job };
    unpick(jobs, job);
    return { job, entry: { change: "unpicked" } };
  }],
  note: [["ceo"], ["job", "text"], ({ job }, { text }) => {
    const words = typeof text === "string" ? text.trim() : "";
    if (!isText(NOTE_LIMIT, 1)(words)) invalid(`text must be 1 to ${NOTE_LIMIT} characters`, words ? "too-long" : "empty");
    return { job, entry: { change: "note", text: words } };
  }],
  // What he drops is written down nowhere, and what he brings back stands as it stood: neither leaves a line in the log.
  drop: [["ceo"], ["job"], ({ jobs, job }) => {
    const whole = structuredClone(job);
    unpick(jobs, job);
    jobs.splice(jobs.indexOf(job), 1);
    return { job: whole, unlogged: true };
  }],
  return: [["ceo"], ["whole", "place"], ({ jobs }, { whole, place }) => {
    if (!isObject(whole) || !Number.isInteger(place) || Object.keys(whole).some((key) => !FIELDS[key])) invalid("whole must be a job, and place its number");
    if (jobs.some((j) => j.id === whole.id)) invalid(`the id "${whole.id}" is taken`, "taken");
    const job = Object.fromEntries(Object.keys(FIELDS).map((key) => [key, check(key, structuredClone(whole[key]))]));
    const { today } = job;
    job.today = null;
    jobs.splice(place, 0, job);
    if (today) pick(jobs, job, today.date, today.order);
    return { job, unlogged: true };
  }],
};

/** The change with every free text in it turned by `turn`; what else is in it stays. */
export function withTexts(change, turn) {
  const turned = (values, keys) => Object.fromEntries(Object.entries(values)
    .map(([key, value]) => [key, keys.includes(key) && typeof value === "string" ? turn(value) : value]));
  const texts = turned(change, [...TEXTS, "text"]);
  return isObject(change.fields) ? { ...texts, fields: turned(change.fields, TEXTS) } : texts;
}

/**
 * Makes one change and returns the job as it now stands. `who` is "ceo", "session" or a session id; `wait`: seconds for
 * another writer. The record is published, so no text goes in with a key or a password that shows in it.
 */
export function changeRecord(path, change, { who, now = new Date(), wait = LOCK_WAIT }) {
  const role = who === "ceo" ? "ceo" : "session";
  if (!isWriter(who)) invalid("who must be \"ceo\", \"session\" or a session id");
  if (!isObject(change) || !Object.hasOwn(CHANGES, change.kind)) invalid(`unknown kind of change "${change?.kind}"`);
  const { kind, ...given } = change;
  const [allowed, keys, apply] = CHANGES[kind];
  if (!allowed.includes(role)) refused({ finish: HIS_CLICK, drop: HIS_LIST }[kind] ?? `"${kind}" is not for ${role === "ceo" ? "the screen" : "a session"}`);
  for (const key of keys) if (!key.endsWith("?") && given[key] === undefined) invalid(`"${kind}" needs "${key}"`);
  for (const key of Object.keys(given)) if (!keys.includes(key) && !keys.includes(`${key}?`)) invalid(`"${kind}" knows no "${key}"`);
  const wanted = Object.fromEntries(Object.entries(given).filter(([, value]) => value !== undefined));

  return underLock(path, wait, () => {
    const record = readRecord(path);
    const ids = new Set(record.jobs.map((j) => j.id));
    const cleaned = withTexts(wanted, (text) => hideSpoken(text, (word) => ids.has(word)));
    const job = keys.includes("job") ? record.jobs.find((j) => j.id === given.job) : undefined;
    if (keys.includes("job") && !job) throw new RecordError("unknown", `no job "${given.job}"`);
    const result = apply({ jobs: record.jobs, job, role, now }, cleaned);
    if (result.entry) result.job.log.push({ at: now.toISOString(), who, ...result.entry });
    if (result.entry || result.unlogged) writeWhole(path, recordText(record));
    return result.job;
  });
}
