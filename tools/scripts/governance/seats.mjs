#!/usr/bin/env node
// The roster of dxb-team3 (.claude/skills/dxb-team3/seats.json) put to work: the one place that says which model
// and level sits in which seat. Every seat is opened through what this script sets or prints, so a changed line
// reaches the seat it names.
//   seats.mjs show                                   the roster as the table he is shown
//   seats.mjs check                                  exit 1 when a hand's file or an auditor's profile differs from it
//   seats.mjs apply                                  set them, all or none
//   seats.mjs value <seat>                           "<model id> <level>", for a seat opened by hand
//   seats.mjs open <seat> <job> <brief> [--critical] run an audit seat; its report is <job>/audits/<seat>.md
import { spawnSync } from "node:child_process";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";

const env = process.env;
const HERE = dirname(fileURLToPath(import.meta.url));
const ROSTER = env.DXB_SEATS_FILE ?? join(HERE, "../../../.claude/skills/dxb-team3/seats.json");
const AGENTS = env.DXB_SEATS_AGENTS ?? join(homedir(), ".claude/agents");
const PROFILE = env.DXB_SEATS_PROFILE ?? join(HERE, "codex-refuter.config.toml");
const INSTALLED = join(env.CODEX_HOME ?? join(homedir(), ".codex"), "refuter.config.toml"); // refuter.sh runs under this copy
const LAUNCH = env.DXB_SEATS_LAUNCHERS ?? HERE;
const LEVELS = ["low", "medium", "high", "xhigh", "max"];
const AUDIT_LEVELS = ["high", "xhigh", "max"]; // what both launchers take
const SEATS = ["lead", "contract-reader", "test-author", "maker", "step-up-maker", "easy-maker", "reader", "gatherer",
  "auditor", "second-auditor", "third-auditor", "stand-in-auditor",
  "research-hunter", "research-splitter", "research-writer", "research-checker"]; // the seats the doors' pages and scripts name

class Refused extends Error {}
const refuse = (why) => { throw new Refused(why); };

function read() {
  const { models, seats } = JSON.parse(readFileSync(ROSTER, "utf8"));
  for (const [key, m] of Object.entries(models)) {
    if (!/^[a-z][a-z0-9.-]+$/.test(m.id ?? "") || !m.name) refuse(`model ${key} needs an id and a name`);
    if (!["Anthropic", "OpenAI"].includes(m.maker)) refuse(`model ${key}: no launcher for "${m.maker}"`);
  }
  const by = {}, agents = new Set();
  for (const s of seats) {
    if (by[s.seat]) refuse(`${s.seat} stands twice`);
    by[s.seat] = s;
    if (!models[s.model]) refuse(`${s.seat}: no model "${s.model}" in the roster`);
    for (const level of [s.effort, s.critical_effort ?? s.effort])
      if (!(s.audit ? AUDIT_LEVELS : LEVELS).includes(level)) refuse(`${s.seat}: "${level}" is not a level it can run at`);
    if (s.research && models[s.model].maker !== "Anthropic") refuse(`${s.seat}: the research team runs Anthropic models only`);
    if (!s.agent) continue;
    if (agents.has(s.agent)) refuse(`${s.seat}: ${s.agent} already holds another seat`);
    agents.add(s.agent);
    if (models[s.model].maker !== "Anthropic")
      refuse(`${s.seat}: ${s.agent} runs Anthropic models only — take its "agent" out and open it with seats.mjs value`);
  }
  for (const need of SEATS) if (!by[need]) refuse(`the roster has no ${need}`);
  const apart = (a, b) => {
    if (models[by[a].model].maker === models[by[b].model].maker) refuse(`${a} and ${b} come from the same company`);
  };
  apart("maker", "auditor"); apart("maker", "test-author"); apart("lead", "contract-reader"); apart("auditor", "third-auditor");
  if (by["research-writer"].model === by["research-checker"].model) refuse("research-writer and research-checker are the same model");
  return { models, seats, by };
}

/** Sets a `key: value` line of the front matter alone; the body is prose. */
function frontMatter(text, file, values) {
  const end = text.indexOf("\n---", 3);
  if (!text.startsWith("---\n") || end < 0) refuse(`${file} has no front matter`);
  let head = text.slice(0, end);
  for (const [key, value] of Object.entries(values)) {
    const line = new RegExp(`^${key}:.*$`, "m");
    if (!line.test(head)) refuse(`${file} has no ${key} line`);
    head = head.replace(line, `${key}: ${value}`);
  }
  return head + text.slice(end);
}

const textOf = (file) => (existsSync(file) ? readFileSync(file, "utf8") : null);

/** Every file the roster decides, as it is and as it should be. */
function wanted({ models, seats, by }) {
  const files = seats.filter((s) => s.agent).map((s) => {
    const file = join(AGENTS, `${s.agent}.md`), now = textOf(file) ?? refuse(`${s.seat}: ${file} is missing`);
    return { file, now, next: frontMatter(now, file, { model: models[s.model].id, effort: s.effort }) };
  });
  const now = readFileSync(PROFILE, "utf8");
  if ((now.match(/^model = /gm) ?? []).length !== 1) refuse(`${PROFILE} does not name exactly one model`);
  const next = now.replace(/^model = .*$/m, `model = "${models[by.auditor.model].id}"`);
  return [...files, { file: PROFILE, now, next }, { file: INSTALLED, now: textOf(INSTALLED), next, mode: 0o600 }];
}

function apply() {
  const stale = wanted(read()).filter((f) => f.now !== f.next), done = [];
  try {
    for (const f of stale) writeFileSync(`${f.file}.new`, f.next, { mode: f.mode ?? 0o644 });
    for (const f of stale) { renameSync(`${f.file}.new`, f.file); done.push(f); }
  } catch (error) {
    for (const f of done) if (f.now === null) rmSync(f.file); else writeFileSync(f.file, f.now);
    for (const f of stale) rmSync(`${f.file}.new`, { force: true });
    refuse(`nothing was changed: ${error.message}`);
  }
  for (const f of done) console.log(`set ${f.file}`);
  console.log("SEATS_OK — hands opened in a new session use it");
}

function open([name, job, brief, flag, ...rest]) {
  const { models, by } = read(), s = by[name];
  if (!s?.audit) refuse(`${name} is not opened here; the audit seats are ${Object.values(by).filter((x) => x.audit).map((x) => x.seat).join(", ")}`);
  if (!job || !isAbsolute(job) || !brief || !existsSync(brief) || rest.length || (flag && flag !== "--critical"))
    refuse("usage: seats.mjs open <seat> <job folder, absolute> <brief file> [--critical]");
  const audits = join(job, "audits"), report = join(audits, `${name}.md`);
  if (existsSync(report)) refuse(`already audited: ${report} exists — one pass only`);
  mkdirSync(audits, { recursive: true });
  const effort = flag ? (s.critical_effort ?? s.effort) : s.effort;
  console.error(`SEAT ${name} model=${models[s.model].id} effort=${effort}`);
  if (models[s.model].maker === "Anthropic") // its box holds HEAD and the job's blind view alone
    return spawnSync("bash", [join(LAUNCH, "fable-audit.sh"), job, brief, effort, s.model, `audits/${name}`], { stdio: "inherit" }).status ?? 1;
  // blind: not the other auditors' reports, nor the sessions' transcripts, memory and scratchpads
  const deny = [audits, join(homedir(), ".claude/projects"), `/tmp/claude-${process.getuid()}`].filter(existsSync);
  const out = openSync(report, "wx"), err = openSync(join(audits, `${name}.err`), "w");
  const r = spawnSync("bash", [join(LAUNCH, "refuter.sh"), "--model", s.model, "--effort", effort,
    ...deny.flatMap((d) => ["--deny-read", d]), readFileSync(brief, "utf8")], { stdio: ["ignore", out, err] });
  closeSync(out); closeSync(err);
  if (r.status !== 0) { renameSync(report, `${report}.failed`); console.error(`SEATS_FAIL: ${name} ended with ${r.status} — see ${name}.err`); }
  return r.status ?? 1;
}

const [command, ...args] = process.argv.slice(2);
try {
  if (command === "show") {
    const { models, seats } = read();
    console.log("| Koltuk | Kim | Seviye | Not |\n|---|---|---|---|");
    for (const s of seats)
      console.log(`| ${s.tr} | ${models[s.model].name} | ${s.effort}${s.critical_effort ? `, kritikte ${s.critical_effort}` : ""} | ${s.note ?? ""} |`);
  } else if (command === "check") {
    const stale = wanted(read()).filter((f) => f.now !== f.next);
    for (const f of stale) console.error(`SEATS_STALE: ${f.file}`);
    if (stale.length) process.exitCode = 1; else console.log("SEATS_OK");
  } else if (command === "apply") apply();
  else if (command === "value") {
    const { models, by } = read(), s = by[args[0]] ?? refuse(`no seat "${args[0]}"`);
    console.log(`${models[s.model].id} ${s.effort}`);
  } else if (command === "open") process.exitCode = open(args);
  else refuse("usage: seats.mjs show | check | apply | value <seat> | open <seat> <job> <brief> [--critical]");
} catch (error) {
  if (!(error instanceof Refused)) throw error;
  console.error(`SEATS_FAIL: ${error.message}`);
  process.exitCode = 1;
}
