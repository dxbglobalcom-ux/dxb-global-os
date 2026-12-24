// The measuring tool of the door dxb-skill-loop: its commands, their flags and the places they work in.
// What each does and refuses is fixed in work/jobs/20261223-skill-loop/CONTRACT.md.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Refusal, count, fixed, jsonText, localDay, median, readText } from "./common.mjs";
import { fileLoop } from "./filing.mjs";
import { install } from "./install.mjs";
import { drawPairs } from "./judging.mjs";
import { refuseLostMarks, reportMarks } from "./marks.mjs";
import { listActions, recordOf, wholeCall } from "./measures.mjs";
import { Prices } from "./prices.mjs";
import { JOBS, NEEDED, RULES } from "./rules.mjs";
import { REPLY, findTranscript, promptOf, readAgent, splitJudge, splitRun, topmost } from "./transcripts.mjs";
import { decide } from "./verdict.mjs";
import { Loop, promptFor, runBriefIn } from "./workspace.mjs";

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
const tabbed = (...fields) => `${fields.join("\t")}\n`;

// The commands: each takes its flags and the places, and returns what is printed.

function init({ skill, model, effort, loop }, { root, skills, prices, now }) {
  const live = join(skills, skill);
  if (!existsSync(join(live, "SKILL.md"))) throw new Refusal("E_NO_SKILL", `${skill}: no ${join(live, "SKILL.md")}`);
  new Prices(prices).rowOf(model);
  const folder = loop ? resolve(loop) : join(root, `${skill}-${localDay(now).replaceAll("-", "")}`);
  const made = Loop.create(folder, {
    skill, live, commit: commitOf(live), runner: { model, effort }, now, criteriaTemplate: template("criteria"),
  });
  const files = Object.keys(made.key.sides[made.oldToken].files).length;
  return `LOOP ${made.folder}\nOLD ${made.sideFolder(made.oldToken)}\nFILES ${files}\nCOMMIT ${made.info.commit ?? "none"}\n`;
}

function commitOf(folder) {
  try {
    return execFileSync("git", ["-C", folder, "rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

/** Opens a loop that is still going. */
function openLoop(folder) {
  const loop = Loop.open(resolve(folder));
  loop.refuseClosed();
  return loop;
}

const fileRuns = (loop, { projects, prices, now }) => fileLoop({ loop, projects, prices: new Prices(prices), repo: REPO, now });

function brief(flags, places) {
  const loop = openLoop(flags.loop);
  const jobs = loop.key.jobs ?? loop.readJobs();
  loop.refuseChangedJobs();
  const filed = fileRuns(loop, places);
  const isNewCopy = loop.round > 0 && !loop.isSealed(loop.copyToken);
  if (isNewCopy) {
    if (!loop.lock) throw new Refusal("E_NO_LOCK", "the measure is not locked; `lock` fixes it before a new run");
    loop.refuseUnchangedCopy();
    loop.refuseLeakInCopy();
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
  return (dueRuns(loop, filed) || "DUE none\n") + (loop.round > 0 ? sameBriefs(loop) + limits(loop, filed) : "");
}

function dueRuns(loop, filed) {
  const wanted = loop.round === 0 ? [["seen", "old"]] : JOBS.flatMap((job) => [[job, "old"], [job, "new"]]);
  return wanted.map(([job, side]) => {
    const token = side === "old" ? loop.oldToken : loop.copyToken;
    const due = NEEDED[job] - filed.validRuns(token, job).length;
    return due > 0 ? tabbed("PROMPT", job, side, due, promptFor(loop.briefFile(token, job))) : "";
  }).join("");
}

const sameBriefs = (loop) => JOBS.map((job) =>
  tabbed("SAME", job, count(readText(loop.briefFile(loop.copyToken, job)), loop.copyToken))).join("");

const limits = (loop, filed) => JOBS.map((job) => {
  const minutes = filed.validRuns(loop.oldToken, job).map((run) => run.record.minutes);
  return minutes.length < NEEDED[job] ? "" : tabbed("LIMIT", job, fixed(2 * median(minutes), 2));
}).join("");

function measure(flags, places) {
  if (flags.loop === undefined) return jsonText(recordOf(readAgent(transcriptOf(flags, places)), new Prices(places.prices)));
  return String(fileRuns(Loop.open(resolve(flags.loop)), places));
}

const transcriptOf = ({ agent, session, transcript }, { projects }) =>
  transcript === undefined ? findTranscript(projects, agent, session) : resolve(transcript);

function actions(flags, places) {
  const path = transcriptOf(flags, places), agent = readAgent(path);
  const given = runBriefIn(promptOf(topmost(path)));
  if (given?.job === "unseen" && existsSync(join(given.loop, "loop.json")) && !Loop.open(given.loop).info.closed) {
    throw new Refusal("E_UNSEEN", `${agent.id} did the unseen job of ${given.loop}: what is seen there would be tuned for`);
  }
  if (flags.whole === undefined) return listActions(agent);
  const call = wholeCall(agent, flags.whole);
  if (call === null) throw new Usage(`${agent.id} has no call ${flags.whole}`);
  return call;
}

function result(flags, places) {
  const part = flags.part ?? "result";
  if (!["result", "notes", "reply"].includes(part)) throw new Usage("--part is result, notes or reply");
  const agent = readAgent(transcriptOf(flags, places));
  if (!agent.finished) throw new Refusal("E_UNFINISHED", `${agent.id} has no final message`);
  const parts = part === "reply" ? splitJudge(agent.finalMessage) : splitRun(agent.finalMessage);
  const fault = parts.fault ?? (parts.reply === "" ? REPLY : null);
  if (fault) throw new Refusal("E_MARKER", `${fault} is missing, stands twice, is out of order or has nothing after it`);
  return `${parts[part]}\n`;
}

function round(flags, places) {
  const loop = openLoop(flags.loop);
  if (loop.round > 0) {
    const filed = fileRuns(loop, places);
    if (!existsSync(loop.roundPath("verdict.json"))) throw new Refusal("E_NO_VERDICT", `round ${loop.round} has no verdict yet`);
    if (loop.round >= RULES.maxRounds) throw new Refusal("E_ROUNDS", `${RULES.maxRounds} rounds are the most; \`close\` the loop`);
    filed.refuseRunning();
  }
  const copy = loop.openRound();
  return `ROUND ${loop.round}\nCOPY ${copy}\n`;
}

function lock(flags, places) {
  const loop = openLoop(flags.loop);
  const started = fileRuns(loop, places).runs.filter((run) => run.record.side === "new");
  if (started.length) throw new Refusal("E_LOCK_LATE", `the new-side run ${started[0].id} started at ${started[0].record.start}`);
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
  if (loop.key.pairs[loop.round]) throw new Refusal("E_EXISTS", `the pairs of round ${loop.round} were drawn already`);
  filed.refuseRunning();
  const lost = filed.losingRuns;
  if (lost.length) {
    throw new Refusal("E_LOST", `${lost.map((run) => run.id).join(", ")}: unfinished runs of the copy lost the round; go to \`verdict\``);
  }
  const prompts = drawPairs(loop, filed.runsToPair(), template("judge-brief"));
  return prompts.map((prompt, i) => tabbed("PROMPT", "judge", i + 1, 1, prompt)).join("");
}

function verdict(flags, places) {
  const loop = openLoop(flags.loop), filed = fileRuns(loop, places);
  loop.refuseNoRound();
  filed.refuseRunning();
  return decide(loop, filed, places.now);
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
  init: { run: init, needs: ["skill", "model", "effort"], takes: ["loop"] },
  brief: { run: brief, needs: ["loop"] },
  measure: { run: measure, oneOf: [...ONE_AGENT, "loop"], takes: ["session"] },
  actions: { run: actions, oneOf: ONE_AGENT, takes: ["session", "whole"] },
  result: { run: result, oneOf: ONE_AGENT, takes: ["session", "part"] },
  round: { run: round, needs: ["loop"] },
  lock: { run: lock, needs: ["loop"] },
  pairs: { run: pairs, needs: ["loop"] },
  verdict: { run: verdict, needs: ["loop"] },
  marks: { run: marks, needs: ["loop"] },
  install: { run: (flags, places) => install(openLoop(flags.loop), places, flags["ledger-id"]), needs: ["loop", "ledger-id"] },
  close: { run: close, needs: ["loop", "why"] },
};

function parse([name, ...rest]) {
  if (!Object.hasOwn(COMMANDS, name ?? "")) throw new Usage(`loop.mjs <${Object.keys(COMMANDS).join("|")}> [--flag value] …`);
  const { run, needs = [], oneOf = [], takes = [] } = COMMANDS[name];
  const known = [...needs, ...oneOf, ...takes, ...Object.keys(PLACES)], flags = {};
  for (let i = 0; i < rest.length; i += 2) {
    const flag = rest[i].startsWith("--") ? rest[i].slice(2) : "";
    if (!known.includes(flag)) throw new Usage(`${name} does not take ${rest[i]}; it takes --${known.join(" --")}`);
    if (rest[i + 1] === undefined) throw new Usage(`${rest[i]} needs a value`);
    flags[flag] = rest[i + 1];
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
  process.exitCode = isUsage ? 2 : 1;
}
