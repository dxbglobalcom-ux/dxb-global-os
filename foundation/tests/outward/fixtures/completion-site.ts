import { createHash } from "node:crypto";
import { expect } from "vitest";
import { met } from "../../artifacts/fixtures/decision.ts";
import { end } from "../../artifacts/fixtures/world.ts";
import { put, type Scene } from "../../birth/fixtures/scene.ts";
import { screening } from "../../birth/fixtures/screened.ts";
import { newPart } from "../../law/fixtures/work.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { unchanged } from "./authority.ts";
import { accept, decide, delivery, question, receipt, request, revise, sweep,
  type Delivery, type Proposal } from "./delivery.ts";
import { specNumber } from "./delivery-site.ts";

export type Offered = Proposal & { ask: string };
export async function offer(w: Scene, d?: Delivery): Promise<Offered> {
  const q = await request(w, d ?? await delivery(w));
  await decide(q);
  await receipt(w, q);
  return { ...q, ask: await question(w, q) };
}

export async function agreed(w: Scene, q: Offered) {
  await accept(w, q, q.ask);
  await met(w, q.part, q.artifact);
  await sweep(w);
  return take(w, q.part);
}

export async function settled(w: Scene) {
  const q = await offer(w);
  await end(w, await agreed(w, q));
  return q;
}

// Only the missing 28 ingress facts. Assign a real independent seat when
// exercising its restricted claims. No writer or reader grant is introduced.
export async function incoming(w: Scene, q: Proposal, ask: string | null, withPart = false) {
  const { at } = await one(w.reader, "select clock_timestamp()::text at");
  const source_key = w.id();
  const digest = createHash("sha256").update(source_key).digest("hex");
  const part = withPart ? newPart(w, q.job, { kind: "check", origin: "class", rule: "reply.read",
    seat_role_id: w.otherSeat, agent_id: w.otherAgent }) : null;
  const { id } = await one(w.reader, "select id from os.principals where agent_id=$1", [w.otherAgent]);
  const row = { job_id: q.job, client_id: w.client, deal_id: w.deal, source_id: w.source,
    source_key, digest, received_at: at, sending: q.request, ask_id: ask,
    reader_part_id: part?.id ?? null, seat_role_id: part ? w.otherSeat : null, reader_id: part ? id : null };
  return { q, row, part };
}
export type Incoming = Awaited<ReturnType<typeof incoming>>;

export async function hold(w: Scene, h: Incoming) {
  const { q, row, part } = h;
  await one(w.owner, "select id from os.message_sources where id=$1 for no key update", [w.source]);
  if (row.ask_id) await one(w.owner, "select id from os.asks where id=$1 for no key update", [row.ask_id]);
  await one(w.owner, "select id from os.jobs where id=$1 for no key update", [q.job]);
  if (part) {
    await put(w, "parts", part);
    await put(w, "part_dependencies", { job_id: q.job, part_id: part.id, needs_id: await screening(w, q.job) });
  }
  await put(w, "reply_holds", row);
  if (part) await move(w, "part", part.id, "ready");
}

export async function atomic<T>(w: Scene, body: () => Promise<T>) {
  await w.owner.query("begin");
  try {
    const result = await body();
    await w.owner.query("commit");
    return result;
  } finally { await w.owner.query("rollback"); }
}

export async function receive(w: Scene, q: Proposal, ask: string | null, withPart = false) {
  const h = await incoming(w, q, ask, withPart);
  await atomic(w, () => hold(w, h));
  return h;
}

export async function dispose(w: Scene, h: Incoming, kind: "unrelated" | "correction" | "late") {
  const { row } = h;
  await one(w.owner, `insert into os.reply_dispositions
    (source_id,source_key,kind,evidence,reader_id,decided_at)
    values ($1,$2,$3,$4,$5,clock_timestamp()) returning source_key`,
  [row.source_id, row.source_key, kind, row.digest, row.reader_id ?? w.worker]);
}

export function change(w: Scene, h: Incoming) {
  const { row, q } = h;
  return call("fn_correction_write", row.ask_id, q.artifact, w.deal, "Replace the title",
    w.source, w.use, w.authority, row.source_key, row.digest, row.received_at, q.request, row.received_at);
}

export async function corrected(w: Scene, h: Incoming) {
  const work = () => one(w.owner, ...change(w, h));
  const result = await atomic(w, async () => {
    const row = await work();
    await dispose(w, h, "correction");
    return row;
  });
  const id = result.fn_correction_write as string;
  expect(id).toEqual(expect.any(String));
  expect(await unchanged(w, work)).toEqual(result);
  expect(await one(w.reader, `select c.id,c.ask_id,c.sending,c.artifact,c.job_id,c.part_id,c.digest,d.kind
    from os.job_corrections c join os.reply_dispositions d using(source_id,source_key)
    where c.source_id=$1 and c.source_key=$2`, [w.source, h.row.source_key]))
    .toEqual({ id, ask_id: h.row.ask_id, sending: h.q.request, artifact: h.q.artifact, job_id: h.q.job,
      part_id: h.q.part, digest: h.row.digest, kind: "correction" });
  await met(w, h.q.part, null);
  return id;
}

export async function reviseFor(w: Scene, q: Proposal, ids: string[]) {
  const d = await revise(w, q, { files: { "page.html": Buffer.from("<main>Title " + ids.length + "</main>") } });
  const spec = await specNumber(w, d.producer);
  const links = await w.reader.query(`select correction_id from os.correction_inputs
    where job_id=$1 and spec=$2 order by correction_id`, [q.job, spec]);
  expect(links.rows.map(r => r.correction_id)).toEqual([...ids].sort());
  expect((await w.reader.query(`select correction_id from os.correction_returns where correction_id=any($1::uuid[])
    order by correction_id`, [ids])).rows).toEqual([...ids].sort().map(correction_id => ({ correction_id })));
  return d;
}

export async function closed(w: Scene, q: Proposal) {
  expect(await one(w.reader, `select j.status,c.company_id,c.artifact,c.manifest_hash
    from os.jobs j join os.job_completions c on c.job_id=j.id where j.id=$1`, [q.job]))
    .toEqual({ status: "closed", company_id: w.company, artifact: q.artifact, manifest_hash: q.hash });
  expect((await w.reader.query(`select type,actor_id from os.events where job_id=$1
    and type in ('job.delivered','job.closed') order by id`, [q.job])).rows)
    .toEqual(["job.delivered", "job.closed"].map(type => ({ type, actor_id: w.service })));
  await unchanged(w, async () => {
    expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "nothing", job: null });
  });
}

export async function restart(w: Scene) {
  const previous = w.life;
  w.life = await scalar(w.engine, "engine_start");
  expect(BigInt(w.life)).toBe(BigInt(previous) + 1n);
}
