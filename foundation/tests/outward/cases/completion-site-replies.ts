import { expect } from "vitest";
import { met } from "../../artifacts/fixtures/decision.ts";
import { check, end, open, opening } from "../../artifacts/fixtures/world.ts";
import type { Step } from "../../birth/fixtures/scene.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { call, claim, one, scalar, sweep as retire, take } from "../../runs/fixtures/stage.ts";
import { deny, dispatch } from "../fixtures/authority.ts";
import { closed, dispose, offer, receive, restart } from "../fixtures/completion-site.ts";
import { accept, decide, delivery, question, receipt, request, sweep } from "../fixtures/delivery.ts";

export function replies(test: Step) {
  for (const approval of [true, false]) {
    const wait = approval ? "approval" : "release";
    check(test, "L27 A bound reader alone may resume after an outage during " + wait, async w => {
      const q = approval ? await offer(w) : await request(w, await delivery(w));
      const ask = "ask" in q ? q.ask as string : null;
      await status(w, q.job, "waiting", wait);
      await deny(w, opening(w, q.job, { kind: "check", origin: "class", rule: "reply.read",
        seat_role: w.otherSeat }), "part.reply_reserved", w.owner);
      await open(w, q.job);
      expect((await claim(w)).answer).toBe("nothing");
      const h = await receive(w, q, ask, true);
      const part = h.part!.id;
      await one(w.owner, "update os.agents set status='suspended' where id=$1 returning id", [w.otherAgent]);
      expect((await claim(w)).answer).toBe("nothing");
      await one(w.owner, "update os.agents set status='active' where id=$1 returning id", [w.otherAgent]);
      const run = await take(w, part);
      expect(await one(w.reader, "select agent_id from os.runs where id=$1", [run])).toEqual({ agent_id: w.otherAgent });
      await deny(w, call("actions_read", run), "run.reply_only");
      await deny(w, call("desk_read", run, 24_000), "run.reply_only");
      await deny(w, call("artifact_check", run, q.artifact, true, null), "run.reply_only");
      await status(w, q.job, "waiting", wait);
      await restart(w);
      expect(await retire(w)).toEqual({ answer: "ended", run, became: "ready" });
      const retry = await take(w, part);
      expect(retry).not.toBe(run);
      expect((await claim(w)).answer).toBe("nothing");
      await status(w, q.job, "waiting", wait);
      // Actual interpretation and the scoped report belong to 28.
      await dispose(w, h, "unrelated");
      await end(w, retry);
      await status(w, q.job, "waiting", wait);
    });
  }

  check(test, "L28 A hold before the question permits the question but cannot settle the job", async w => {
    const q = await request(w, await delivery(w));
    await decide(q);
    await receipt(w, q);
    const h = await receive(w, q, null);
    const ask = await question(w, q);
    await met(w, q.part, null);
    await sweep(w);
    await status(w, q.job, "waiting", "approval");
    await dispose(w, h, "unrelated");
    await accept(w, q, ask);
    await sweep(w);
    await end(w, await take(w, q.part));
    await sweep(w);
    await closed(w, q);
  });

  check(test, "L29 An unresolved message defers dispatch. Clarification preserves the exact positive permission", async w => {
    const q = await request(w, await delivery(w));
    await decide(q);
    await sweep(w);
    expect(await dispatch(w, q.job, q.request)).toBe("eligible");
    const h = await receive(w, q, null);
    expect(await dispatch(w, q.job, q.request)).toBe("defer");
    await restart(w);
    await sweep(w);
    expect(await dispatch(w, q.job, q.request)).toBe("defer");
    await dispose(w, h, "unrelated");
    expect(await dispatch(w, q.job, q.request)).toBe("eligible");
    expect(await one(w.reader, `select o.request_id,o.action_hash,v.reason from os.outbox o
      left join os.action_voids v using(request_id) where o.request_id=$1`, [q.request]))
      .toEqual({ request_id: q.request, action_hash: q.actionHash, reason: null });
    await receipt(w, q);
    await question(w, q);
    expect(await scalar(w.owner, "fn_gate_met", q.part)).toBeNull();
  });
}
