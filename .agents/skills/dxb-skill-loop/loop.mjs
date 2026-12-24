// The measuring tool of the door dxb-skill-loop: its commands, their flags and the places they work in.
// What each does and refuses is fixed in work/jobs/20261223-skill-loop/CONTRACT.md.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Agents } from "./agents.mjs";
import { Refusal, count, fixed, jsonText, localDay, median, readText } from "./common.mjs";
import { millionths } from "./exact.mjs";
import { readRuns } from "./filing.mjs";
import { linksIn } from "./folders.mjs";
import { install, restore } from "./install.mjs";
import { refuseInstalling } from "./install-guard.mjs";
import { faultsIn } from "./install-trouble.mjs";
import { drawPairs } from "./judging.mjs";
import { refuseLostMarks, reportMarks } from "./marks.mjs";
import { listActions, recordOf, wholeCall } from "./measures.mjs";
import { Prices } from "./prices.mjs";
import { JOBS, JUDGES, NEEDED, RULES } from "./rules.mjs";
import { REPLY, splitJudge, splitRun } from "./transcripts.mjs";
import { checkVerdict, decide, writeVerdict } from "./verdict.mjs";
import { Loop, briefIn, promptFor } from "./workspace.mjs";

class Usage extends Error {}

const DOOR = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(DOOR, "../../..");
const PLACES = {
  root: ["DXB_SKILL_LOOP_ROOT", join(homedir(), ".local/share/dxb/skill-loop")],
  skills: ["DXB_SKILLS_DIR", join(REPO, ".claude/skills")],
  projects: ["DXB_PROJECTS_DIR", join(homedir(), ".claude/projects")],
  ledger: ["DXB_LEDGER", join(REPO, "ceo/ceo-approvals.json")],
  prices: ["DXB_SKILL_LOOP_PRICES", join(DOOR, "prices.json")],
};
const template = (name) => readText(join(DOOR, `${name}.tpl.md`));
const inDollars = (amount) => `$${fixed(amount, 2)}`;
const tabbed = (...fields) => `${fields.join("\t")}\n`;

// The commands: each takes its flags and the places, and returns what is printed.

function init({ skill, model, effort, loop, cap }, { root, skills, prices, now }) {
  if (cap !== undefined && !(/^\d+(\.\d{1,2})?$/.test(cap) && Number(cap) > 0)) {
    throw new Usage("--cap is dollars above 0, with at most two decimals");
  }
  const live = join(skills, skill);
  if (!existsSync(join(live, "SKILL.md"))) throw new Refusal("E_NO_SKILL", `${skill}: no ${join(live, "SKILL.md")}`);
  refuseInstalling(live);
  const links = linksIn(live).map((path) => join(live, path));
  if (links.length) throw new Refusal("E_SYMLINK", `${links.join(", ")}: a skill with a link cannot be copied and compared as files`);
  const folder = loop ? resolve(loop) : join(root, `${skill}-${localDay(now).replaceAll("-", "")}`);
  if (existsSync(folder)) throw new Refusal("E_EXISTS", `${folder} is there already; a snapshot is never overwritten`);
  new Prices(prices).rowOf(model);
  const made = Loop.create(folder, {
    skill, live, commit: commitOf(live), runner: { model, effort }, cap: cap === undefined ? null : Number(cap),
    now, criteriaTemplate: template("criteria"),
  });
  const files = Object.keys(made.key.sides[made.oldToken].files).length;
  return `LOOP ${made.folder}\nOLD ${made.sideFolder(made.oldToken)}\nFILES ${files}\nCOMMIT ${made.info.commit ?? "none"}\n` +
    `CAP ${cap === undefined ? "none" : inDollars(made.info.cap)}\n`;
}

function commitOf(folder) {
  try {
    return execFileSync("git", ["-C", folder, "rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

/** Opens a loop to write in it: no install of it may stand unfinished. */
function openToWrite(folder) {
  const loop = Loop.open(resolve(folder));
  refuseInstalling(loop.info.live, loop.folder);
  return loop;
}

/** The same, of a loop that is still going. */
function openLoop(folder) {
  const loop = openToWrite(folder);
  loop.refuseClosed();
  return loop;
}

const runsOf = (loop, { projects, prices, now }) => readRuns({ loop, projects, prices: new Prices(prices), repo: REPO, now });
const fileRuns = (loop, places) => runsOf(loop, places).store();

function brief(flags, places) {
  const loop = openLoop(flags.loop), jobs = loop.checkedJobs(), filed = fileRuns(loop, places);
  if (!loop.lock) throw new Refusal("E_NO_LOCK", "the measure is not locked; `lock` fixes it before the first run");
  loop.refuseChangedLock();
  filed.refuseChangedOldRuns();
  const due = runsDue(loop, filed);
  refuseAtCap(loop, filed, due);
  const isNewCopy = loop.round > 0 && !loop.isSealed(loop.copyToken);
  if (isNewCopy) {
    loop.refuseUnfitCopy();
    refuseLostMarks(loop);
  }
  if (loop.round > 0) {
    loop.refuseChangedSides();
    loop.refuseDifferingBriefs();
  }
  if (isNewCopy) loop.sealCopy(places.now);
  loop.key.jobs = jobs;
  loop.saveKey();
  loop.writeBriefs(template("run-brief"));
  const prompts = due.map((run) => tabbed("PROMPT", run.job, run.side, run.missing, promptFor(run.brief)))
    .concat(judgePrompts(loop, filed));
  return (prompts.join("") || "DUE none\n") + (loop.round > 0 ? sameBriefs(loop) + limits(loop, filed) : "");
}

/** The sides whose runs are still too few, each with how many are `missing` and the brief to give them. */
function runsDue(loop, filed) {
  const wanted = loop.round === 0 ? [["seen", "old"]] : JOBS.flatMap((job) => [[job, "old"], [job, "new"]]);
  return wanted.map(([job, side]) => {
    const token = side === "old" ? loop.oldToken : loop.copyToken;
    return { job, side, missing: NEEDED[job] - filed.validRuns(token, job).length, brief: loop.briefFile(token, job) };
  }).filter((run) => run.missing > 0);
}

/** A cap holds back runs, never judges: runs that are paid for do not stay unjudged. */
function refuseAtCap(loop, filed, due) {
  const { cap } = loop.info;
  if (cap === null || !due.length || millionths(filed.dollars) < millionths(cap)) return;
  throw new Refusal("E_CAP", `the loop has cost ${inDollars(filed.dollars)}, its cap is ${inDollars(cap)}: no further run is started`);
}

/** The lines for the round's judges that have no valid reply yet; none before its pairs are drawn. */
function judgePrompts(loop, filed) {
  if (!loop.key.pairs[loop.round]) return [];
  return JUDGES.filter((judge) => !filed.replyOf(judge))
    .map((judge) => tabbed("PROMPT", "judge", judge, 1, promptFor(loop.judgeFile(loop.round, judge))));
}

const sameBriefs = (loop) => JOBS.map((job) =>
  tabbed("SAME", job, count(readText(loop.briefFile(loop.copyToken, job)), loop.copyToken))).join("");

const limits = (loop, filed) => JOBS.map((job) => {
  const minutes = filed.validRuns(loop.oldToken, job).map((run) => run.record.minutes);
  return minutes.length < NEEDED[job] ? "" : tabbed("LIMIT", job, fixed(2 * median(minutes), 2));
}).join("");

function measure(flags, places) {
  if (flags.loop !== undefined) return String(fileRuns(openToWrite(flags.loop), places));
  const { agents, path } = askedFor(flags, places);
  return jsonText(recordOf(agents.read(path), new Prices(places.prices)));
}

/** The transcript the flags name, among all the agents its tree may stand in. */
function askedFor({ agent, session, transcript }, { projects }) {
  if (transcript === undefined) {
    const agents = new Agents(projects);
    return { agents, path: agents.find(agent, session) };
  }
  const path = resolve(transcript);
  if (!existsSync(path)) throw new Refusal("E_NO_TRANSCRIPT", `${path} is not there`);
  return { agents: new Agents(projects, path), path };
}

/** The agent the flags name, unless it saw the unseen job of a loop that is still open. */
function readSeen(flags, places) {
  const { agents, path } = askedFor(flags, places);
  for (const prompt of agents.promptsUpFrom(path)) {
    const given = briefIn(prompt);
    if (given?.job === "unseen" && existsSync(join(given.loop, "loop.json")) && !Loop.open(given.loop).info.closed) {
      throw new Refusal("E_UNSEEN", `${path} is of the unseen job of ${given.loop}: what is seen there would be tuned for`);
    }
  }
  return agents.read(path);
}

function actions(flags, places) {
  const agent = readSeen(flags, places);
  if (flags.whole === undefined) return listActions(agent);
  const call = wholeCall(agent, flags.whole);
  if (call === null) throw new Usage(`${agent.id} has no call ${flags.whole}`);
  return call;
}

function result(flags, places) {
  const part = flags.part ?? "result";
  if (!["result", "notes", "reply"].includes(part)) throw new Usage("--part is result, notes or reply");
  const agent = readSeen(flags, places);
  if (!agent.finished) throw new Refusal("E_UNFINISHED", `${agent.id} has no final message`);
  const parts = part === "reply" ? splitJudge(agent.finalMessage) : splitRun(agent.finalMessage);
  const fault = parts.fault ?? (parts.reply === "" ? REPLY : null);
  if (fault) throw new Refusal("E_MARKER", `${fault} is missing, stands twice, is out of order or has nothing after it`);
  return `${parts[part]}\n`;
}

function round(flags, places) {
  const loop = openLoop(flags.loop), filed = fileRuns(loop, places);
  if (loop.round === 0) filed.refuseTooFewOldRuns();
  else {
    loop.refuseNoVerdict();
    if (loop.round >= RULES.maxRounds) throw new Refusal("E_ROUNDS", `${RULES.maxRounds} rounds are the most; \`close\` the loop`);
    filed.refuseRunning();
  }
  const copy = loop.openRound();
  return `ROUND ${loop.round}\nCOPY ${copy}\n`;
}

function lock(flags, places) {
  const loop = openLoop(flags.loop), [first] = fileRuns(loop, places).runs;
  if (first) {
    throw new Refusal("E_LOCK_LATE", `the run ${first.id} started at ${first.record.start}: whoever read a result could bend the measure to it`);
  }
  loop.writeLock(places.now);
  return `LOCKED ${loop.lock.at}\n`;
}

function pairs(flags, places) {
  const loop = openLoop(flags.loop), filed = fileRuns(loop, places);
  loop.refuseNoRound();
  loop.refuseChangedLock();
  loop.refuseChangedJobs();
  loop.refuseChangedSides();
  loop.refuseDifferingBriefs();
  filed.refuseChangedOldRuns();
  if (loop.key.pairs[loop.round]) throw new Refusal("E_EXISTS", `the pairs of round ${loop.round} were drawn already`);
  filed.refuseRunning();
  const lost = filed.losingRuns;
  if (lost.length) {
    throw new Refusal("E_LOST", `${lost.map((run) => run.id).join(", ")}: unfinished runs of the copy lost the round; go to \`verdict\``);
  }
  drawPairs(loop, filed.runsToPair(), template("judge-brief"));
  return judgePrompts(loop, filed).join("");
}

function verdict(flags, places) {
  if (flags.check) {
    const loop = Loop.open(resolve(flags.loop));
    loop.refuseClosed();
    return checkedVerdict(loop, places).said;
  }
  const loop = openLoop(flags.loop);
  loop.refuseNoRound();
  const filed = fileRuns(loop, places);
  filed.refuseRunning();
  return writeVerdict(loop, decide(loop, filed, places.now));
}

/** The verdict derived anew and found to be the stored one: its `page`, and what `--check` prints. Writes nothing. */
function checkedVerdict(loop, places) {
  loop.refuseNoRound();
  loop.refuseNoVerdict();
  const filed = runsOf(loop, places);
  filed.refuseRunning();
  const decided = decide(loop, filed, places.now);
  return { said: checkVerdict(loop, decided), page: decided.page };
}

function installOrRestore({ loop: folder, "ledger-id": ledgerId }, places) {
  const reach = faultsIn(process.env);
  if (!reach) throw new Usage("DXB_SKILL_LOOP_FAULT is for tests: <point>=<fail|kill|run:/path>, …, beside DXB_SKILL_LOOP_NOW");
  const loop = Loop.open(resolve(folder));
  if (ledgerId === undefined) return restore(loop, places, reach);
  return install(loop, places, { ledgerId, deriveVerdict: () => checkedVerdict(loop, places).page, reach });
}

function marks(flags) {
  const loop = openLoop(flags.loop);
  loop.refuseNoRound();
  return reportMarks(loop);
}

function close(flags, { now }) {
  openLoop(flags.loop).close(now, { why: flags.why });
  return "CLOSED\n";
}

const ONE_AGENT = ["agent", "transcript"];
const COMMANDS = {
  init: { run: init, needs: ["skill", "model", "effort"], takes: ["loop", "cap"] },
  brief: { run: brief, needs: ["loop"] },
  measure: { run: measure, oneOf: [...ONE_AGENT, "loop"], takes: ["session"] },
  actions: { run: actions, oneOf: ONE_AGENT, takes: ["session", "whole"] },
  result: { run: result, oneOf: ONE_AGENT, takes: ["session", "part"] },
  round: { run: round, needs: ["loop"] },
  lock: { run: lock, needs: ["loop"] },
  pairs: { run: pairs, needs: ["loop"] },
  verdict: { run: verdict, needs: ["loop"], switches: ["check"] },
  marks: { run: marks, needs: ["loop"] },
  install: { run: installOrRestore, needs: ["loop"], oneOf: ["ledger-id", "restore"], switches: ["restore"] },
  close: { run: close, needs: ["loop", "why"] },
};

function parse([name, ...rest]) {
  if (!Object.hasOwn(COMMANDS, name ?? "")) throw new Usage(`loop.mjs <${Object.keys(COMMANDS).join("|")}> [--flag value] …`);
  const { run, needs = [], oneOf = [], takes = [], switches = [] } = COMMANDS[name];
  const known = [...new Set([...needs, ...oneOf, ...takes, ...switches, ...Object.keys(PLACES)])], flags = {};
  while (rest.length) {
    const given = rest.shift(), flag = given.startsWith("--") ? given.slice(2) : "";
    if (!known.includes(flag)) throw new Usage(`${name} does not take ${given}; it takes --${known.join(" --")}`);
    if (switches.includes(flag)) flags[flag] = true;
    else if (rest.length) flags[flag] = rest.shift();
    else throw new Usage(`${given} needs a value`);
  }
  const missing = needs.filter((flag) => flags[flag] === undefined);
  if (missing.length) throw new Usage(`${name} needs --${missing.join(" --")}`);
  if (oneOf.length && oneOf.filter((flag) => flags[flag] !== undefined).length !== 1) throw new Usage(`${name} needs one of --${oneOf.join(" --")}`);
  if (flags.session !== undefined && flags.agent === undefined) throw new Usage("--session goes with --agent");
  return { run, flags };
}

function placesFor(flags, env) {
  const places = Object.entries(PLACES).map(([name, [variable, real]]) => [name, resolve(flags[name] ?? (env[variable] || real))]);
  return { ...Object.fromEntries(places), now: env.DXB_SKILL_LOOP_NOW ? new Date(env.DXB_SKILL_LOOP_NOW) : new Date() };
}

try {
  const { run, flags } = parse(process.argv.slice(2));
  process.stdout.write(run(flags, placesFor(flags, process.env)));
} catch (error) {
  if (!(error instanceof Refusal || error instanceof Usage)) throw error;
  const isUsage = error instanceof Usage;
  if (error.findings) process.stdout.write(error.findings);
  process.stderr.write(`skill-loop: ${isUsage ? "usage: " : ""}${error.message.replace(/\s*\n\s*/g, " ")}\n`);
  if (error.lastLine) process.stderr.write(`skill-loop: ${error.lastLine}\n`);
  process.exitCode = isUsage ? 2 : 1;
}
