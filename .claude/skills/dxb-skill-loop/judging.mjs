// The blind comparison: the packets and briefs the judges get, and the form of their reply (contract §4.7, §5.6).
import { randomInt } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { Refusal, readText, sha256, writeText } from "./common.mjs";
import { JOBS, JUDGES, JUDGES_OF, SIDES } from "./rules.mjs";

const other = (side) => (side === "old" ? "new" : "old");
/** Which side a judge saw under each letter. */
export const lettersOf = (pair, judge) => ({ A: pair[`judge${judge}A`], B: other(pair[`judge${judge}A`]) });

const packetLine = (file, id, criteria) => `- ${id}: ${file} · criteria: ${criteria.map((c) => c.id).join(", ")}`;

/** The criteria a judge was told to score, by pair: read from its own brief, so a page changed since does not matter. */
export function criteriaNamed(loop, round, judge) {
  const file = loop.judgeFile(round, judge);
  const lines = existsSync(file) ? [...readText(file).matchAll(/^- (p\d+): .* · criteria: (.+)$/gm)] : [];
  return new Map(lines.map(([, id, criteria]) => [id, criteria.split(", ")]));
}

const isText = (value) => typeof value === "string" && value.trim() !== "";

/** Whether the names said are the wanted ones, each once, letter for letter, in any order. */
const areExactly = (said, wanted) => said.length === wanted.length && wanted.every((name) => said.includes(name));

function areScores(scores, criteria) {
  return scores && typeof scores === "object" && areExactly(Object.keys(scores), criteria) &&
    Object.values(scores).every((score) => typeof score === "number" && score >= 0 && score <= 10);
}

const isWrong = (item) => ["A", "B"].includes(item?.in) && isText(item.quote) && typeof item.why === "string";

const isJudged = (pair, criteria) => areScores(pair.scores?.A, criteria) && areScores(pair.scores?.B, criteria) &&
  ["A", "B", "tie"].includes(pair.winner) && Array.isArray(pair.wrong) && pair.wrong.every(isWrong) && isText(pair.reasons);

/** The parsed reply, or the reason it is none: `json` or `form`. `criteria` is a map from pair to criterion ids. */
export function faultOfReply(text, criteria) {
  let reply;
  try {
    reply = JSON.parse(text);
  } catch {
    return { reason: "json" };
  }
  const pairs = Array.isArray(reply?.pairs) ? reply.pairs : [];
  const isValid = criteria.size > 0 && areExactly(pairs.map((p) => p?.pair), [...criteria.keys()]) && typeof reply.closing === "string" && pairs.every((p) => isJudged(p, criteria.get(p.pair)));
  return isValid ? { reply } : { reason: "form" };
}

/** The packets of drawn pairs as they follow from the pages, the results by run id and the letters. */
const packetsOf = (loop, pairs, results) => Object.entries(pairs).flatMap(([id, pair]) => JUDGES_OF[pair.job].map((judge) => {
  const letters = lettersOf(pair, judge), resultOf = (letter) => results.get(pair[letters[letter]]);
  const text = ["=== JOB ===", loop.jobText(pair.job), "=== MEASURE ===", loop.criteriaText(pair.job),
    "=== A ===", resultOf("A"), "=== B ===", resultOf("B"), "=== END ===", ""].join("\n");
  return { judge, id, job: pair.job, name: `${id}.md`, text };
}));

/** Draws the round's pairs, writes every judge's folder and seals both in the key. */
export function drawPairs(loop, runs, template) {
  const { round } = loop, pairs = {}, results = new Map();
  for (const job of JOBS) {
    runs[job].old.forEach((old, i) => {
      const fresh = runs[job].new[i], [first, second] = JUDGES_OF[job], firstA = randomInt(2) ? "old" : "new";
      for (const run of [old, fresh]) results.set(run.id, run.result);
      pairs[`p${Object.keys(pairs).length + 1}`] = {
        job, old: old.id, new: fresh.id, oldResult: sha256(old.result), newResult: sha256(fresh.result),
        [`judge${first}A`]: firstA, [`judge${second}A`]: other(firstA),
      };
    });
  }
  const packets = packetsOf(loop, pairs, results);
  // A job's two judges get the same texts: the first one's show every leak.
  loop.refuseLeaks(packets.filter((p) => p.judge === JUDGES_OF[p.job][0]).map(({ id, text }) => [id, text]));

  loop.key.judges[round] = Object.fromEntries(JUDGES.map((judge) => {
    const own = packets.filter((p) => p.judge === judge);
    const list = own.map((p) => packetLine(loop.judgeFile(round, judge, p.name), p.id, loop.criteria(p.job))).join("\n");
    const given = [{ name: "brief.md", text: template.replace("{{PACKETS}}", () => list) }, ...own];
    for (const { name, text } of given) writeText(loop.judgeFile(round, judge, name), text);
    return [judge, Object.fromEntries(given.map(({ name, text }) => [name, sha256(text)]))];
  }));
  loop.key.pairs[round] = pairs;
  loop.saveKey();
}

/** A verdict rests on what the judges saw: refuses when the results, the packets or the letters are no longer that. */
export function refuseChangedJudged(loop, runs) {
  const { round } = loop, pairs = loop.key.pairs[round];
  const isAsGiven = (judge, name, sum) => {
    const file = loop.judgeFile(round, judge, name);
    return existsSync(file) && sha256(readFileSync(file)) === sum;
  };
  const results = Object.values(pairs).flatMap((pair) => SIDES.map((side) => ({ id: pair[side], sum: pair[`${side}Result`] })))
    .filter(({ id, sum }) => sha256(runs.get(id)?.result ?? "") !== sum).map(({ id }) => id);
  const given = Object.entries(loop.key.judges[round] ?? {}).flatMap(([judge, files]) =>
    Object.entries(files).map(([name, sum]) => ({ judge, name, sum })));
  const packets = packetsOf(loop, pairs, new Map([...runs].map(([id, run]) => [id, run.result])))
    .map(({ judge, name, text }) => ({ judge, name, sum: sha256(text) }));
  const files = [...given, ...packets].filter(({ judge, name, sum }) => !isAsGiven(judge, name, sum))
    .map(({ judge, name }) => `judges/${round}/${judge}/${name}`);
  const changed = [...new Set([...results, ...files])];
  if (changed.length) throw new Refusal("E_JUDGED_CHANGED", `${changed.join(", ")}: not what the judges were given; \`close\` the loop`);
}
