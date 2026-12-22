#!/usr/bin/env node
// The sessions' command for the CEO's record of open jobs, work/open-jobs.json.
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { AREAS, RecordError, STATES, TURNS, changeRecord, readRecord } from "./record.mjs";

const HELP = `The CEO's record of open jobs: work begun and left half-way, shown on his screen "İşlerim".

  node tools/scripts/open-jobs/jobs.mjs <word> …

  list [--all] [--json]         the jobs that are not finished, or all of them
  show <id> [--json]            everything of one job, its log and his notes too
  add "<title>" [flags]         a new job; prints its id
  set <id> [flags]              changes a job's texts; also --title and --state
  link <id> [<session id>]      ties a talk to the job; without an id, this session
  ready <id>                    the work is made and waits for his eye

Flags of add and set:
  --what --left --next          what it is · where it stopped · the next step (Turkish, whole plain sentences: he reads them)
  --area                        ${AREAS.join(" | ")}
  --turn                        ${TURNS.join(" | ")}
  --started --last-talked       YYYY-MM-DD, or a full time
  --source <path>               a file of the repository; may be repeated; in set the given ones replace the list
  --id                          only add; made from the title when missing
  --state                       only set: ${STATES.filter((s) => s !== "done").join(" | ")}

Only his own click on the screen finishes a job or brings one back. He picks the jobs of a day himself.
Exit codes: 0 done · 1 refused, with the reason · 2 wrong usage.`;

class Usage extends Error {}

const text = { type: "string" };
const FIELD_FLAGS = {
  area: text, what: text, left: text, next: text, turn: text, started: text, "last-talked": text, source: { type: "string", multiple: true },
};
const json = { type: "boolean" };

const RECORD = process.env.OPEN_JOBS_RECORD || fileURLToPath(new URL("../../../work/open-jobs.json", import.meta.url));
const SESSION = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.exec(process.env.CLAUDE_CODE_SESSION_ID ?? "")?.[0];

const change = (what) => changeRecord(RECORD, what, { who: SESSION ?? "session" });
const fieldsOf = ({ "last-talked": last_talked, source: sources, ...rest }) => Object.fromEntries(
  Object.entries({ ...rest, last_talked, sources }).filter(([, value]) => value !== undefined),
);

function show(job) {
  const line = (name, value) => (value ? `${`${name}:`.padEnd(13)}${value}` : null);
  return [
    `${job.id} — ${job.title}`,
    line("area", job.area), line("state", job.state), line("turn", job.turn), line("started", job.started), line("last talked", job.last_talked),
    line("picked for", job.today && `${job.today.date}, number ${job.today.order}`),
    line("what", job.what), line("left", job.left), line("next", job.next),
    ...job.sources.map((s) => line("source", s)),
    ...job.talks.map((t) => line("talk", t)),
    "log:",
    ...job.log.map(({ at, who, change: word, ...more }) => `  ${at}  ${who}  ${word}${Object.keys(more).length ? `  ${JSON.stringify(more)}` : ""}`),
  ].filter(Boolean).join("\n");
}

function jobOf(id) {
  const job = readRecord(RECORD).jobs.find((j) => j.id === id);
  if (!job) throw new RecordError("unknown", `no job "${id}"`);
  return job;
}

// word → how many words follow it (least, most), its flags, and what it prints
const WORDS = {
  list: [0, 0, { all: json, json }, (_, flags) => {
    const jobs = readRecord(RECORD).jobs.filter((j) => flags.all || j.state !== "done");
    if (flags.json) return JSON.stringify(jobs, null, 2);
    return jobs.map((j) => [j.id, j.area, j.state, j.turn, j.title].join("  ")).join("\n") || "No open jobs.";
  }],
  show: [1, 1, { json }, ([id], flags) => (flags.json ? JSON.stringify(jobOf(id), null, 2) : show(jobOf(id)))],
  add: [1, 1, { ...FIELD_FLAGS, id: text }, ([title], flags) => change({ kind: "add", title, ...fieldsOf(flags) }).id],
  set: [1, 1, { ...FIELD_FLAGS, title: text, state: text }, ([job], flags) => {
    if (!Object.keys(flags).length) throw new Usage("set needs at least one flag");
    change({ kind: "set", job, fields: fieldsOf(flags) });
    return `${job}: set`;
  }],
  link: [1, 2, {}, ([job, talk = SESSION]) => {
    if (!talk) throw new Usage("link needs a session id: CLAUDE_CODE_SESSION_ID is not set here");
    change({ kind: "link", job, talk });
    return `${job}: tied to ${talk}`;
  }],
  ready: [1, 1, {}, ([job]) => {
    change({ kind: "ready", job });
    return `${job}: waits for his eye`;
  }],
  done: [1, 1, {}, ([job]) => change({ kind: "finish", job })],
};

function run([word, ...rest]) {
  if (word === undefined || word === "help" || word === "--help" || rest.includes("--help")) return HELP;
  if (!Object.hasOwn(WORDS, word)) throw new Usage(`unknown word "${word}"`);
  const [least, most, options, act] = WORDS[word];
  let given;
  try {
    given = parseArgs({ args: rest, options, allowPositionals: true });
  } catch (error) {
    throw new Usage(error.message.split("\n")[0]);
  }
  const count = given.positionals.length;
  if (count < least || count > most) throw new Usage(`"${word}" takes ${least === most ? least : `${least} or ${most}`} word(s), not ${count}`);
  return act(given.positionals, given.values);
}

try {
  process.stdout.write(`${run(process.argv.slice(2))}\n`);
} catch (error) {
  process.stderr.write(`${error.message.replace(/\s+/g, " ")}${error instanceof Usage ? "; see: jobs.mjs help" : ""}\n`);
  process.exitCode = error instanceof Usage ? 2 : 1;
}
