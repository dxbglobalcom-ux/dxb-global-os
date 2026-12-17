import { expect } from "vitest";
import { refusal, rejected, risky, rpc, watch } from "../../artifacts/fixtures/world.ts";
import type { Row, Scene } from "../../birth/fixtures/scene.ts";
import type { Answer } from "../../identity/fixtures/the-platform.ts";
import { call, one, scalar } from "../../runs/fixtures/stage.ts";
import type { Proposal } from "./delivery.ts";

const extra = ["action_requests", "outbox", "action_voids", "releases", "delivery_receipts",
  "delivery_reads", "delivery_faults", "delivery_accounts", "program_executions", "job_completions"];
const statement = "select " + extra.map(table =>
  "(select md5(string_agg(h,'' order by h)) from (select md5(to_jsonb(t)::text) h from os." + table +
  " t) s) as " + table).join(", ");

// Includes all jobs, run accounting, events, alerts, protected answers,
// realtime looks and the independent LISTEN connection, even on a failed RPC.
export async function observed(w: Scene) {
  return { ...await watch(w), ...await one(w.reader, statement), wakes: w.wakes.slice() };
}

export async function unchanged<T>(w: Scene, act: () => Promise<T>) {
  const prior = await observed(w);
  try { return await act(); }
  finally { expect(await observed(w)).toEqual(prior); }
}

export async function deny(w: Scene, q: ReturnType<typeof call>, rule: string, c = w.engine) {
  const door = /os\.(\w+)\(/.exec(q[0])![1];
  const fields = await unchanged(w, () => rejected(c, q));
  refusal(door, rule, fields);
}

export const answer = (q: Pick<Proposal, "request" | "actionHash">, approve = true, words: string | null = null) =>
  ({ request: q.request, action_hash: q.actionHash, approve, words });

export function refused(reply: Answer, rule: string) {
  expect(reply.status).toBe(rule === "42501" ? 403 : 400);
  refusal("action_decide", rule, reply.body as Row);
  expect(JSON.stringify(reply.body).includes(risky)).toBe(false);
}

export async function decline(w: Scene, args: Row, rule: string) {
  refused(await unchanged(w, () => rpc("action_decide", args)), rule);
}

export async function dispatch(w: Scene, job: string, request: string) {
  await w.owner.query("begin");
  try {
    await one(w.owner, "select id from os.jobs where id=$1 for no key update", [job]);
    return await scalar(w.owner, "fn_action_eligibility", request, "dispatch");
  } finally { await w.owner.query("rollback"); }
}

export async function events(w: Scene, job: string) {
  return (await w.reader.query(`select e.type,e.actor_id,e.payload->>'request' request,a.id is not null alert
    from os.events e left join os.alerts a on a.event_id=e.id where e.job_id=$1
      and e.type in ('action.requested','release.answered','outbox.queued','action.voided') order by e.id`, [job])).rows;
}
