import { expect } from "vitest";
import { write } from "../../desk/fixtures/desk.ts";
import { one, ready, scalar, stage, take, written } from "../../runs/fixtures/stage.ts";
import {
  accept, decide, deny, fact, offer, open, own, propose, transaction, unchanged, type Change, type Step,
} from "../fixtures/doors.ts";
import { badLines, controls, edge, risky, tagged } from "../fixtures/samples.ts";
import { item, list, named } from "../fixtures/reading.ts";

function jobSort(description: string) {
  // "No client" names the company's own job, not a second, client job.
  const words = description.replace(/\b(?:(?:without|no)(?: a)?[ -]client|clientless)\b/gi, "company");
  const client = /\bclient\b/i.test(words);
  const company = /\b(company|own)\b/i.test(words);
  if (client === company) return undefined;
  return client ? "client" : "company";
}

export function proposing(test: Step) {
  test("P Only an active master proposes, every live seat reads", 40_000, () => stage(async w => {
    const s = await open(w);
    const request = w.id();
    const id = await accept(w, s.run, { request });
    const worker = w.id();
    await written(w, "principals", {
      id: worker, kind: "agent", agent_id: w.otherAgent, is_ceo: false, sign_in: null, login: null,
    });
    for (const [kind, agent, seat] of [
      ["work", w.otherAgent, w.otherSeat], ["check", w.otherAgent, w.otherSeat],
      ["check", w.agent, w.seat], ["walk", w.agent, w.seat], ["work", null, w.seat],
    ] as const) {
      const lane = agent ? "seat" : "machine";
      const child = await ready(w, s.job, { kind, lane, agent_id: agent, seat_role_id: seat });
      const run = await take(w, child.part, lane);
      const change = (owner: string) => one(w.owner,
        "update os.jobs set owner_id=$2 where id=$1 returning owner_id", [s.job, owner]);
      if (!agent) await change(w.service);
      try {
        await deny(w, offer(w, run, { key: "fresh" }), "memory.not_the_owner");
        await deny(w, offer(w, run, { request }), "memory.not_the_owner");
        const visitor = { ...s, ...child, run };
        await named(w, visitor, item(id), 4);
        await list(w, visitor, [item(id)], 4);
      } finally {
        if (!agent) await change(w.worker);
      }
    }
    await w.owner.query("update os.jobs set owner_id=$2 where id=$1", [s.job, worker]);
    try {
      await deny(w, offer(w, s.run, { key: "fresh" }), "memory.not_the_owner");
      await deny(w, offer(w, s.run, { request }), "memory.not_the_owner");
    } finally {
      await w.owner.query("update os.jobs set owner_id=$2 where id=$1", [s.job, w.worker]);
    }
  }));

  test("P Shape, multibyte limits and all five short front kinds", 90_000, () => stage(async w => {
    const s = await open(w);
    const { run } = s;
    const bad = (change: Change) => deny(w, offer(w, run, change), "22023");
    await deny(w, offer(w, null), "22023");
    for (const field of ["request", "kind", "key", "headline", "replaces", "withdraws", "origin", "evidence"]) {
      await bad({ [field]: null });
    }
    for (const key of ["", "A", "ç", "a_b", "a--b", "a-", "-a", "a/b", "a\n", "a".repeat(65)]) await bad({ key });
    for (const headline of [...badLines, ...tagged, "😀".repeat(201)]) await bad({ headline });
    for (const body of ["", " ", controls + edge, ...tagged, "ç".repeat(4001)]) await bad({ body });
    for (const change of [{ kind: "" }, { replaces: -1 }, { origin: "canary" }, { origin: "" }]) await bad(change);
    const key = "a".repeat(64);
    const headline = "😀".repeat(200);
    const body = "ç".repeat(4000);
    const id = await accept(w, run, { key, headline, body });
    expect(await one(w.reader, "select key,headline,body from os.memory_proposals where id=$1", [id]))
      .toEqual({ key, headline, body });
    await named(w, s, item(id, key, headline, body), 4200);
    await bad({ key, replaces: 1, withdraws: true, body: "still here" });
    await propose(w, run, { key: "1", headline: "İ", body: "\nş\n" });
    await propose(w, run, { key: "1-a", headline: "a" + edge + "b" });
    for (const kind of ["client-brand", "client-identity", "client-language", "client-likes", "client-dislikes"]) {
      const front = { kind, key: "main", body: "😀".repeat(1000) };
      await deny(w, offer(w, run, { ...front, key: "other" }), "memory.front_is_short");
      await deny(w, offer(w, run, { ...front, body: front.body + "ç" }), "memory.front_is_short");
      await bad({ ...front, body: body + "ç" });
      const offered = await propose(w, run, front);
      expect(await one(w.reader, "select front,base,replaces from os.memory_proposals where id=$1", [offered]))
        .toEqual({ front: true, base: 0, replaces: 0 });
    }
    await propose(w, run, { kind: "client-material", key: "other", body });
  }));

  test("P Replay binds every argument and the run, including after rollback and later change", 40_000, () => stage(async w => {
    const s = await open(w);
    const request = w.id();
    expect(await write(w, s.run, { kind: "decision" })).toBe(2);
    await accept(w, s.run);
    const change = { request, replaces: 1 };
    const again = () => propose(w, s.run, change);
    await unchanged(w, () => transaction(w.engine, again));
    const id = await again();
    expect(await unchanged(w, again)).toBe(id);
    expect(await propose(w, s.run, { ...change, request: w.id() })).not.toBe(id);
    for (const difference of [
      { kind: "client-material" }, { key: "blue" }, { replaces: 0 }, { withdraws: true },
      { headline: "canary" }, { body: "canary" }, { origin: "outside" }, { evidence: 2 },
      { kind: "canary-kind" },
    ]) await deny(w, offer(w, s.run, { ...change, ...difference }), "memory.request_reused");
    const filled = { request: w.id(), body: "private canary", key: "paper", evidence: 2 };
    const second = await propose(w, s.run, filled);
    expect(await unchanged(w, () => propose(w, s.run, filled))).toBe(second);
    for (const body of [null, "other canary"]) {
      await deny(w, offer(w, s.run, { ...filled, body }), "memory.request_reused");
    }
    expect(await decide(id)).toEqual({ status: 200, body: 2 });
    expect(await write(w, s.run, { kind: "decision", replaces: 1 })).toBe(3);
    expect(await unchanged(w, again)).toBe(id);
    expect(await scalar(w.engine, "run_end", s.run, "done")).toBe("done");
    const next = await ready(w, s.job, { agent_id: w.agent });
    const other = await take(w, next.part);
    await deny(w, offer(w, other, filled), "memory.request_reused");
    expect((await w.reader.query("select id from os.memory_proposals where job_id=$1 and request_id=$2",
      [s.job, request])).rows).toEqual([{ id }]);
  }));

  test("P The job sort, net, evidence and version speak in order", 40_000, () => stage(async w => {
    const s = await open(w);
    const other = await open(w, null);
    const descriptions = new Set<string>();
    for (const [seat, wrong, sort] of [[s, own, "client"], [other, fact, "company"]] as const) {
      const absent = await deny(w, offer(w, seat.run, { kind: "canary-unknown" }), "memory.no_such_kind");
      const mismatch = await deny(w, offer(w, seat.run, { kind: wrong }), "memory.no_such_kind");
      expect(mismatch.message).toBe(absent.message);
      const description = String(absent.message).split("memory.no_such_kind:")[1];
      expect(jobSort(description)).toBe(sort);
      descriptions.add(description);
    }
    expect(descriptions.size).toBe(2);
    await deny(w, offer(w, other.run, { kind: "client-brand", key: "other" }), "memory.no_such_kind");
    const no = (change: Change, rule: string, field?: string) =>
      deny(w, offer(w, s.run, change), "memory." + rule, field);
    await no({ kind: "client-brand", key: risky }, "front_is_short");
    const keyFirst = await no({ key: risky, headline: risky, body: risky }, "looks_secret", "key");
    const lineFirst = await no({ headline: risky, body: risky }, "looks_secret", "headline");
    const bodyFirst = await no({ body: risky, evidence: 2 }, "looks_secret", "body");
    expect(new Set([keyFirst.message, lineFirst.message, bodyFirst.message]).size).toBe(3);
    expect(await write(w, other.run, { kind: "decision" })).toBe(2);
    const absent = await no({ evidence: 2 }, "no_such_evidence");
    expect(await no({ evidence: 3 }, "no_such_evidence")).toStrictEqual(absent);
    await no({ evidence: 2, replaces: 1 }, "no_such_evidence");
    expect(await write(w, other.run, { kind: "decision", replaces: 1 })).toBe(3);
    await propose(w, s.run); // number 1 still stands here
    expect(await write(w, s.run, { kind: "decision", replaces: 1 })).toBe(2);
    await no({}, "evidence_not_in_force");
    await no({ replaces: 1 }, "evidence_not_in_force");
    expect(await write(w, s.run, { kind: "decision", replaces: 2, closes: true })).toBe(3);
    await no({ evidence: 3 }, "evidence_not_in_force");
    expect(await write(w, s.run, { kind: "decision" })).toBe(4);
    await no({ evidence: 4, replaces: 1 }, "moved_on");
    await no({ evidence: 4, withdraws: true }, "moved_on");
    await accept(w, s.run, { evidence: 4 });
    await no({ evidence: 4 }, "moved_on");
    await no({ evidence: 4, replaces: 2 }, "moved_on");
  }));
}
