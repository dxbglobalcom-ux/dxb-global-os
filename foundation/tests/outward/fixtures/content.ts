import { expect } from "vitest";
import { check, end, rpc } from "../../artifacts/fixtures/world.ts";
import { mail, opening, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { writeRuling } from "../../halal/fixtures/rulings.ts";
import { call, one } from "../../runs/fixtures/stage.ts";
import { deny, unchanged } from "./authority.ts";
import { binary, readyDelivery, request, sweep, type Delivery } from "./delivery.ts";

export type Query = ReturnType<typeof call>;
export type Report = { answer?: "clear" | "refuse" | "doubt"; ruling?: string; about?: string; quote?: string };
export const doubt = { answer: "doubt", about: "Inspect this version" } as const;

export function content(test: Step, label: string, work: (w: Scene) => Promise<void>) {
  check(test, label, async w => {
    try { await work(w); }
    finally {
      await w.owner.query("rollback");
      await w.engine.query("rollback");
      // The next order expects the standing synthetic ruling alone.
      const current = await w.owner.query("select key,version from os.fn_rulings_in_force() where key<>'zunex'");
      for (const { key, version } of current.rows) await writeRuling(w.owner, key, [], { base: version, withdraws: true });
    }
  });
}

export const read = (d: Delivery) => binary("rulings_read", [d.readRun, d.artifact], d.files);
export const report = (d: Delivery, at: string, proposal: Report = {}) => binary("screen_report",
  [d.readRun, proposal.answer ?? "clear", at, proposal.ruling ?? null, proposal.about ?? null,
    proposal.quote ?? null, d.artifact], d.files);
export const fault = (d: Delivery, reason = "missing") => call("delivery_unreadable", d.readRun, d.artifact, reason);
export const current = async (w: Scene) => (await one(w.reader, "select max(number) at from os.rulings")).at as string;
export const submit = (d: Delivery) => call("action_request", d.run, "sample", d.artifact, d.previous, d.slice);

export async function bind(w: Scene, d: Delivery, mark?: { key: string; hit: boolean }) {
  const at = await current(w);
  const { rows } = await w.engine.query(...read(d));
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.every(row => row.ruling_at === at)).toBe(true);
  if (mark) expect(rows.filter(row => row.key === mark.key).map(row => row.marked)).toEqual([mark.hit]);
  expect(await one(w.reader, `select b.job_id,b.part_id,b.artifact,b.manifest_hash,b.ruling_at,b.ordinal>0 ordered
    from os.delivery_reads b where b.run_id=$1`, [d.readRun])).toEqual({
    job_id: d.job, part_id: d.reader, artifact: d.artifact, manifest_hash: d.hash, ruling_at: at, ordered: true,
  });
  return at;
}

export async function record(w: Scene, d: Delivery, at: string, proposal: Report = {},
  result: "asked" | "passed" | "refused" = "passed") {
  const query = report(d, at, proposal);
  expect(Object.values(await one(w.engine, ...query))).toEqual([result]);
  const row = await one(w.reader, `select s.id,s.job_id,s.part_id,s.artifact,s.manifest_hash,s.answer,s.subject,
    s.ruling_at,p.agent_id,s.about is not distinct from $2 as same_line,s.quote is not distinct from $3 as same_quote
    from os.screenings s join os.principals p on p.id=s.screened_by where s.run_id=$1`,
  [d.readRun, proposal.about ?? null, proposal.quote ?? null]);
  expect(row).toEqual({ id: expect.any(String), job_id: d.job, part_id: d.reader, artifact: d.artifact,
    manifest_hash: d.hash, answer: result, subject: "delivery", ruling_at: at, agent_id: w.otherAgent,
    same_line: true, same_quote: true });
  const events = await w.reader.query(`select e.type,e.actor_id=s.screened_by actor,e.payload->>'screening'=s.id::text linked,
    a.id is not null alert from os.events e join os.screenings s on s.run_id=e.run_id
    left join os.alerts a on a.event_id=e.id where s.run_id=$1 and e.type in ('screen.refused','screen.asked')`, [d.readRun]);
  expect(events.rows).toEqual(result === "passed" ? [] : [
    { type: "screen." + result, actor: true, linked: true, alert: result === "asked" },
  ]);
  if (result === "asked") {
    await status(w, d.job, "waiting", "ruling");
    expect(await one(w.reader, `select e.payload->>'screening' screening from os.jobs j
      join os.events e on e.id=j.status_event_id where j.id=$1`, [d.job])).toEqual({ screening: row.id });
  } else await status(w, d.job, "working");
  expect(Object.values(await unchanged(w, () => one(w.engine, ...query)))).toEqual([result]);
  return row.id as string;
}

export async function answer(w: Scene, d: Delivery, screening: string, allow: boolean) {
  const call = () => rpc("screen_decide", { screening, allow, words: allow ? "Clear" : "Revise" });
  const result = { status: 200, body: allow ? "allowed" : "refused" };
  expect(await call()).toEqual(result);
  expect(await unchanged(w, call)).toEqual(result);
  expect(await one(w.reader, "select allowed,decided_by from os.screening_answers where screening_id=$1", [screening]))
    .toEqual({ allowed: allow, decided_by: w.ceo });
  expect(await one(w.reader, `select body::jsonb->'answers'->0->>'of' subject from os.desk_entries
    where job_id=$1 and kind='answer' order by number desc limit 1`, [d.job])).toEqual({ subject: "delivery.screen" });
  await sweep(w);
  await status(w, d.job, "working");
}

export async function gate(w: Scene, d: Delivery, mayAsk: boolean) {
  await end(w, d.readRun);
  await status(w, d.job, "working");
  await deny(w, opening(mail(w)), "birth.deal_has_a_job", w.owner);
  const prepared = await readyDelivery(w, d);
  if (mayAsk) await request(w, prepared);
  else await deny(w, submit(prepared), "action.screen");
}
