// The verdict of a round (contract §5.7, §6): what the numbers and the judges say.
import { isDeepStrictEqual } from "node:util";
import { Refusal, collapse, fixed, median, readJson, round6, writeJson, writeText } from "./common.mjs";
import { millionths, weightedMean } from "./exact.mjs";
import { whyInvalid } from "./filing.mjs";
import { lettersOf, refuseChangedJudged } from "./judging.mjs";
import { refuseLostMarks } from "./marks.mjs";
import { offerId } from "./offer.mjs";
import { nextPage, summaryPage } from "./pages.mjs";
import { JOBS, JUDGES, JUDGES_OF, RULES, SIDES } from "./rules.mjs";

/** Computes the round's verdict: `{ page }` as `verdict.json` holds it, with the texts of the two pages beside it. */
export function decide(loop, filed, now) {
  const lost = filed.losingRuns;
  const { opinions, ...verdict } = lost.length ? LOST_BY_UNFINISHED : compare(loop, filed);
  const invalid = { old: filed.invalidRuns(loop.oldToken), new: filed.invalidRuns(loop.copyToken) };
  const page = {
    skill: loop.info.skill, round: loop.round, at: now.toISOString(),
    outcome: verdict.outcome, title: verdict.title, gain: verdict.gain, lostBy: verdict.lostBy,
    offer: verdict.outcome === "offer" ? offerId(loop, filed, verdict) : null,
    jobs: verdict.jobs,
    invalid: Object.fromEntries(Object.entries(invalid)
      .map(([side, runs]) => [side, runs.map(({ id, record }) => ({ agentId: id, why: record.why }))])),
    warnings: verdict.warnings,
    loopCost: { runs: filed.runs.length, judges: filed.judges.length, dollars: filed.dollars },
    rules: RULES,
  };
  return { page, summary: summaryPage(page, invalid), next: nextPage(page, { lost, opinions }) };
}

/** Writes a verdict into `rounds/<n>/` and returns what is printed. */
export function writeVerdict(loop, { page, summary, next }) {
  writeJson(loop.roundPath("verdict.json"), page);
  writeText(loop.roundPath("verdict.md"), summary);
  writeText(loop.roundPath("next.md"), next);
  return summary;
}

/** Whether the stored verdict still says what the records say, the time apart. Returns what is printed. */
export function checkVerdict(loop, { page }) {
  const stored = readJson(loop.roundPath("verdict.json"));
  const differing = [...new Set([...Object.keys(page), ...Object.keys(stored)])]
    .filter((field) => field !== "at" && !isDeepStrictEqual(stored[field], page[field]));
  if (differing.length) throw new Refusal("E_VERDICT_DIFFERS", `${differing.join(", ")}: not what the records say now; run \`verdict\` again`);
  return `SAME ${page.offer ?? page.outcome}\n`;
}

/** Rule 2: no pair, score or median is computed. */
const LOST_BY_UNFINISHED = { outcome: "lost", title: null, gain: "none", lostBy: "unfinished runs", jobs: null, warnings: [] };

// The comparison.

function compare(loop, filed) {
  refuseUnsound(loop, filed);
  const pairs = loop.key.pairs[loop.round], runs = pairedRuns(pairs, filed);
  refuseChangedJudged(loop, runs);
  const replies = repliesOf(filed);
  const opinions = Object.entries(pairs).flatMap(([id, pair]) => JUDGES_OF[pair.job].map((judge) =>
    openBlind({ id, pair, judge, reply: replies[judge], criteria: loop.criteria(pair.job), runs })));
  const jobs = Object.fromEntries(JOBS.map((job) => {
    const of = Object.entries(pairs).filter(([, pair]) => pair.job === job);
    const side = (name) => costsOf(of.map(([, pair]) => runs.get(pair[name])));
    return [job, { ...qualityOf(opinions.filter((o) => o.job === job), loop.criteria(job)), old: side("old"), new: side("new") }];
  }));
  const verdict = { ...outcomeOf(jobs), jobs, opinions };
  return { ...verdict, warnings: warningsOf(verdict, { loop, filed, pairs, runs }) };
}

function refuseUnsound(loop, filed) {
  loop.refuseChangedLock();
  const [first] = filed.runs;
  if (first && Date.parse(loop.lock.at) > first.start) {
    throw new Refusal("E_LOCK_LATE", `locked at ${loop.lock.at}, after the run ${first.id} started at ${first.record.start}`);
  }
  loop.refuseChangedJobs();
  loop.refuseChangedSides();
  refuseLostMarks(loop);
  filed.refuseChangedOldRuns();
  if (!loop.key.pairs[loop.round]) throw new Refusal("E_NO_PAIRS", `no pairs were drawn in round ${loop.round}`);
}

/** The runs named in the round's pairs, by id; the old ones were looked at before. */
function pairedRuns(pairs, filed) {
  const named = filed.runs.filter((run) => Object.values(pairs).some((pair) => pair.old === run.id || pair.new === run.id));
  const runs = new Map(named.map((run) => [run.id, run]));
  const lost = Object.values(pairs).map((pair) => pair.new).filter((id) => !runs.get(id)?.record.valid);
  if (lost.length) {
    throw new Refusal("E_RUNS", `no longer valid: ${lost.map((id) => (runs.has(id) ? whyInvalid(runs.get(id)) : `${id}: no transcript`)).join("; ")}`);
  }
  return runs;
}

/** Each judge's first valid reply. */
function repliesOf(filed) {
  const missing = [], replies = {};
  for (const judge of JUDGES) {
    replies[judge] = filed.replyOf(judge)?.reply;
    if (!replies[judge]) missing.push(`judge ${judge}: ${filed.judgesOf(judge).at(-1)?.record.why.join() ?? "no reply"}`);
  }
  if (missing.length) throw new Refusal("E_REPLY", missing.join("; "));
  return replies;
}

/** What one judge said of one pair, by side instead of by letter. */
function openBlind({ id, pair, judge, reply, criteria, runs }) {
  const said = reply.pairs.find((p) => p.pair === id), letters = lettersOf(pair, judge);
  const scores = { [letters.A]: said.scores.A, [letters.B]: said.scores.B };
  return {
    id, job: pair.job, judge, letters, scores,
    weighted: Object.fromEntries(SIDES.map((side) => [side, scoreOf([scores[side]], criteria)])),
    winner: letters[said.winner] ?? "tie",
    reasons: said.reasons, closing: reply.closing,
    wrong: said.wrong.map(({ in: letter, quote, why }) => {
      const side = letters[letter], isFound = collapse(runs.get(pair[side]).result).includes(collapse(quote));
      return { side, quote, why, isFound };
    }),
  };
}

/** The weighted score of one result, or the mean of several, by the criteria of the job. */
const scoreOf = (results, criteria) => weightedMean(results.flatMap((scores) => criteria.map((c) => [c.weight, scores[c.id]])));

function qualityOf(opinions, criteria) {
  const pairs = Object.fromEntries([...Map.groupBy(opinions, (o) => o.id)].map(([id, [first, second]]) => [id, {
    [`judge${first.judge}`]: first.winner, [`judge${second.judge}`]: second.winner,
    to: first.winner === second.winner ? first.winner : "tie",
  }]));
  const won = (by) => Object.values(pairs).filter((pair) => pair.to === by).length;
  const meanOf = (side, by) => scoreOf(opinions.map((o) => o.scores[side]), by);
  const [meanOld, meanNew] = SIDES.map((side) => meanOf(side, criteria));
  return {
    holds: won("new") >= won("old") && millionths(meanNew) >= millionths(meanOld) - millionths(RULES.meanDrop),
    pairsOld: won("old"), pairsNew: won("new"), ties: won("tie"), meanOld, meanNew,
    criteria: Object.fromEntries(criteria.map((criterion) =>
      [criterion.id, Object.fromEntries(SIDES.map((side) => [side, meanOf(side, [criterion])]))])),
    pairs,
  };
}

function costsOf(runs) {
  const records = runs.map((run) => run.record), middle = (figure) => round6(median(records.map(figure)));
  // Of two runs the middle is their mean, half a micro-dollar rounded up.
  const middleCost = (figure) => Math.round(median(records.map((r) => millionths(figure(r))))) / 1e6;
  return {
    runs: records.map((r) => r.agentId),
    dollars: records.map((r) => r.total.dollars), median: middleCost((r) => r.total.dollars),
    coldDollars: records.map((r) => r.total.coldDollars), coldMedian: middleCost((r) => r.total.coldDollars),
    actions: middle((r) => r.total.actions), minutes: middle((r) => r.minutes),
    refusals: middle((r) => r.total.refusals), startingLoad: middle((r) => r.startingLoad),
  };
}

/** Whether a cost stands at or below a limit of the rules, `factor × old`, in whole micro-dollars, a half rounded up. */
function isWithin(cost, factor, old) {
  return millionths(cost) <= Math.floor((Math.round(100 * factor) * millionths(old) + 50) / 100);
}

/** Rules 5 to 9. */
function outcomeOf({ seen, unseen }) {
  const isColdWithin = (job, factor) => isWithin(job.new.coldMedian, factor, job.old.coldMedian);
  const measured = (side) => millionths(seen[side].coldMedian) + millionths(unseen[side].coldMedian);
  const gains = isColdWithin(seen, 1 - RULES.seenFall) && seen.new.median < seen.old.median &&
    isColdWithin(unseen, RULES.unseenRise) && measured("new") < measured("old");
  const isCertain = Math.max(...seen.new.coldDollars) < Math.min(...seen.old.coldDollars);
  const gain = !gains ? "none" : isCertain ? "certain" : "probable";
  const scoresBetter = millionths(seen.meanNew) > millionths(seen.meanOld) + millionths(RULES.betterBy);
  const isBetterAtSameCost = scoresBetter && seen.pairsNew > seen.pairsOld &&
    isColdWithin(seen, RULES.sameCostRise) && isColdWithin(unseen, RULES.sameCostRise);

  if (!seen.holds || !unseen.holds) return { outcome: "lost", title: null, gain, lostBy: "quality" };
  const offer = (title) => ({ outcome: "offer", title, gain, lostBy: null });
  if (gains) return offer(scoresBetter ? "better and cheaper" : "same quality, cheaper");
  if (isBetterAtSameCost) return offer("better, same cost");
  return { outcome: "no gain", title: null, gain, lostBy: null };
}

function warningsOf({ outcome, jobs, opinions }, { loop, filed, pairs, runs }) {
  const { model } = loop.info.runner;
  const ownModel = JUDGES.filter((judge) => filed.replyOf(judge).record.models.includes(model));
  const reached = Object.values(pairs).map((pair) => runs.get(pair.new).record).filter((r) => r.touchedLive > 0);
  const odd = opinions.filter(({ winner, weighted }) => winner !== "tie" && weighted[winner] < Math.max(weighted.old, weighted.new));
  const dearer = outcome !== "offer" ? []
    : JOBS.filter((job) => !isWithin(jobs[job].new.median, RULES.rawRiseWarns, jobs[job].old.median));
  return [
    ...ownModel.map((judge) => `judge ${judge} is of the runner's model`),
    ...reached.map((r) => `run ${r.agentId} reached the live skill ${r.touchedLive} times`),
    ...odd.map((o) => `judge ${o.judge}, ${o.id}: the winner has the lower score`),
    ...dearer.map((job) => `${job}: the dollars row rose by more than ${fixed((RULES.rawRiseWarns - 1) * 100, 0)} %, ` +
      `${fixed(jobs[job].old.median, 2)} to ${fixed(jobs[job].new.median, 2)}; the cold dollars row did not`),
  ];
}
