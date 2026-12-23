#!/usr/bin/env node
// The roster of dxb-team3 (.claude/skills/dxb-team3/seats.json) put to work: the one place that says which model
// and level sits in which seat. Every seat is opened through what this script sets or prints, so a changed line
// reaches the seat it names.
//   seats.mjs show [options]                         the roster as the table he is shown
//   seats.mjs check                                  exit 1 when a hand's file or an auditor's profile differs from it
//   seats.mjs apply                                  set them, all or none
//   seats.mjs value <seat> [options]                 "<model id> <level>", for a seat opened by hand
//   seats.mjs open <seat> <job> <brief> [options]    run an audit seat; its report is <job>/audits/<seat>.md
// The options hold for that one call and write nothing; without them the roster stands as written. `open` needs --lead
// (an unregistered job) or --job (a registered one):
//   --lead astra|fable   the job's lead; the other one reads the contract
//   --job <id>           the lead is the registered job's live owner, which must be this very session; Astra leading on
//                        a limit lane, in cover for another's spent quota, leads at xhigh; `open` then
//                        takes only that job's own folder (~/.local/share/dxb/<id> or one under it) and a brief inside it
//   --critical           a critical piece: the maker at xhigh
//   --very-hard          with --critical: the three auditors at xhigh
//   --astra-low          Astra's quota is low: Fable writes the tests
import { spawnSync } from "node:child_process";
import { closeSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readFileSync, realpathSync,
  renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const env = process.env;
const HERE = dirname(fileURLToPath(import.meta.url));
const ROSTER = env.DXB_SEATS_FILE ?? join(HERE, "../../../.claude/skills/dxb-team3/seats.json");
const AGENTS = env.DXB_SEATS_AGENTS ?? join(homedir(), ".claude/agents");
const PROFILE = env.DXB_SEATS_PROFILE ?? join(HERE, "codex-refuter.config.toml");
const CODEX = env.CODEX_HOME ?? join(homedir(), ".codex");
const INSTALLED = join(CODEX, "refuter.config.toml"); // refuter.sh runs under this copy
const LAUNCH = env.DXB_SEATS_LAUNCHERS ?? HERE;
const LEVELS = ["low", "medium", "high", "xhigh", "max"];
const AUDIT_LEVELS = ["high", "xhigh", "max"]; // what both launchers take
const SEATS = ["lead", "contract-reader", "test-author", "maker", "step-up-maker", "easy-maker", "reader", "gatherer",
  "auditor", "second-auditor", "third-auditor", "stand-in-auditor",
  "research-hunter", "research-splitter", "research-writer", "research-checker"]; // the seats the doors' pages and scripts name
// The seats he ordered, by model key; a field left out must be absent there too. A new version changes a model's
// id in the roster and nothing here.
const ORDERED = {
  "lead": { model: "fable", effort: "high" },
  "contract-reader": { model: "astra", effort: "xhigh", audit: true },
  "test-author": { model: "astra", effort: "high" },
  "maker": { model: "opus", effort: "high", critical_effort: "xhigh" },
  "easy-maker": { model: "sonnet", effort: "medium" },
  "auditor": { model: "sol", effort: "high", very_hard_effort: "xhigh", audit: true },
  "second-auditor": { model: "astra", effort: "high", very_hard_effort: "xhigh", audit: true },
  "third-auditor": { model: "fable", effort: "high", very_hard_effort: "xhigh", audit: true },
};
const FAMILIES = { opus: "Anthropic", fable: "Anthropic", sonnet: "Anthropic", haiku: "Anthropic", astra: "OpenAI", sol: "OpenAI" }; // decides the launcher
const LEADS = { astra: "CODEX_THREAD_ID", fable: "CLAUDE_CODE_SESSION_ID" }; // who may lead, and what names its session
const LIMIT_LANES = ["fable-limit", "claude-limit"]; // a registered job's lane while Astra covers a spent quota
const CONTINUITY = join(HERE, "../ops/dxb_continuity.py");
const JOBS = join(homedir(), ".local/share/dxb"); // a registered job's folder is the one named by its id here
const SWITCHES = ["--critical", "--very-hard", "--astra-low"], VALUED = ["--lead", "--job"];
const OPTIONS = "[--lead astra|fable] [--job <id>] [--critical [--very-hard]] [--astra-low]";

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
    for (const level of [s.effort, s.critical_effort ?? s.effort, s.very_hard_effort ?? s.effort])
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
  apart("maker", "second-auditor"); // it audits the maker's work alone when the auditor cannot be reached
  if (by["research-writer"].model === by["research-checker"].model) refuse("research-writer and research-checker are the same model");
  const ids = Object.values(models).map((m) => m.id);
  if (new Set(ids).size !== ids.length) refuse("two models share one id"); // one could then audit its own work
  for (const [key, m] of Object.entries(models))
    if (FAMILIES[key] && m.maker !== FAMILIES[key]) refuse(`model ${key} is ${FAMILIES[key]}'s, not ${m.maker}'s`);
  for (const [seat, order] of Object.entries(ORDERED))
    for (const field of ["model", "effort", "critical_effort", "very_hard_effort", "audit"])
      if (by[seat][field] !== order[field]) refuse(`${seat}: ${field} is ordered ${order[field] ?? "absent"}, the roster has ${by[seat][field] ?? "none"}`);
  return { models, seats, by };
}

/** Splits what follows a command into its words and its options. */
function parse(args) {
  const words = [], flags = {}, left = [...args];
  while (left.length) {
    const arg = left.shift();
    if (!arg.startsWith("-")) { words.push(arg); continue; }
    if (!SWITCHES.includes(arg) && !VALUED.includes(arg)) refuse(`unknown option ${arg}; usage: ${OPTIONS}`);
    if (arg in flags) refuse(`${arg} stands twice`);
    flags[arg] = SWITCHES.includes(arg) ? true : left.shift() ?? refuse(`${arg} needs a value`);
  }
  if (flags["--very-hard"] && !flags["--critical"]) refuse("--very-hard needs --critical");
  return { words, flags };
}

/** The lead who owns a registered job, and whether it covers a spent quota; asked live at every call, and only the
 *  owning session itself gets an answer. */
function ownerOf(id) {
  if (!/^[a-z0-9][a-z0-9.-]{0,47}$/.test(id)) refuse(`${JSON.stringify(id)} is not a job id`);
  const run = spawnSync("python3", ["-B", CONTINUITY, "status", id], { encoding: "utf8", timeout: 15_000 });
  if (run.status !== 0) refuse(`job ${id}: its live status could not be read`);
  let job;
  try { job = JSON.parse(run.stdout); } catch { refuse(`job ${id}: its live status is not JSON`); }
  if (job?.phase !== "active") refuse(`job ${id} is not active`);
  const here = Object.keys(LEADS).filter((name) => env[LEADS[name]]);
  if (here.length !== 1) refuse(`job ${id}: exactly one of ${Object.values(LEADS).join(" and ")} must name this session`);
  const [client] = here;
  if (job.owner !== `${client}/${env[LEADS[client]]}`) refuse(`job ${id} is not owned by this session`);
  return { client, covers: client === "astra" && LIMIT_LANES.includes(job.lane) };
}

function leadOf(flags, standing) {
  const asked = flags["--lead"], id = flags["--job"];
  if (asked !== undefined && !Object.hasOwn(LEADS, asked)) refuse(`--lead takes ${Object.keys(LEADS).join(" or ")}`);
  if (id === undefined) return { client: asked ?? standing, covers: false };
  const owner = ownerOf(id);
  if (asked && asked !== owner.client) refuse(`job ${id} is led by ${owner.client}, not ${asked}`);
  return owner;
}

/** The roster as one call's options make it; `show`, `value` and `open` all see this. */
function resolve(flags) {
  const roster = read(), { lead, "contract-reader": reader, "test-author": tester } = roster.by;
  const { client, covers } = leadOf(flags, lead.model);
  if (client !== lead.model) [lead.model, reader.model] = [reader.model, lead.model];
  if (covers) lead.effort = "xhigh";
  if (flags["--astra-low"]) tester.model = "fable"; // the one same-company exception, beside the Opus maker alone
  for (const [flag, field] of [["--critical", "critical_effort"], ["--very-hard", "very_hard_effort"]])
    if (flags[flag]) for (const s of roster.seats) {
      s.effort = s[field] ?? s.effort;
      delete s[field];
    }
  return roster;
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

const real = (path) => { try { return realpathSync(path); } catch { return null; } };
const entry = (path) => lstatSync(path, { throwIfNoEntry: false }); // the entry itself, a dangling link included
const within = (path, root) => { // equal to it or under it
  const way = relative(root, path);
  return way !== ".." && !way.startsWith("../");
};

/** The real folder and brief of a --job call: both the job's own, with no link in its audits or blind. */
function jobPaths(id, job, brief) {
  const own = join(real(JOBS) ?? refuse(`job ${id}: ${JOBS} is missing`), id);
  const folder = real(job), file = real(brief);
  if (!folder || !within(folder, own) || !statSync(folder).isDirectory()) // an id that is itself a link fails here too
    refuse(`job ${id}: ${job} is neither its folder ${own} nor one under it`);
  if (!file || !within(file, folder) || !statSync(file).isFile()) refuse(`job ${id}: ${brief} is not a file inside ${folder}`);
  for (const root of [join(folder, "audits"), join(folder, "blind")]) {
    const at = entry(root);
    if (!at) continue;
    if (!at.isDirectory()) refuse(`job ${id}: ${root} is a link or a file, not a folder`);
    const link = readdirSync(root, { recursive: true, withFileTypes: true }).find((e) => e.isSymbolicLink());
    if (link) refuse(`job ${id}: ${root} holds a link, ${link.name}`);
  }
  return [folder, file];
}

/** One call at a time per seat and folder. The kernel holds the lock on our open file until this process ends, however it
 *  ends; the empty file stays, since removing it would let two calls lock two different files. */
function lock(path) {
  const run = spawnSync("flock", ["-n", "3"], { stdio: ["ignore", "ignore", "inherit", openSync(path, "a")] });
  if (run.status === 1) refuse(`another call is running this audit now: ${path} is locked`);
  if (run.status !== 0) refuse(`${path} could not be locked: ${run.error?.message ?? `flock ended with ${run.status}`}`);
}

function open([name, job, brief, ...rest], flags) {
  if (flags["--lead"] === undefined && flags["--job"] === undefined)
    refuse("open needs the job's lead: --lead astra|fable for an unregistered job, --job <id> for a registered one");
  const { models, by } = resolve(flags), s = by[name];
  if (!s?.audit) refuse(`${name} is not opened here; the audit seats are ${Object.values(by).filter((x) => x.audit).map((x) => x.seat).join(", ")}`);
  if (!job || !isAbsolute(job) || !brief || !existsSync(brief) || rest.length)
    refuse(`usage: seats.mjs open <seat> <job folder, absolute> <brief file> ${OPTIONS}`);
  if (flags["--job"] !== undefined) [job, brief] = jobPaths(flags["--job"], job, brief);
  const audits = join(job, "audits"), report = join(audits, `${name}.md`);
  const onePass = () => { if (entry(report)) refuse(`already audited: ${report} exists — one pass only`); };
  onePass();
  mkdirSync(audits, { recursive: true });
  lock(join(audits, `${name}.lock`));
  onePass(); // a call that held the lock until now may have delivered; from here on the report is this call's own
  console.error(`SEAT ${name} model=${models[s.model].id} effort=${s.effort}`);
  if (models[s.model].maker === "Anthropic") { // its box holds HEAD and the job's blind view alone
    const r = spawnSync("bash", [join(LAUNCH, "fable-audit.sh"), job, brief, s.effort, s.model, `audits/${name}`], { stdio: "inherit" });
    if (r.status !== 0) {
      if (entry(report)) renameSync(report, `${report}.failed`); // it may fail before it writes anything
      console.error(`SEATS_FAIL: ${name} ended with ${r.status}`);
    }
    return r.status ?? 1;
  }
  // blind: not the other auditors' reports, nor the sessions' transcripts, memory and scratchpads
  const deny = [audits, join(homedir(), ".claude/projects"), `/tmp/claude-${process.getuid()}`,
    join(CODEX, "sessions"), join(CODEX, "archived_sessions")].filter(existsSync);
  const out = openSync(report, "wx"), err = openSync(join(audits, `${name}.err`), "w");
  const r = spawnSync("bash", [join(LAUNCH, "refuter.sh"), "--model", s.model, "--effort", s.effort,
    ...deny.flatMap((d) => ["--deny-read", d]), readFileSync(brief, "utf8")],
  { stdio: ["ignore", out, err], env: { ...env, DXB_REFUTER_CAPTURE_DIR: audits } }); // its captures lie where no auditor reads
  closeSync(out); closeSync(err);
  if (r.status !== 0) { renameSync(report, `${report}.failed`); console.error(`SEATS_FAIL: ${name} ended with ${r.status} — see ${name}.err`); }
  return r.status ?? 1;
}

const [command, ...args] = process.argv.slice(2);
try {
  const { words, flags } = parse(args);
  if (["check", "apply"].includes(command) && args.length) refuse(`${command} takes no options`);
  if (command === "show") {
    if (words.length) refuse(`usage: seats.mjs show ${OPTIONS}`);
    const { models, seats } = resolve(flags);
    console.log("| Koltuk | Kim | Seviye | Not |\n|---|---|---|---|");
    for (const s of seats) {
      const level = `${s.effort}${s.critical_effort ? `, kritikte ${s.critical_effort}` : ""}${s.very_hard_effort ? `, çok zorda ${s.very_hard_effort}` : ""}`;
      console.log(`| ${s.tr} | ${models[s.model].name} | ${level} | ${s.note ?? ""} |`);
    }
  } else if (command === "check") {
    const stale = wanted(read()).filter((f) => f.now !== f.next);
    for (const f of stale) console.error(`SEATS_STALE: ${f.file}`);
    if (stale.length) process.exitCode = 1; else console.log("SEATS_OK");
  } else if (command === "apply") apply();
  else if (command === "value") {
    if (words.length !== 1) refuse(`usage: seats.mjs value <seat> ${OPTIONS}`);
    const { models, by } = resolve(flags), s = by[words[0]] ?? refuse(`no seat "${words[0]}"`);
    console.log(`${models[s.model].id} ${s.effort}`);
  } else if (command === "open") process.exitCode = open(words, flags);
  else refuse(`usage: seats.mjs show | check | apply | value <seat> | open <seat> <job> <brief>; show, value and open take ${OPTIONS}`);
} catch (error) {
  if (!(error instanceof Refused)) throw error;
  console.error(`SEATS_FAIL: ${error.message}`);
  process.exitCode = 1;
}
