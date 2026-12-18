import { onlyPart } from "../fixtures/work.ts";
import { check, clear } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { again, authority, born, deal, finishUnconfigured, mail, order, own, refuse, source, use, type Scene, type Step } from "../fixtures/scene.ts";
import { endAt, mailbox, neighbour } from "./givers.ts";

async function replace(w: Scene, id: string, entry: number, kind: string, body: string) {
  await one(w.owner, `insert into os.desk_entries(job_id,number,request_id,kind,actor_id,replaces,closes,headline,body,written_at)
    select job_id,$2,$3,kind,actor_id,number,false,'New headline',$4,clock_timestamp()
      from os.desk_entries where job_id=$1 and kind=$5 and replaces is null returning number`,
  [id, entry, w.id(), body, kind]);
}

export function replay(test: Step) {
  for (const end of ["cancelled", "failed"]) {
    check(test, "K2b The same message is again after " + end, async w => {
      const q = mail(w);
      const job = await born(w, q);
      await move(w, "job", job, end);
      expect(await one(w.reader, "select status from os.jobs where id=$1", [job])).toEqual({ status: end });
      await again(w, q, job);
    });
  }

  check(test, "K3b His commissioned order compares headline, words, budget and assumptions separately", async w => {
    const q = { ...order(w), budget: "10", assumptions: ["First", "Second"] };
    const job = await born(w, q);
    for (const change of [{ headline: "Amended" }, { words: "Please wait" },
      { budget: "11" }, { assumptions: ["Second", "First"] }]) {
      await refuse(w, { ...q, ...change }, "birth.source_reused");
    }
    await again(w, q, job);
  });

  check(test, "K1 A mailbox counts once", async w => {
    const a = { ...mail(w), source_key: "42" };
    const b = await neighbour(w);
    const id = await born(w, a);
    await again(w, a, id);
    await again(w, { ...a, said_at: "2023-01-01T00:00:00Z" }, id);
    const sameNumber = { ...b.args, source_key: "42" };
    const first = await refuse(w, sameNumber, "birth.source_reused");
    expect(JSON.stringify(first)).not.toContain(id);
    for (const change of [{ words: "Please begin!" }, { digest: "cd".repeat(32) },
      { authority: b.args.authority }, { use: await use(w, w.client) }]) {
      const fields = await refuse(w, { ...a, ...change }, "birth.source_reused");
      expect(JSON.stringify(fields)).not.toContain(id);
    }
    await refuse(w, { ...a, use: (await mailbox(w)).use }, "22023");
    await again(w, { ...a, deal: b.args.deal, headline: "Reclassified", budget: "10", assumptions: ["Extra"] }, id);
    await born(w, { ...sameNumber, source_key: "43" });
    // Even the same party can have two independent mailbox counters.
    const otherBox = await born(w, { ...a, ...await mailbox(w), deal: await deal(w) });
    expect(otherBox).not.toBe(id);
    await born(w, { ...own(w), source_key: "42" });
  });

  check(test, "K1b Subscribers share an entrance and replay their own committed 42", async w => {
    const peer = await neighbour(w);
    const a = { ...mail(w), source_key: "42", source: await source(w, w.channel, w.party) };
    const b = { ...peer.args, source_key: "42", source: await source(w, w.channel, peer.party) };
    const first = await born(w, a);
    expect(await one(w.reader, "select job_id from os.job_births where source_id=$1 and source_key='42'", [a.source]))
      .toEqual({ job_id: first });
    const second = await born(w, b);
    expect(second).not.toBe(first);
    await again(w, a, first);
    await again(w, b, second);
  });

  reassigned(test);

  check(test, "K3 His order compares the first record", async w => {
    const q = { ...own(w), due_at: "2030-01-01T00:00:00Z", budget: "10", assumptions: ["One", "Two"] };
    const id = await born(w, q);
    await again(w, q, id);
    const { id: other } = await one(w.reader, "select id from os.principals where agent_id=$1", [w.otherAgent]);
    await again(w, { ...q, actor: other }, id);
    await again(w, { ...q, said_at: "2023-01-01T00:00:00Z" }, id);
    await clear(w, id);
    const run = await take(w, await onlyPart(w, id));
    await again(w, { ...q, run }, id);
    await replace(w, id, 5, "terms",
      '{"output" : "Later", "done" : "Delivered", "measure" : "Receipt", "value" : "normal", "due" : "2030-01-01T00:00:00.000000Z", "budget" : "10", "assumptions" : ["One","Two"]}');
    await replace(w, id, 6, "brief", "Later");
    await again(w, q, id);
    for (const change of [{ company: w.otherCompany }, { job_type: w.otherType }, { headline: "New headline" },
      { words: "Later" }, { output: "Later" }, { done: "Later" }, { measure: "Later" }, { value_tier: "simple" },
      { due_at: null }, { due_at: "2030-01-01T00:00:00.000001Z" }, { budget: null }, { budget: "11" },
      { assumptions: null }, { assumptions: ["Two", "One"] }]) {
      await refuse(w, { ...q, ...change }, "birth.source_reused");
    }
    const commissioned = order(w);
    const clientJob = await born(w, commissioned);
    await again(w, commissioned, clientJob);
    await refuse(w, { ...commissioned, deal: await deal(w) }, "birth.source_reused");
    await refuse(w, { ...commissioned, source_key: q.source_key }, "birth.source_reused");
    await endAt(w, "deals", w.deal, "2023-01-01T00:00:00Z");
    await again(w, commissioned, clientJob);
    await born(w, { ...q, source_key: w.id() });
  });

  check(test, "K4 Bytes at the index boundary", async w => {
    for (const key of ["x".repeat(1000), "🚀".repeat(250)]) {
      const q = { ...mail(w), deal: await deal(w), source_key: key };
      await refuse(w, { ...q, source_key: key + "x" }, "22023");
      const job = await born(w, q);
      expect(await one(w.reader, "select source_key,octet_length(source_key) as bytes from os.job_births where job_id=$1", [job]))
        .toEqual({ source_key: key, bytes: 1000 });
    }
  });
}

export function reassigned(test: Step, beforeRelease = false) {
  const end = beforeRelease ? "closure" : "cancellation";
  check(test, "K2 Replay survives " + end + " and reassignment", async w => {
    const q = mail(w);
    const id = await born(w, q);
    const receipt = () => one(w.reader, "select to_jsonb(b)::text as row from os.job_births b where job_id=$1", [id]);
    const before = await receipt();
    const newer = await deal(w);
    await again(w, { ...q, deal: newer }, id);
    await endAt(w, "deals", w.deal, "2023-01-01T00:00:00Z");
    await again(w, q, id);
    await again(w, { ...q, deal: null }, id);
    await endAt(w, "contact_authorities", w.authority, q.said_at);
    await again(w, q, id);
    await refuse(w, { ...q, authority: await authority(w) }, "birth.source_reused");
    await replace(w, id, 6, "terms", '{"output":"Later"}');
    await replace(w, id, 7, "brief", "Different");
    await again(w, q, id);
    await clear(w, id);
    expect(await scalar(w.engine, "run_end", await take(w, await onlyPart(w, id)), "done")).toBe("done");
    await finishUnconfigured(w, id, true);
    if (w.outward) await move(w, "job", id, "cancelled");
    await again(w, q, id);
    await endAt(w, "channel_uses", w.use, q.said_at);
    const transferred = await use(w, null, { company_id: w.otherCompany, starts_at: q.said_at });
    await refuse(w, { ...q, use: transferred }, "birth.source_reused");
    await again(w, q, id);
    expect(await receipt()).toEqual(before);
  });
}
