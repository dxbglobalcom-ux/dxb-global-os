// The verdict of a round (contract §5.7, §6): what the numbers and the judges say, and its three pages.
import { Refusal, collapse, fixed, mean, median, round6, sum, textOf, writeJson, writeText } from "./common.mjs";
import { whyInvalid } from "./filing.mjs";
import { lettersOf } from "./judging.mjs";
import { refuseLostMarks } from "./marks.mjs";
import { JOBS, JUDGES, RULES } from "./rules.mjs";

const SIDES = ["old", "new"];
/** Every comparison of the rules is made on figures rounded to 6 decimals. */
const isAbove = (a, b) => round6(a) > round6(b);

/** Computes the round's verdict, writes it into `rounds/<n>/` and returns `verdict.md`. */
export function decide(loop, filed, now) {
  const lost = filed.losingRuns;
  const verdict = lost.length ? LOST_BY_UNFINISHED : compare(loop, filed);
  const invalid = { old: filed.invalidRuns(loop.oldToken), new: filed.invalidRuns(loop.copyToken) };
  const page = {
    skill: loop.info.skill, round: loop.round, at: now.toISOString(),
    outcome: verdict.outcome, title: verdict.title, gain: verdict.gain, lostBy: verdict.lostBy,
    jobs: verdict.jobs,
    invalid: Object.fromEntries(Object.entries(invalid)
      .map(([side, runs]) => [side, runs.map(({ id, record }) => ({ agentId: id, why: record.why }))])),
    warnings: verdict.warnings,
    loopCost: {
      runs: filed.runs.length, judges: filed.judges.length,
      dollars: round6(sum(filed.agents.map((a) => a.record.total.dollars))),
    },
    rules: RULES,
  };
  const summary = summaryPage(page, invalid);
  const rest = lost.length ? lost.map(unfinishedLine) : nextRoundsWork(page, verdict.opinions);
  writeJson(loop.roundPath("verdict.json"), page);
  writeText(loop.roundPath("verdict.md"), summary);
  writeText(loop.roundPath("next.md"), textOf([`# Round ${loop.round + 1}: work list`, outcomeLine(page), ...rest]));
  return summary;
}

/** Rule 2: no pair, score or median is computed. */
const LOST_BY_UNFINISHED = { outcome: "lost", title: null, gain: "none", lostBy: "unfinished runs", jobs: null, warnings: [] };

// The comparison.

function compare(loop, filed) {
  refuseUnsound(loop, filed);
  const pairs = loop.key.pairs[loop.round], runs = pairedRuns(pairs, filed), replies = repliesOf(filed);
  const opinions = Object.entries(pairs).flatMap(([id, pair]) => JUDGES.map((judge) =>
    openBlind({ id, pair, judge, reply: replies[judge], criteria: loop.criteria(pair.job), runs })));
  const jobs = Object.fromEntries(JOBS.map((job) => {
    const of = Object.entries(pairs).filter(([, pair]) => pair.job === job);
    const side = (name) => costsOf(of.map(([, pair]) => runs.get(pair[name])));
    return [job, { ...qualityOf(opinions.filter((o) => o.job === job), loop.criteria(job)), old: side("old"), new: side("new") }];
  }));
  return { ...outcomeOf(jobs), jobs, opinions, warnings: warningsOf(loop, filed, pairs, runs, opinions) };
}

function refuseUnsound(loop, filed) {
  loop.refuseChangedLock();
  const first = filed.runs.find((run) => run.record.side === "new");
  if (first && Date.parse(loop.lock.at) > first.start) {
    throw new Refusal("E_LOCK_LATE", `locked at ${loop.lock.at}, after the new-side run ${first.id} started at ${first.record.start}`);
  }
  loop.refuseChangedSides();
  refuseLostMarks(loop);
  if (!loop.key.pairs[loop.round]) throw new Refusal("E_NO_PAIRS", `no pairs were drawn in round ${loop.round}`);
}

/** The runs named in the round's pairs, by id. */
function pairedRuns(pairs, filed) {
  const ids = Object.values(pairs).flatMap((pair) => [pair.old, pair.new]);
  const runs = new Map(filed.runs.map((run) => [run.id, run]));
  const lost = ids.filter((id) => !runs.get(id)?.record.valid);
  if (lost.length) {
    throw new Refusal("E_RUNS", `no longer valid: ${lost.map((id) => (runs.has(id) ? whyInvalid(runs.get(id)) : `${id}: no transcript`)).join("; ")}`);
  }
  return runs;
}

/** Each judge's first valid reply. */
function repliesOf(filed) {
  const missing = [], replies = {};
  for (const judge of JUDGES) {
    const heard = filed.judgesOf(judge);
    replies[judge] = heard.find((j) => j.record.valid)?.reply;
    if (!replies[judge]) missing.push(`judge ${judge}: ${heard.at(-1)?.record.why.join() ?? "no reply"}`);
  }
  if (missing.length) throw new Refusal("E_REPLY", missing.join("; "));
  return replies;
}

/** What one judge said of one pair, by side instead of by letter. */
function openBlind({ id, pair, judge, reply, criteria, runs }) {
  const said = reply.pairs.find((p) => p.pair === id), letters = lettersOf(pair, judge);
  const scores = { [letters.A]: said.scores.A, [letters.B]: said.scores.B };
  const weighted = (side) => sum(criteria.map((c) => c.weight * scores[side][c.id])) / sum(criteria.map((c) => c.weight));
  return {
    id, job: pair.job, judge, letters, scores,
    weighted: { old: weighted("old"), new: weighted("new") },
    winner: letters[said.winner] ?? "tie",
    reasons: said.reasons,
    wrong: said.wrong.map(({ in: letter, quote, why }) => {
      const side = letters[letter], isFound = collapse(runs.get(pair[side]).result).includes(collapse(quote));
      return { side, quote, why, isFound };
    }),
  };
}

function qualityOf(opinions, criteria) {
  const pairs = Object.fromEntries([...Map.groupBy(opinions, (o) => o.id)].map(([id, [first, second]]) =>
    [id, { judge1: first.winner, judge2: second.winner, to: first.winner === second.winner ? first.winner : "tie" }]));
  const won = (by) => Object.values(pairs).filter((pair) => pair.to === by).length;
  const meanOf = (side, figure) => round6(mean(opinions.map((o) => figure(o)[side])));
  const [meanOld, meanNew] = SIDES.map((side) => meanOf(side, (o) => o.weighted));
  return {
    holds: won("new") >= won("old") && !isAbove(meanOld - RULES.meanDrop, meanNew),
    pairsOld: won("old"), pairsNew: won("new"), ties: won("tie"), meanOld, meanNew,
    criteria: Object.fromEntries(criteria.map(({ id }) =>
      [id, Object.fromEntries(SIDES.map((side) => [side, round6(mean(opinions.map((o) => o.scores[side][id])))]))])),
    pairs,
  };
}

function costsOf(runs) {
  const records = runs.map((run) => run.record), middle = (figure) => round6(median(records.map(figure)));
  return {
    runs: records.map((r) => r.agentId),
    dollars: records.map((r) => r.total.dollars), median: middle((r) => r.total.dollars),
    coldDollars: records.map((r) => r.total.coldDollars), coldMedian: middle((r) => r.total.coldDollars),
    actions: middle((r) => r.total.actions), minutes: middle((r) => r.minutes),
    refusals: middle((r) => r.total.refusals), startingLoad: middle((r) => r.startingLoad),
  };
}

/** Rules 5 to 9. */
function outcomeOf({ seen, unseen }) {
  const isWithin = (job, factor) => !isAbove(job.new.coldMedian, factor * job.old.coldMedian);
  const gains = isWithin(seen, 1 - RULES.seenFall) && isAbove(seen.old.median, seen.new.median) && isWithin(unseen, RULES.unseenRise);
  const isCertain = isAbove(Math.min(...seen.old.coldDollars), Math.max(...seen.new.coldDollars));
  const gain = !gains ? "none" : isCertain ? "certain" : "probable";
  const scoresBetter = isAbove(seen.meanNew, seen.meanOld + RULES.betterBy);
  const isBetterAtSameCost = scoresBetter && seen.pairsNew > seen.pairsOld &&
    isWithin(seen, RULES.sameCostRise) && isWithin(unseen, RULES.sameCostRise);

  if (!seen.holds || !unseen.holds) return { outcome: "lost", title: null, gain, lostBy: "quality" };
  const offer = (title) => ({ outcome: "offer", title, gain, lostBy: null });
  if (gains) return offer(scoresBetter ? "better and cheaper" : "same quality, cheaper");
  if (isBetterAtSameCost) return offer("better, same cost");
  return { outcome: "no gain", title: null, gain, lostBy: null };
}

function warningsOf(loop, filed, pairs, runs, opinions) {
  const { model } = loop.info.runner;
  const ownModel = JUDGES.filter((judge) => filed.judgesOf(judge).find((j) => j.record.valid).record.models.includes(model));
  const reached = Object.values(pairs).map((pair) => runs.get(pair.new).record).filter((r) => r.touchedLive > 0);
  const odd = opinions.filter(({ winner, weighted }) =>
    winner !== "tie" && isAbove(weighted[SIDES.find((side) => side !== winner)], weighted[winner]));
  return [
    ...ownModel.map((judge) => `judge ${judge} is of the runner's model`),
    ...reached.map((r) => `run ${r.agentId} reached the live skill ${r.touchedLive} times`),
    ...odd.map((o) => `judge ${o.judge}, ${o.id}: the winner has the lower score`),
  ];
}

// The pages.

function outcomeLine({ outcome, title, gain, lostBy }) {
  return `OUTCOME ${outcome}${title ? ` — ${title} — gain ${gain}` : ""}${lostBy ? ` — by ${lostBy}` : ""}`;
}

const signed = (number, places) => fixed(number, places).replace(/^(?!-)/, "+");
const change = (old, now) => (old === 0 ? "n/a" : `${signed((now / old - 1) * 100, 1)} %`);
const short = (number) => String(Number(fixed(number, 1)));
const decimals = (number) => fixed(number, 2);
const tableRow = (cells) => `| ${cells.join(" | ")} |`;

function table(jobs) {
  const costs = [
    ["dollars", "median", decimals], ["cold dollars", "coldMedian", decimals], ["actions", "actions", short],
    ["minutes", "minutes", decimals], ["hook refusals", "refusals", short], ["starting load", "startingLoad", short],
  ].map(([name, figure, written]) => [name, ...JOBS.flatMap((job) => {
    const [old, now] = SIDES.map((side) => jobs[job][side][figure]);
    return [written(old), written(now), change(old, now)];
  })]);
  const each = (name, cells) => [name, ...JOBS.flatMap((job) => cells(jobs[job]))];
  return [
    "| | seen old | seen new | change | unseen old | unseen new | change |",
    "|---|---|---|---|---|---|---|",
    ...[
      ...costs,
      each("score of 10", (j) => [decimals(j.meanOld), decimals(j.meanNew), signed(j.meanNew - j.meanOld, 2)]),
      each("pairs won", (j) => [j.pairsOld, j.pairsNew, `ties ${j.ties}`]),
    ].map(tableRow),
  ];
}

function summaryPage(page, invalid) {
  const { runs, judges, dollars } = page.loopCost;
  return textOf([
    outcomeLine(page), "",
    ...(page.jobs ? [
      ...table(page.jobs), "",
      "DECIDED BY cold dollars; the dollars row decides one thing only, that the seen job's must fall.",
    ] : []),
    `LOOP COST $${decimals(dollars)} (${runs} runs, ${judges} judges, all rounds; the session's own reading and writing is not in it)`,
    ...SIDES.flatMap((side) => invalid[side]).map(({ id, record: r }) => `INVALID ${id} ${r.job} ${r.side}: ${r.why.join()}`),
    ...page.warnings.map((warning) => `WARNING ${warning}`),
  ]);
}

const unfinishedLine = ({ id, record, lastAction }) =>
  `UNFINISHED ${id} ${record.job}${record.job === "seen" ? `: last action ${lastAction ?? "none"}` : ""}`;

/** The seen job's reasons whole; of the unseen job the scores alone, or the next copy would be tuned to it. */
function nextRoundsWork({ jobs }, opinions) {
  const judged = ({ judge, letters, weighted, reasons, wrong }) => [
    `JUDGE ${judge} A = ${letters.A} ${decimals(weighted[letters.A])}, B = ${letters.B} ${decimals(weighted[letters.B])}`,
    reasons,
    ...wrong.map((w) => collapse(`WRONG ${w.side} "${w.quote}": ${w.why}${w.isFound ? "" : " (quote not found in the result)"}`)),
  ];
  return [
    ...Object.entries(jobs.seen.pairs).flatMap(([id, pair]) =>
      ["", `PAIR ${id} ${pair.to}`, ...opinions.filter((o) => o.id === id).flatMap(judged)]),
    "",
    "| criterion | old | new |", "|---|---|---|",
    ...Object.entries(jobs.unseen.criteria).map(([id, score]) => tableRow([id, decimals(score.old), decimals(score.new)])),
    "",
    `UNSEEN quality ${jobs.unseen.holds ? "" : "not "}held`,
  ];
}
