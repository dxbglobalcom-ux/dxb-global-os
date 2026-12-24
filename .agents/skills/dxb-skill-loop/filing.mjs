// Finds the loop's runs and judges among all transcripts, checks each and files it under runs/ (contract §5.3).
import { rmSync, statSync } from "node:fs";
import { basename, relative } from "node:path";
import { Refusal, fixed, textOf, writeJson, writeText } from "./common.mjs";
import { criteriaNamed, faultOfReply, judgeBriefFile } from "./judging.mjs";
import { lastActionOf, listActions, recordOf } from "./measures.mjs";
import { JOBS, JUDGES, NEEDED, RULES } from "./rules.mjs";
import { allTranscripts, byStart, promptOf, readAgent, splitJudge, splitRun, withDescendants } from "./transcripts.mjs";
import { promptFor } from "./workspace.mjs";

const callsOf = (agent) => withDescendants(agent).flatMap((a) => a.calls);

/** Every string in a call's input, with the backslash before a space that a shell needs taken out. */
function stringsIn(value) {
  if (typeof value === "string") return [value.replace(/\\(?= )/g, "")];
  return value && typeof value === "object" ? Object.values(value).flatMap(stringsIn) : [];
}

/** Whether a text names this path itself, not one that only begins with the same letters. */
function namesPath(text, path) {
  for (let at = text.indexOf(path); at >= 0; at = text.indexOf(path, at + 1)) {
    if (!/^(?:[\p{L}\p{N}_-]|\.[\p{L}\p{N}])/u.test(text.slice(at + path.length, at + path.length + 4))) return true;
  }
  return false;
}

/** The two ways a call can name the live folder: whole, and from the repository when it stands in it. */
function liveForms(live, repo) {
  const inside = relative(repo, live);
  return inside.startsWith("..") ? [live] : [live, inside];
}

/** How often an agent reached the live skill, and whether it used it in place of its own side's. */
function reachOf(agent, token, { loop, repo }) {
  const { skill, live } = loop.info, own = loop.key.sides[token].files, old = loop.key.sides[loop.oldToken].files;
  const forms = liveForms(live, repo);
  const replaced = Object.keys(old).filter((path) => own[path]?.sha256 !== old[path].sha256)
    .flatMap((path) => forms.map((form) => `${form}/${path}`));
  const calls = callsOf(agent).map((call) => {
    const texts = stringsIn(call.input), names = (paths) => texts.some((text) => paths.some((path) => namesPath(text, path)));
    const loads = call.name === "Skill" && call.input.skill === skill;
    return { touches: loads || names(forms), replaces: loads || names(replaced) };
  });
  return { touchedLive: calls.filter((c) => c.touches).length, usedLive: calls.some((c) => c.replaces) };
}

function fileRun(agent, { token, job }, context) {
  const { loop, prices } = context;
  const { side, round } = loop.key.sides[token], { model, effort } = loop.info.runner;
  const { result, notes, fault } = agent.finished ? splitRun(agent.finalMessage) : {};
  const { touchedLive, usedLive } = reachOf(agent, token, context);
  const why = [
    !agent.finished && "unfinished",
    fault && "markers",
    agent.models.join() !== model && "model",
    agent.efforts.join() !== (effort === "none" ? "" : effort) && "effort",
    result && loop.leaksIn(result).length && "leak",
    usedLive && "live",
  ].filter(Boolean);
  const record = recordOf(agent, prices, {
    role: { kind: "run", job, side, round, judge: null }, markers: !fault, check: { touchedLive, valid: !why.length, why },
  });
  const page = (kind) => loop.path("runs", `${agent.id}.${kind}`);
  for (const [file, text] of [[page("result.md"), result], [page("notes.md"), notes]]) {
    // A run read again may have lost what it had: a page of an earlier filing must not outlive it.
    if (text === undefined) rmSync(file, { force: true });
    else writeText(file, `${text}\n`);
  }
  if (job === "seen") writeText(page("actions.txt"), listActions(agent));
  return { record, result, token, lastAction: lastActionOf(agent) };
}

/** Whether a judge opened anything of the loop outside its own folder. */
const lookedAround = (agent, own, folder) => callsOf(agent).flatMap((call) => stringsIn(call.input))
  .some((text) => text.split(folder).slice(1).some((rest) => !rest.startsWith(own)));

function fileJudge(agent, { round, judge }, context) {
  const { loop, prices } = context;
  const { reply: text, fault } = agent.finished ? splitJudge(agent.finalMessage) : {};
  const { reply, reason } = !agent.finished ? { reason: "unfinished" } : fault ? { reason: "markers" }
    : faultOfReply(text, criteriaNamed(loop, round, judge));
  const looked = lookedAround(agent, `/judges/${round}/${judge}/`, loop.folder);
  const why = [reason, looked && "looked"].filter(Boolean);
  const record = recordOf(agent, prices, {
    role: { kind: "judge", job: null, side: null, round, judge }, markers: !fault,
    check: { touchedLive: reachOf(agent, loop.oldToken, context).touchedLive, valid: !why.length, why },
  });
  return { record, reply };
}

/** The prompts of the loop, each with what an agent that got it is. */
function promptsOf(loop) {
  const runs = loop.tokens.filter((token) => loop.isSealed(token)).flatMap((token) =>
    JOBS.map((job) => ({ prompt: promptFor(loop.briefFile(token, job)), file: fileRun, given: { token, job } })));
  const judges = Object.keys(loop.key.pairs).map(Number).flatMap((round) =>
    JUDGES.map((judge) => ({ prompt: promptFor(judgeBriefFile(loop, round, judge)), file: fileJudge, given: { round, judge } })));
  return [...runs, ...judges];
}

/** The loop's transcripts with what each is, found by the prompt line alone. */
function transcriptsOf(loop, projects) {
  const prompts = promptsOf(loop), found = new Map();
  for (const path of allTranscripts(projects)) {
    const prompt = promptOf(path), known = prompt && prompts.find((p) => prompt.startsWith(p.prompt));
    if (!known) continue;
    // A session that is continued elsewhere takes its agents' transcripts along: one run, two files.
    // The longer file is the one that went on.
    const other = found.get(basename(path));
    if (!other || statSync(path).size > statSync(other.path).size) found.set(basename(path), { path, ...known });
  }
  return [...found.values()];
}

/** The latest time in a transcript or in one of the agents it opened: a run that waits writes nothing itself. */
const latestOf = (agent) => Math.max(...withDescendants(agent).map((a) => a.end ?? -Infinity));

/** Files every run and judge of the loop anew. `context` is `{ loop, prices, projects, repo, now }`, `repo` being the tool's. */
export function fileLoop(context) {
  const { loop, projects, now } = context;
  const agents = transcriptsOf(loop, projects).map(({ path, file, given }) => {
    const agent = readAgent(path), filed = file(agent, given, context);
    writeJson(loop.path("runs", `${agent.id}.json`), filed.record);
    return { ...filed, id: agent.id, start: agent.start, latest: latestOf(agent) };
  });
  return new Filed(loop, agents.sort(byStart), now);
}

/**
 * The loop's agents in order of start: `{ id, record, latest }`, a run with its `token`, `result` and `lastAction`,
 * a judge with its parsed `reply`.
 */
class Filed {
  constructor(loop, agents, now) {
    this.loop = loop;
    this.agents = agents;
    this.now = now;
  }

  get runs() { return this.agents.filter((a) => a.record.kind === "run"); }
  get judges() { return this.agents.filter((a) => a.record.kind === "judge"); }
  runsOf(token) { return this.runs.filter((run) => run.token === token); }
  validRuns(token, job) { return this.runsOf(token).filter((run) => run.record.valid && run.record.job === job); }
  invalidRuns(token) { return this.runsOf(token).filter((run) => !run.record.valid); }
  /** The current round's runs of one judge. */
  judgesOf(judge) { return this.judges.filter((j) => j.record.round === this.loop.round && j.record.judge === judge); }

  /** The unfinished runs of the round's copy when they are enough to lose the round, else none (§6 rule 2). */
  get losingRuns() {
    const unfinished = this.runsOf(this.loop.copyToken).filter((run) => !run.record.finished);
    return unfinished.length >= RULES.unfinishedLoses ? unfinished : [];
  }

  /** A run that is still working is not a run that failed. */
  refuseRunning() {
    const silence = RULES.runningMinutes * 60000;
    const running = [...this.runsOf(this.loop.copyToken), ...JUDGES.flatMap((judge) => this.judgesOf(judge))]
      .filter((a) => !a.record.finished && this.now - a.latest < silence);
    if (running.length) {
      throw new Refusal("E_RUNNING", `${running.map((a) => a.id).join(", ")}: unfinished, and written to less than ${RULES.runningMinutes} minutes ago`);
    }
  }

  /** The first valid runs a pair needs, by job and side; refuses when they are too few. */
  runsToPair() {
    const { loop } = this;
    const sides = { old: loop.oldToken, new: loop.copyToken };
    // The old side's runs stay those of the loop's first pairs, whatever was run since.
    const fixedOld = Object.values(Object.values(loop.key.pairs)[0] ?? {}).map((pair) => pair.old);
    const chosen = JOBS.flatMap((job) => Object.entries(sides).map(([side, token]) => {
      const valid = this.validRuns(token, job).filter((run) => side === "new" || !fixedOld.length || fixedOld.includes(run.id));
      return { job, side, runs: valid.slice(0, NEEDED[job]) };
    }));
    if (chosen.some(({ job, runs }) => runs.length < NEEDED[job])) {
      const counts = chosen.map(({ job, side, runs }) => `${job} ${side} ${runs.length}/${NEEDED[job]}`);
      const invalid = Object.values(sides).flatMap((token) => this.invalidRuns(token)).map(whyInvalid);
      throw new Refusal("E_RUNS", [counts.join(", "), ...invalid].join("; "));
    }
    return Object.fromEntries(JOBS.map((job) =>
      [job, Object.fromEntries(chosen.filter((c) => c.job === job).map(({ side, runs }) => [side, runs]))]));
  }

  /** What `measure --loop` prints. */
  toString() {
    return textOf(this.agents.map(({ id, record: r }) => [
      id, r.kind === "run" ? `${r.job} ${r.side}` : `judge ${r.judge}`, `round ${r.round}`,
      r.valid ? "valid" : `invalid: ${r.why.join()}`,
      `$${fixed(r.total.dollars, 2)}`, `${r.total.actions} actions`, `${fixed(r.minutes, 2)} min`,
    ].join("\t")));
  }
}

export const whyInvalid = ({ id, record }) => `${id}: ${record.why.join()}`;
