// The id of an offer (contract §4.9): it changes when anything the offer rests on does, and with nothing else.
import { basename } from "node:path";
import { sha256, textOf } from "./common.mjs";
import { JOBS, JUDGES, SIDES } from "./rules.mjs";

export function offerId(loop, filed, { outcome, title }) {
  const { key, round } = loop, sealed = loop.lock.files;
  const runs = new Map(filed.runs.map((run) => [run.id, run.record.total]));
  const filesOfSide = (name, token) => Object.entries(key.sides[token].files).sort(byName)
    .map(([path, { sha256: sum, x }]) => [name, path, sum, x ? "x" : "-"]);
  const rows = [
    ["offer", 1],
    ["skill", loop.info.skill],
    ["loop", basename(loop.folder)],
    ["round", round],
    ...filesOfSide("old", loop.oldToken),
    ...filesOfSide("copy", loop.copyToken),
    ...JOBS.map((job) => ["job", job, key.jobs[job]]),
    ...JOBS.map((job) => ["criteria", job, sealed[`jobs/${job}/criteria.md`]]),
    ...JUDGES.flatMap((judge) => Object.entries(key.judges[round][judge]).sort(byName)
      .map(([file, sum]) => ["judged", `${judge}/${file}`, sum])),
    ...Object.entries(key.pairs[round]).sort(byName).flatMap(([id, pair]) => SIDES.map((side) => {
      const { dollars, coldDollars } = runs.get(pair[side]);
      return ["run", id, side, pair[side], pair[`${side}Result`], dollars.toFixed(6), coldDollars.toFixed(6)];
    })),
    ...JUDGES.map((judge) => ["reply", judge, filed.replyOf(judge).id, sha256(filed.replyOf(judge).replyText)]),
    ["outcome", outcome, title],
  ];
  return sha256(textOf(rows.map((fields) => fields.join("\t")))).slice(0, 16);
}

/** By UTF-16 code units, as `sort()` orders strings. */
const byName = ([a], [b]) => (a < b ? -1 : a > b ? 1 : 0);
