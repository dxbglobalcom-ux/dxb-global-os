// Finds the loop's runs and judges among all transcripts, checks each and files it under runs/ (contract §5.3).
import { rmSync } from "node:fs";
import { Agents, byStart, withDescendants } from "./agents.mjs";
import { Refusal, fixed, sha256, sum, textOf, writeJson, writeText } from "./common.mjs";
import { millionths } from "./exact.mjs";
import { criteriaNamed, faultOfReply } from "./judging.mjs";
import { lastActionOf, listActions, recordOf } from "./measures.mjs";
import { lookedAround, openedSkill, reachOf } from "./reach.mjs";
import { JOBS, JUDGES, NEEDED, RULES, SIDES } from "./rules.mjs";
import { promptOf, splitJudge, splitRun } from "./transcripts.mjs";
import { promptFor } from "./workspace.mjs";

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
    agent.finished && !openedSkill(agent, loop.sideFolder(token)) && "unopened",
  ].filter(Boolean);
  const record = recordOf(agent, prices, {
    role: { kind: "run", job, side, round, judge: null }, markers: !fault, check: { touchedLive, valid: !why.length, why },
  });
  const pages = {
    "result.md": result && `${result}\n`, "notes.md": result && `${notes}\n`,
    "actions.txt": job === "seen" ? listActions(agent) : undefined,
  };
  return { record, pages, result, token, lastAction: lastActionOf(agent) };
}

function fileJudge(agent, { round, judge }, context) {
  const { loop, prices } = context;
  const { reply: text, fault } = agent.finished ? splitJudge(agent.finalMessage) : {};
  const { reply, reason } = !agent.finished ? { reason: "unfinished" } : fault ? { reason: "markers" }
    : faultOfReply(text, criteriaNamed(loop, round, judge));
  const looked = lookedAround(agent, `/judges/${round}/${judge}`, loop.folder);
  const why = [reason, looked && "looked"].filter(Boolean);
  const record = recordOf(agent, prices, {
    role: { kind: "judge", job: null, side: null, round, judge }, markers: !fault,
    check: { touchedLive: reachOf(agent, loop.oldToken, context).touchedLive, valid: !why.length, why },
  });
  return { record, pages: {}, reply, replyText: text };
}

/** The prompts of the loop, each with what an agent that got it is. */
function promptsOf(loop) {
  const runs = loop.tokens.filter((token) => loop.isSealed(token)).flatMap((token) =>
    JOBS.map((job) => ({ prompt: promptFor(loop.briefFile(token, job)), file: fileRun, given: { token, job } })));
  const judges = Object.keys(loop.key.pairs).map(Number).flatMap((round) =>
    JUDGES.map((judge) => ({ prompt: promptFor(loop.judgeFile(round, judge)), file: fileJudge, given: { round, judge } })));
  return [...runs, ...judges];
}

/** The latest time in a transcript or in one of the agents it opened: a run that waits writes nothing itself. */
const latestOf = (agent) => Math.max(...withDescendants(agent).map((a) => a.end ?? -Infinity));
/** The latest sign of life of what is unfinished in an agent's tree; -Infinity when all of it ended. */
const lastSignOf = (agent) => Math.max(-Infinity, ...withDescendants(agent).filter((a) => !a.finished).map(latestOf));

/**
 * Reads every run and judge of the loop anew: the agents a session itself started with one of its prompts. What a
 * run opened is counted in that run, whatever its prompt. `context` is `{ loop, prices, projects, repo, now }`,
 * `repo` being the tool's.
 */
export function readRuns(context) {
  const { loop, projects, now } = context, agents = new Agents(projects), prompts = promptsOf(loop);
  const found = agents.topmost.flatMap((path) => {
    const prompt = promptOf(path), known = prompt && prompts.find((p) => prompt.startsWith(p.prompt));
    if (!known) return [];
    const agent = agents.read(path);
    return [{ ...known.file(agent, known.given, context), id: agent.id, start: agent.start, lastSign: lastSignOf(agent) }];
  });
  return new Filed(loop, found.sort(byStart), now);
}

/**
 * The loop's agents in order of start: `{ id, record, lastSign }`, a run with its `token`, `result` and `lastAction`,
 * a judge with its parsed `reply` and the `replyText`.
 */
class Filed {
  constructor(loop, agents, now) {
    this.loop = loop;
    this.agents = agents;
    this.now = now;
  }

  /** Writes the records and the runs' pages under `runs/`. */
  store() {
    for (const { id, record, pages } of this.agents) {
      writeJson(this.loop.path("runs", `${id}.json`), record);
      for (const [name, text] of Object.entries(pages)) {
        const file = this.loop.path("runs", `${id}.${name}`);
        // A run read again may have lost what it had: a page of an earlier filing must not outlive it.
        if (text === undefined) rmSync(file, { force: true });
        else writeText(file, text);
      }
    }
    return this;
  }

  get runs() { return this.agents.filter((a) => a.record.kind === "run"); }
  get judges() { return this.agents.filter((a) => a.record.kind === "judge"); }
  runsOf(token) { return this.runs.filter((run) => run.token === token); }
  validRuns(token, job) { return this.runsOf(token).filter((run) => run.record.valid && run.record.job === job); }
  invalidRuns(token) { return this.runsOf(token).filter((run) => !run.record.valid); }
  /** The current round's runs of one judge. */
  judgesOf(judge) { return this.judges.filter((j) => j.record.round === this.loop.round && j.record.judge === judge); }

  /** The reply a verdict uses: a judge's first valid one of the current round. */
  replyOf(judge) { return this.judgesOf(judge).find((j) => j.record.valid); }
  /** What every run and judge filed has cost, all rounds, valid or not. */
  get dollars() { return sum(this.agents.map((a) => millionths(a.record.total.dollars))) / 1e6; }

  /** The unfinished runs of the round's copy when they are enough to lose the round, else none (§6 rule 2). */
  get losingRuns() {
    const unfinished = this.runsOf(this.loop.copyToken).filter((run) => !run.record.finished);
    return unfinished.length >= RULES.unfinishedLoses ? unfinished : [];
  }

  /** A run that is still working, or whose helper is, is not a run that failed or a cost that is whole. */
  refuseRunning() {
    const silence = RULES.runningMinutes * 60000;
    const running = [...this.runsOf(this.loop.copyToken), ...JUDGES.flatMap((judge) => this.judgesOf(judge))]
      .filter((a) => this.now - a.lastSign < silence);
    if (running.length) {
      throw new Refusal("E_RUNNING", `${running.map((a) => a.id).join(", ")}: still at work or a helper is, written to less than ${RULES.runningMinutes} minutes ago`);
    }
  }

  /** The old side of every round is fixed by the first pairs: nothing takes the place of a run that no longer counts. */
  refuseChangedOldRuns() {
    const changed = this.loop.fixedOldRuns.flatMap(({ id, sha256: judged }) => {
      const run = this.runs.find((r) => r.id === id);
      if (!run) return [`${id}: no transcript`];
      if (!run.record.valid) return [whyInvalid(run)];
      return sha256(run.result) === judged ? [] : [`${id}: another result than the judges were given`];
    });
    if (!changed.length) return;
    throw new Refusal("E_JUDGED_CHANGED", `${changed.join("; ")}; no other old run can take its place: \`close\` the loop`);
  }

  /** Waste is not read from runs that do not count. */
  refuseTooFewOldRuns() { this.#refuseTooFew([this.#firstRuns("seen", "old")]); }

  /** The runs the round's pairs are made of, by job and side; refuses when they are too few. */
  runsToPair() {
    const chosen = JOBS.flatMap((job) => SIDES.map((side) => this.#firstRuns(job, side)));
    this.#refuseTooFew(chosen);
    return Object.fromEntries(JOBS.map((job) =>
      [job, Object.fromEntries(chosen.filter((c) => c.job === job).map(({ side, runs }) => [side, runs]))]));
  }

  /** The first valid runs of a side on a job, or the old ones the loop's first pairs fixed. */
  #firstRuns(job, side) {
    const token = side === "old" ? this.loop.oldToken : this.loop.copyToken, valid = this.validRuns(token, job);
    const fixedIds = side === "old" ? this.loop.fixedOldRuns.filter((run) => run.job === job).map((run) => run.id) : [];
    const runs = fixedIds.length ? fixedIds.map((id) => valid.find((run) => run.id === id)).filter(Boolean) : valid;
    return { job, side, token, runs: runs.slice(0, NEEDED[job]) };
  }

  #refuseTooFew(chosen) {
    if (chosen.every(({ job, runs }) => runs.length >= NEEDED[job])) return;
    const counts = chosen.map(({ job, side, runs }) => `${job} ${side} ${runs.length}/${NEEDED[job]}`);
    const invalid = [...new Set(chosen.map((c) => c.token))].flatMap((token) => this.invalidRuns(token)).map(whyInvalid);
    throw new Refusal("E_RUNS", [counts.join(", "), ...invalid].join("; "));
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
