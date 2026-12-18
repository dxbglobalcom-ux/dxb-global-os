import { expect } from "vitest";
import { approve, pick } from "../../birth/fixtures/offer.ts";
import { sample } from "../../runs/fixtures/offer.ts";
import { engine, one, scalar } from "../../runs/fixtures/stage.ts";
import { authority, channel, contact, JAN, use } from "../../shape/fixtures/the-shape.ts";
import { jobTopic, looks, lookResult, read, type RecordOfWork } from "./evidence.ts";
import { jobDenied, partMove, reachPart } from "./moves.ts";
import { insert, part, type Work } from "./work.ts";

const current = (w: Work, child: string) => one(w.reader, `
  select r.id as run, coalesce(p.id,r.opened_by) as actor from os.runs r
  left join os.principals p on p.agent_id=r.agent_id where r.part_id=$1 and r.ended_at is null`, [child]);

// These jobs bypass birth to exercise the law one move at a time.
// Supply the commission and contact of an approval, never the answer.
async function commission(w: Work, job: string) {
  const { party } = await one(w.reader, "select party_id as party from os.clients where id=$1", [w.client]);
  const [deal, person, right, mail, route, source] = Array.from({ length: 6 }, w.id);
  const scope = { company_id: w.company, client_id: w.client, job_type_id: w.type };
  const buyer = { ...contact(person, party, "Buyer", "buyer@example.test") };
  const mailbox = { ...channel(mail, "mail", w.id() + "@example.test", "mailbox", { company: w.company }) };
  // The pinned 0022 fixture predates route generations. Do not send a
  // column from the later chain to that historical installer.
  if (!w.outward) {
    delete buyer.route_generation;
    delete mailbox.route_generation;
  }
  const rows = [
    insert("deals", { ...scope, id: deal, output: "Vora", done: "Luma", measure: "Quen", value_tier: "normal", signed_at: JAN }),
    insert("job_births", { ...scope, job_id: job, came_through: "ceo", giver_id: w.giver, deal_id: deal, turn: 1,
      source_key: w.id(), said_at: JAN, born_at: JAN }),
    insert("contacts", buyer),
    insert("principals", { id: w.id(), kind: "external", contact_id: person }),
    insert("contact_authorities", authority(right, person, w.client, party, JAN)),
    insert("channels", mailbox),
    insert("channel_uses", use(route, mail, w.company, "own", null, "owner", JAN)),
    insert("message_sources", { id: source, channel_id: mail, name: "account" }),
  ];
  for (const row of rows) expect((await w.owner.query(...row)).rowCount).toBe(1);
  return { owner: w.owner, id: w.id, source, use: route, authority: right, deal };
}

// Keep the staged runs of this case: a claim would pick up another
// case's ready part. Finish the actual designs before offering them.
export async function finishDesigns(w: Work, designs: string[]) {
  const versions: number[] = [];
  await engine(async c => {
    for (const child of designs) {
      const { run } = await current(w, child);
      versions.push(await sample(c, run, "design-" + w.parts.indexOf(child)));
      await partMove(w, child, "working", "done");
    }
  });
  return versions;
}

type Question = { job: string; part: string; run: string; actor: string; kind: "ruling" | "choice" | "approval"; id: string };

// The question and its alert precede the waiting event. Compare the
// complete observation, including earlier answers and their alerts.
export async function checkWait(w: Work, before: RecordOfWork, { job, part, run, actor, kind, id }: Question) {
  const after = await read(w);
  const added = after.events.slice(before.events.length);
  expect(added).toHaveLength(2);
  const [asked, held] = added;
  expect(held.id).toBeGreaterThan(asked.id);
  const common = { actor_id: actor, company_id: w.company, client_id: w.client, own: false,
    job_id: job, run_id: run, happened_at: expect.any(String), look_failed: lookResult };
  looks(before, after, jobTopic(job), 2);
  const alerts = before.alerts.slice();
  if (kind !== "approval") {
    const alert = after.alerts.find(a => a.event_id === asked.id);
    expect(alert).toEqual({ id: expect.any(String), event_id: asked.id });
    if (!alert) throw new Error("Missing alert for " + kind);
    alerts.push(alert);
    alerts.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  }
  expect(after).toStrictEqual({
    ...before, alerts, looks: after.looks,
    jobs: before.jobs.map(j => j.id === job
      ? { ...j, status: "waiting", status_event_id: held.id, waits_on: kind } : j),
    events: [...before.events,
      { ...common, id: asked.id, type: kind === "ruling" ? "screen.asked" : kind + ".asked",
        part_id: part, payload: kind === "ruling" ? { screening: id, rulings: 0 } : { ask: id } },
      { ...common, id: held.id, type: "job.waiting", part_id: null, payload: { from: "working", on: kind,
          ...(kind === "ruling" && w.outward ? { screening: id, subject: "order" } : {}) } }],
  });
}

export async function question(w: Work, job: string, kind: "choice" | "approval", versions?: number[]) {
  const choice = kind === "choice";
  const client = choice ? null : await commission(w, job);
  if (!versions) {
    const designs = [await part(w, job), await part(w, job)];
    for (const child of designs) await reachPart(w, child, "working");
    versions = await finishDesigns(w, designs);
  }
  const offered = choice ? versions : versions.slice(0, 1);
  const gate = await part(w, job, { origin: "class", rule: choice ? "ceo.choice" : "client.approval", agent_id: w.agent });
  await reachPart(w, gate, "working");
  const { run, actor } = await current(w, gate);
  if (w.outward) {
    // A gate alone no longer authorizes its worker to speak for the owner.
    const before = await read(w);
    await expect(engine(c => scalar(c, "artifact_ask", run, kind, "First delivery", offered)))
      .rejects.toMatchObject({ code: "OS001", message: expect.stringMatching(/^os.artifact_ask: ask.no_gate:/) });
    expect(await read(w)).toEqual(before);
    expect((await w.owner.query("update os.jobs set owner_id=$1 where id=$2 and owner_id=$3", [actor, job, w.holder])).rowCount).toBe(1);
  }
  const before = await read(w);
  const ask = await engine(c => scalar(c, "artifact_ask", run, kind, "First delivery", offered));
  await checkWait(w, before, { job, part: gate, run, actor, kind, id: ask });
  await jobDenied(w, job, "working", "job." + kind + "_open");
  return async () => {
    if (client) await approve(client, ask, offered[0], client.deal);
    else await pick(ask, offered[0]);
    await partMove(w, gate, "working", "done");
    return gate;
  };
}
