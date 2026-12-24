// The blind comparison: the packets and briefs the judges get, and the form of their reply (contract §4.7, §5.6).
import { randomInt } from "node:crypto";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { Refusal, readText, writeText } from "./common.mjs";
import { JOBS, JUDGES } from "./rules.mjs";
import { promptFor } from "./workspace.mjs";

export const judgeBriefFile = (loop, round, judge) => loop.path("judges", String(round), String(judge), "brief.md");

const other = (side) => (side === "old" ? "new" : "old");
/** Which side a judge saw under each letter. */
export const lettersOf = (pair, judge) => ({ A: pair[`judge${judge}A`], B: other(pair[`judge${judge}A`]) });

const packetLine = (file, id, criteria) => `- ${id}: ${file} · criteria: ${criteria.map((c) => c.id).join(", ")}`;

/** The criteria a judge was told to score, by pair: read from its own brief, so a page changed since does not matter. */
export function criteriaNamed(loop, round, judge) {
  const file = judgeBriefFile(loop, round, judge);
  const lines = existsSync(file) ? [...readText(file).matchAll(/^- (p\d+): .* · criteria: (.+)$/gm)] : [];
  return new Map(lines.map(([, id, criteria]) => [id, criteria.split(", ")]));
}

const isText = (value) => typeof value === "string" && value.trim() !== "";

function areScores(scores, criteria) {
  return scores && typeof scores === "object" && Object.keys(scores).sort().join() === [...criteria].sort().join() &&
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
  const isWhole = pairs.map((p) => p?.pair).sort().join() === [...criteria.keys()].sort().join();
  const isValid = isWhole && typeof reply.closing === "string" && pairs.every((p) => isJudged(p, criteria.get(p.pair)));
  return isValid ? { reply } : { reason: "form" };
}

/** Draws the round's pairs, writes both judges' folders and returns their prompts. */
export function drawPairs(loop, runs, template) {
  const pairs = {}, texts = {};
  for (const job of JOBS) {
    runs[job].old.forEach((old, i) => {
      const id = `p${Object.keys(pairs).length + 1}`, judge1A = randomInt(2) ? "old" : "new";
      pairs[id] = { job, old: old.id, new: runs[job].new[i].id, judge1A, judge2A: other(judge1A) };
      texts[id] = { old: old.result, new: runs[job].new[i].result };
    });
  }
  const packets = JUDGES.flatMap((judge) => Object.entries(pairs).map(([id, pair]) => {
    const letters = lettersOf(pair, judge);
    const text = ["=== JOB ===", loop.jobText(pair.job), "=== MEASURE ===", loop.criteriaText(pair.job),
      "=== A ===", texts[id][letters.A], "=== B ===", texts[id][letters.B], "=== END ===", ""].join("\n");
    return { judge, id, job: pair.job, text, file: join(dirname(judgeBriefFile(loop, loop.round, judge)), `${id}.md`) };
  }));
  // Both judges' packets hold the same texts: the first judge's show every leak.
  const leaks = packets.filter((p) => p.judge === 1).map(({ id, text }) => [id, loop.leaksIn(text)]).filter(([, words]) => words.length);
  if (leaks.length) throw new Refusal("E_LEAK", leaks.map(([id, words]) => `${id}: ${words.join(", ")}`).join("; "));

  for (const { file, text } of packets) writeText(file, text);
  for (const judge of JUDGES) {
    const list = packets.filter((p) => p.judge === judge).map((p) => packetLine(p.file, p.id, loop.criteria(p.job))).join("\n");
    writeText(judgeBriefFile(loop, loop.round, judge), template.replace("{{PACKETS}}", () => list));
  }
  loop.key.pairs[loop.round] = pairs;
  loop.saveKey();
  return JUDGES.map((judge) => promptFor(judgeBriefFile(loop, loop.round, judge)));
}
