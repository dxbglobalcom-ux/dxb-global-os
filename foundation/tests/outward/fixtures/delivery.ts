import { expect } from "vitest";
import { instruct, pear, respond, sentBack } from "../../artifacts/fixtures/decision.ts";
import { ask, end, make, open, rpc } from "../../artifacts/fixtures/world.ts";
import { born, mail, type Scene } from "../../birth/fixtures/scene.ts";
import { clear, doubt } from "../../birth/fixtures/screened.ts";
import { write } from "../../desk/fixtures/desk.ts";
import { decide as allowOrder, resumed } from "../../halal/fixtures/answers.ts";
import { call, claim, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { byRule, final, install, kind, sample, specNumber, terms, verified } from "./delivery-site.ts";

type Round = {
  job: string; part: string; choice: string; pick: number; producer: string; checks: string[]; reader: string;
  previous: string | null; purpose: "sample" | "final"; source: number; parent: string;
};
type Options = {
  files?: Record<string, Buffer>; twin?: boolean; final?: boolean; orderDoubt?: boolean; profile?: string;
  inspection?: "none" | "partial" | "wrong" | "failed" | "lost";
};
export type Delivery = Round & {
  artifact: number; twin?: number; hash: string; manifest: string; files: Buffer[];
  run: string; readRun: string; checker: string; slice: string;
};
export type Proposal = Delivery & { request: string; actionHash: string };
export type Sending = Pick<Proposal, "request" | "actionHash" | "job" | "part" | "artifact" | "hash">;

async function graph(w: Scene, job: string, rules: typeof sample) {
  const producer = await byRule(w, job, rules.producer);
  const checks: string[] = [];
  for (const rule of rules.checks) checks.push(await byRule(w, job, rule));
  const part = await byRule(w, job, rules.gate);
  const { reader } = await one(w.reader, `select p.id reader from os.parts p
    join os.part_dependencies d on d.needs_id=p.id where p.rule='delivery.screen' and d.part_id=$1`, [part]);
  return { producer, checks, part, reader: reader as string };
}

async function begin(w: Scene, { final, orderDoubt, profile }: Options): Promise<Round> {
  if (profile) await terms(w, profile, w.deal);
  else await install(w, !!final);
  const job = await born(w, mail(w));
  if (orderDoubt) {
    const id = await doubt(w, job);
    expect(await allowOrder(id, true, "Proceed")).toEqual({ status: 200, body: "allowed" });
    await resumed(w, job);
  } else await clear(w, job);
  const { id } = await one(w.reader, "select id from os.parts where job_id=$1 and origin='own'", [job]);
  const designs = await take(w, id);
  expect(await make(w, designs)).toBe(1);
  const pick = await make(w, designs, "pear", 0, "Pear", pear);
  expect(pick).toBe(2);
  await end(w, designs);
  const choice = await byRule(w, job, "ceo.choice");
  const parts = await graph(w, job, sample);
  const owner = await take(w, choice);
  const question = await ask(w, owner, "choice", [1, pick]);
  await sentBack(w, owner);
  await respond(w, "choice", question, pick, true);
  await resumed(w, job);
  const hand = await take(w, choice);
  await instruct(w, hand, parts.producer, [pick], await specNumber(w, parts.producer));
  await end(w, hand);
  return { ...parts, job, choice, pick, source: pick, parent: choice, previous: null, purpose: "sample" };
}

async function inspect(w: Scene, r: Round, number: number, mode: Options["inspection"]) {
  const remaining = new Set(r.checks);
  while (remaining.size) {
    const { part, run, agent } = await claim(w);
    expect(remaining.delete(part)).toBe(true);
    expect(agent).toBe(w.otherAgent);
    const changed = part === r.checks[0];
    if (mode !== "none" && !(changed && mode === "partial")) {
      const positive = !(changed && mode === "failed");
      const target = changed && mode === "wrong" ? r.pick : number;
      expect(await scalar(w.engine, "artifact_check", run, target, positive, positive ? null : "Revise"))
        .toBe(positive ? "passed" : "failed");
    }
    if (changed && mode === "lost") {
      expect(await scalar(w.engine, "run_end", run, "broken")).toBe("ready");
      remaining.add(part);
      mode = "partial";
    } else await end(w, run);
  }
}

async function produce(w: Scene, r: Round, options: Options): Promise<Delivery> {
  const name = r.purpose === "sample" ? "merged" : "final";
  const { base } = await one(w.owner, `select coalesce(max(version),0) base
    from os.fn_artifacts($1) where name=$2 and in_force`, [r.job, name]);
  const copy = await verified(options.files ?? { "page.html": Buffer.from("<main>Joined</main>") });
  const maker = await take(w, r.producer);
  const artifact = await make(w, maker, name, base, "Trial page", copy.manifest);
  const twin = options.twin ? await make(w, maker, "twin", 0, "Twin", copy.manifest) : undefined;
  await end(w, maker);
  await inspect(w, r, artifact, options.inspection);
  const run = await take(w, r.reader);
  return { ...r, ...copy, artifact, twin, run, readRun: run, checker: r.checks[0], slice: "" };
}

export async function readDelivery(w: Scene, options: Options = {}) {
  return produce(w, await begin(w, options), options);
}

export async function slice(w: Scene, run: string): Promise<string> {
  const { rows } = await w.engine.query(...call("desk_read", run, 24_000));
  expect(rows.some(row => row.section === "spec" && row.entry != null)).toBe(true);
  const key = rows[0].slice_key;
  expect(key).toEqual(expect.any(String));
  expect(rows.every(row => row.slice_key === key)).toBe(true);
  expect(await one(w.reader, `select what,run_id,event_at=(select max(id) from os.events where job_id=r.job_id) current
    from os.desk_reads r where slice_key=$1`, [key])).toEqual({ what: "slice", run_id: run, current: true });
  return key;
}

export async function readyDelivery(w: Scene, d: Delivery) {
  const run = await take(w, d.part);
  return { ...d, run, slice: await slice(w, run) };
}

// Each binary input is its own bound parameter. Do not send a hex-encoded JS array.
export function binary(name: "rulings_read" | "screen_report", args: unknown[], files: Buffer[]) {
  const params = args.map((_, i) => "$" + (i + 1));
  const bytes = files.map((_, i) => "$" + (args.length + i + 1) + "::bytea");
  return [`select * from os.${name}(${params.join(",")},array[${bytes.join(",")}]::bytea[])`,
    [...args, ...files]] as ReturnType<typeof call>;
}

export async function clearReader<T extends Pick<Delivery, "readRun" | "artifact" | "files">>(w: Scene, d: T) {
  const { rows } = await w.engine.query(...binary("rulings_read", [d.readRun, d.artifact], d.files));
  expect(rows.length).toBeGreaterThan(0);
  const args = [d.readRun, "clear", rows[0].ruling_at, null, null, null, d.artifact];
  expect(await one(w.engine, ...binary("screen_report", args, d.files))).toEqual({ screen_report: "passed" });
  await end(w, d.readRun);
}

export async function passDelivery(w: Scene, d: Delivery) {
  await clearReader(w, d);
  return readyDelivery(w, d);
}

export async function delivery(w: Scene, options: Options = {}) {
  return passDelivery(w, await readDelivery(w, options));
}

export async function request(w: Scene, d: Delivery, label = "sample"): Promise<Proposal> {
  const id = await scalar(w.engine, "action_request", d.run, label, d.artifact, d.previous, d.slice);
  const fact = await one(w.reader, `select job_id,part_id,run_id,requested_by,purpose,artifact,manifest_hash,
    previous,action_hash from os.action_requests where id=$1`, [id]);
  expect(fact).toEqual({ job_id: d.job, part_id: d.part, run_id: d.run, requested_by: w.worker,
    purpose: d.purpose, artifact: d.artifact, manifest_hash: d.hash, previous: d.previous,
    action_hash: expect.stringMatching(/^[0-9a-f]{64}$/) });
  return { ...d, request: id, actionHash: fact.action_hash };
}

export async function decide(q: Sending, approve = true, words: string | null = approve ? null : "Revise") {
  const reply = await rpc("action_decide", { request: q.request, action_hash: q.actionHash, approve, words });
  expect(reply).toEqual({ status: 200, body: approve ? "approved" : "rejected" });
}

// 41 has no receiver yet. Supply its one confirmed fact only, with no transition.
export const confirmation = (w: Scene, q: Sending): ReturnType<typeof call> => [
  `insert into os.delivery_receipts(request_id,job_id,part_id,artifact,manifest_hash,action_hash,class,sent_at,receipt_id)
    values ($1,$2,$3,$4,$5,$6,'gated',clock_timestamp(),$7) returning sent_at::text`,
  [q.request, q.job, q.part, q.artifact, q.hash, q.actionHash, w.id()],
];
export async function receipt(w: Scene, q: Sending) {
  return (await one(w.owner, ...confirmation(w, q))).sent_at as string;
}

export async function sweep(w: Scene) {
  for (let i = 0; i < 50; i++) {
    const { answer } = await one(w.engine, ...call("needs_sweep"));
    if (answer === "nothing") return;
    expect(["again", "waits", "resumed"]).toContain(answer);
  }
  throw Error("sweep did not settle");
}

export async function question(w: Scene, q: Sending) {
  await sweep(w);
  const run = await take(w, q.part);
  const ask = await scalar(w.engine, "artifact_ask", run, "approval", "Review", [q.artifact], q.request);
  await sentBack(w, run);
  return ask;
}

export async function answer(w: Scene, q: Sending, ask: string, yes = true) {
  const { at } = await one(w.reader, "select clock_timestamp()::text at");
  return call("fn_approval_give", ask, q.artifact, w.deal, yes, yes ? null : "Revise",
    w.source, w.use, w.authority, w.id(), "cd".repeat(32), at, q.request, at);
}

export async function accept(w: Scene, q: Sending, ask: string, yes = true) {
  expect(await one(w.owner, ...await answer(w, q, ask, yes))).toEqual({ fn_approval_give: yes ? "approved" : "refused" });
}

export async function terminal(w: Scene, q: Proposal) {
  await sweep(w);
  const owner = await take(w, q.part);
  const parts = await graph(w, q.job, final);
  await instruct(w, owner, parts.producer, [q.artifact], await specNumber(w, parts.producer));
  await end(w, owner);
  const r: Round = { ...parts, job: q.job, choice: q.choice, pick: q.pick, purpose: "final",
    source: q.artifact, parent: q.part, previous: q.request };
  return passDelivery(w, await produce(w, r, { files: { "page.html": Buffer.from("<main>Complete</main>") } }));
}

export async function result(w: Scene, d: Delivery) {
  const { prior } = await one(w.reader, `select max(number) prior from os.desk_entries
    where part_id=$1 and kind='result'`, [d.part]);
  return write(w, d.run, { kind: "result", headline: "Prepared", replaces: prior });
}

async function finishPreparation(w: Scene, part: string, run: string) {
  const { attempts } = await one(w.reader, "select attempts from os.parts where id=$1", [part]);
  expect(await scalar(w.engine, "run_end", run, "done")).toBe("waiting");
  expect(await one(w.reader, "select attempts,status from os.parts where id=$1", [part]))
    .toEqual({ attempts, status: "waiting" });
}

async function prepare(w: Scene, d: Delivery, run: string, replace: boolean) {
  const { job, part } = d;
  const rules = d.purpose === "sample" ? sample : final;
  const common = { run, origin: "class", before: [part] };
  const instructions = (target: string, version?: number) => scalar(w.owner, "fn_desk_write",
    job, part, run, w.worker, w.id(), "spec", target, "Revision", "Verify exact output", null, false,
    version ? [null] : null, version ? [null] : null, version ? ["Source"] : null, version ? [version] : null);
  await w.owner.query("begin");
  try {
    let producer = d.producer;
    const checks: string[] = [];
    if (replace) {
      producer = await open(w, job, { ...common, rule: rules.producer, seat_role: w.seat, needs: [d.parent] });
      await instructions(producer, d.source);
      for (const rule of rules.checks) {
        const check = await open(w, job, { ...common, rule, kind: kind(rule), seat_role: w.otherSeat, needs: [producer] });
        await instructions(check);
        checks.push(check);
      }
    }
    const reader = await open(w, job, { ...common, rule: "delivery.screen", kind: "check",
      seat_role: w.otherSeat, needs: [producer, ...checks] });
    await instructions(reader);
    await w.owner.query("commit");
    return { producer, checks: replace ? checks : d.checks, reader };
  } finally { await w.owner.query("rollback"); }
}

export async function reread(w: Scene, d: Delivery) {
  await sweep(w);
  const owner = await take(w, d.part);
  const parts = await prepare(w, d, owner, false);
  await finishPreparation(w, d.part, owner);
  const run = await take(w, parts.reader);
  return { ...d, ...parts, run, readRun: run, slice: "" };
}

export async function revise(w: Scene, q: Proposal | Delivery, options: Options = {}) {
  await sweep(w);
  const owner = await take(w, q.part);
  const parts = await prepare(w, q, owner, true);
  await finishPreparation(w, q.part, owner);
  const r: Round = { ...parts, job: q.job, part: q.part, choice: q.choice, pick: q.pick,
    source: q.source, parent: q.parent, previous: "request" in q ? q.request : q.previous, purpose: q.purpose };
  return passDelivery(w, await produce(w, r, options));
}
