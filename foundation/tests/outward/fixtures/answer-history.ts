import { deepStrictEqual, strictEqual } from "node:assert/strict";
import type { Scene } from "../../birth/fixtures/scene.ts";
import type { Delivery, Proposal } from "./delivery.ts";

// Each fixture names its own events in the order it caused them. The only
// values taken from the answer records are the database-assigned timestamps.
export const choice = { of: "choice", about: "Choose", picked: 2, offered: [1, 2], words: null };
export const releaseAnswer = (q: Proposal, approved = true, words: string | null = approved ? null : "Revise") =>
  ({ of: "release", request: q.request, artifact: q.artifact, approved, words });
export const clientAnswer = (q: Proposal, approved: boolean) =>
  ({ of: "approval", about: "Review", artifact: q.artifact, approved, unread: !approved, words: null });
export const deliveryAnswer = (d: Delivery, allowed: boolean) =>
  ({ of: "delivery.screen", artifact: d.artifact, allowed, words: allowed ? "Clear" : "Revise" });

type Answer = { of: string; [key: string]: unknown };
type Snapshot = {
  number: number; replaces: number | null; closes: boolean; headline: string;
  content: { answers: Answer[]; more: number };
};

// Walk from the newest snapshot towards the original. The desk numbers
// need not be consecutive. The counts including omitted answers must be.
export function checkSnapshots(rows: Snapshot[], expected: Answer[], omissions: number[]) {
  strictEqual(rows.length, expected.length, "one snapshot per answer");
  strictEqual(omissions.length, expected.length);
  for (const [index, row] of rows.entries()) {
    const total = expected.length - index;
    const more = omissions[total - 1];
    strictEqual(row.replaces, rows[index + 1]?.number ?? null, "previous answer number");
    strictEqual(row.closes, false);
    strictEqual(row.content.more + row.content.answers.length, total, "answer count including omissions");
    deepStrictEqual(row.content, { more, answers: expected.slice(more, total).reverse() });
    const clients = expected.slice(0, total).filter(a => a.of === "approval").length;
    strictEqual(row.headline, "Answered by the CEO: " + (total - clients) + (clients ? ", by the client: " + clients : ""));
  }
}

// Resolve the precise timestamp directly by the event's source key. No
// ordering or selection of the expected answers comes from these lookups.
const timestamps: Record<string, [string, string, string]> = {
  choice: ["ask", "decided_at", "os.choices where ask_id=$1"],
  screen: ["screening", "decided_at", "os.screening_answers where screening_id=$1"],
  release: ["request", "decided_at", "os.releases where request_id=$1"],
  approval: ["ask", "given_at", "os.approvals where ask_id=$1"],
  verdict: ["verdict", "given_at", "os.verdicts where number=$1"],
};

export async function answerHistory(w: Scene, job: string, answers: Answer[], omissions = answers.map(() => 0)) {
  const { rows: events } = await w.reader.query(`select type,payload from os.events where job_id=$1
    and (type like '%.answered' or type='verdict.given') order by id`, [job]);
  strictEqual(events.length, answers.length, "fixture answer events");
  const expected: Answer[] = [];
  for (const [i, answer] of answers.entries()) {
    const kind = answer.of === "delivery.screen" ? "screen" : answer.of;
    const event = events[i];
    strictEqual(event.type, kind === "verdict" ? "verdict.given" : kind + ".answered");
    const [key, column, source] = timestamps[kind];
    const { rows } = await w.reader.query(`select to_char(${column} at time zone 'UTC',
      'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as stamp from ${source}`, [event.payload[key]]);
    strictEqual(rows.length, 1);
    expected.push({ ...answer, at: rows[0].stamp });
  }
  const { rows } = await w.reader.query<Snapshot>(`select number,replaces,closes,headline,body::jsonb content
    from os.desk_entries where job_id=$1 and kind='answer' order by number desc`, [job]);
  checkSnapshots(rows, expected, omissions);
  return { rows, expected };
}
