// The two pages of a verdict (contract §5.7): `verdict.md`, told and kept, and `next.md`, the next round's work list.
import { collapse, fixed, textOf } from "./common.mjs";
import { JOBS, JUDGES_OF, SIDES } from "./rules.mjs";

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

/** `verdict.md`. `invalid` holds the invalid runs of the old side and of the round's copy. */
export function summaryPage(page, invalid) {
  const { runs, judges, dollars } = page.loopCost;
  return textOf([
    outcomeLine(page), "",
    ...(page.jobs ? [
      ...table(page.jobs), "",
      "DECIDED BY cold dollars; the dollars row decides one thing only, that the seen job's must fall.",
      `PAIR p1 ${SIDES.map((side) => `${side} ${page.jobs.seen[side].runs[0]}`).join(" ")}`,
    ] : []),
    ...(page.offer ? [`OFFER ${page.offer}`] : []),
    `LOOP COST $${decimals(dollars)} (${runs} runs, ${judges} judges, all rounds; the session's own reading and writing is not in it)`,
    ...SIDES.flatMap((side) => invalid[side]).map(({ id, record: r }) => `INVALID ${id} ${r.job} ${r.side}: ${r.why.join()}`),
    ...page.warnings.map((warning) => `WARNING ${warning}`),
  ]);
}

/** `next.md`: of a round lost by unfinished runs which they are, else what the judges found. */
export function nextPage(page, { lost, opinions }) {
  const work = lost.length ? lost.map(unfinishedLine) : judgedWork(page, opinions);
  return textOf([`# Round ${page.round + 1}: work list`, outcomeLine(page), ...work]);
}

const unfinishedLine = ({ id, record, lastAction }) =>
  `UNFINISHED ${id} ${record.job}${record.job === "seen" ? `: last action ${lastAction ?? "none"}` : ""}`;

/** The seen job's reasons whole; of the unseen job the scores alone, or the next copy would be tuned to it. */
function judgedWork({ jobs }, opinions) {
  const judged = ({ judge, letters, weighted, reasons, wrong }) => [
    `JUDGE ${judge} A = ${letters.A} ${decimals(weighted[letters.A])}, B = ${letters.B} ${decimals(weighted[letters.B])}`,
    reasons,
    ...wrong.map((w) => collapse(`WRONG ${w.side} "${w.quote}": ${w.why}${w.isFound ? "" : " (quote not found in the result)"}`)),
  ];
  const closings = JUDGES_OF.seen.map((judge) => [judge, collapse(opinions.find((o) => o.judge === judge).closing)]);
  return [
    ...Object.entries(jobs.seen.pairs).flatMap(([id, pair]) =>
      ["", `PAIR ${id} ${pair.to}`, ...opinions.filter((o) => o.id === id).flatMap(judged)]),
    "",
    ...closings.filter(([, closing]) => closing).map(([judge, closing]) => `CLOSING ${judge} ${closing}`),
    "",
    "| criterion | old | new |", "|---|---|---|",
    ...Object.entries(jobs.unseen.criteria).map(([id, score]) => tableRow([id, decimals(score.old), decimals(score.new)])),
    "",
    `UNSEEN quality ${jobs.unseen.holds ? "" : "not "}held`,
  ];
}
