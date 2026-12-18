import { expect } from "vitest";
import { check, risky, rpc } from "../../artifacts/fixtures/world.ts";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { writeRuling } from "../../halal/fixtures/rulings.ts";
import { anAccountMade, signedIn, theAccountRemoved } from "../../identity/fixtures/the-platform.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { answer, decline, dispatch, events, refused, unchanged } from "../fixtures/authority.ts";
import { oneDecision } from "../fixtures/authority-release.ts";
import { corrected, dispose, offer, receive, reviseFor } from "../fixtures/completion-site.ts";
import { decide, delivery, receipt, request, sweep, type Proposal } from "../fixtures/delivery.ts";
import { withReceiver } from "./delivery-voids.ts";

async function stranger(w: Scene, q: Proposal) {
  const account = await anAccountMade("release");
  try {
    const other = await signedIn(account);
    expect(await rpc("fn_is_ceo", {}, other)).toEqual({ status: 200, body: false });
    await unchanged(w, async () => {
      for (const args of [answer(q), { ...answer(q), request: w.missing }, { ...answer(q), approve: null }]) {
        refused(await rpc("action_decide", args, other), "42501");
      }
    });
  } finally {
    expect((await theAccountRemoved(account.id)).startsWith("2")).toBe(true);
    expect((await one(w.reader, "select not exists(select from auth.users where id=$1) gone", [account.id])).gone)
      .toBe(true);
  }
}

async function approval(w: Scene, q: Proposal) {
  const words = "Release this sample";
  const args = answer(q, true, words);
  expect(await rpc("action_decide", args)).toEqual({ status: 200, body: "approved" });
  expect(await one(w.reader, `select r.approved,r.words,r.decided_by,r.action_hash,o.request_id
    from os.releases r join os.outbox o using(request_id,action_hash)
    where r.request_id=$1 and r.job_id=$2`, [q.request, q.job]))
    .toEqual({ approved: true, words, decided_by: w.ceo, action_hash: q.actionHash, request_id: q.request });
  const replay = async (result: "approved" | "void") => {
    expect(await unchanged(w, () => rpc("action_decide", args))).toEqual({ status: 200, body: result });
  };
  const changed = async () => {
    const hash = (q.actionHash[0] === "f" ? "0" : "f") + q.actionHash.slice(1);
    await decline(w, { ...args, action_hash: hash }, "action.wrong_hash");
    await decline(w, { ...args, words: words + "." }, "action.decided");
    await decline(w, { ...args, approve: false }, "action.decided");
  };
  expect(await dispatch(w, q.job, q.request)).toBe("eligible");
  await replay("approved");
  return { replay, changed };
}

async function noVoid(w: Scene, q: Proposal) {
  expect((await w.reader.query("select reason from os.action_voids where request_id=$1", [q.request])).rows)
    .toEqual([]);
  expect((await events(w, q.job)).filter(e => e.type === "action.voided" && e.request === q.request)).toEqual([]);
}

// Change the global revision, then leave the active fixture vocabulary intact for the next job.
async function changeRuling(w: Scene) {
  await writeRuling(w.owner, w.slug);
  await writeRuling(w.owner, w.slug, [], { base: 1, withdraws: true });
}

export function decisions(test: Step) {
  for (const yes of [true, false]) {
    check(test, "G2 One immutable signed answer, even after a lost reply / " + (yes ? "yes" : "no"), async w => {
      const q = await request(w, await delivery(w), "probe");
      const words = yes ? null : "Revise";
      const args = answer(q, yes, words);
      await stranger(w, q);
      for (const change of [{ approve: null }, { request: null }, { action_hash: null },
        { action_hash: "A".repeat(64) }, { approve: false, words: null }, { words: " " },
        { words: "x\u{e0061}" }, { words: "ü".repeat(1001) }]) {
        await decline(w, { ...args, ...change }, "22023");
      }
      await decline(w, { ...args, request: w.missing }, "action.no_such");
      await decline(w, { ...args, words: risky }, "action.looks_secret");
      const wrong = { ...args, action_hash: (q.actionHash[0] === "f" ? "0" : "f") + q.actionHash.slice(1) };
      await decline(w, wrong, "action.wrong_hash");
      const verify = await oneDecision(w, q);
      await decide(q, yes, words);
      await verify(yes, words);
      await unchanged(w, () => decide(q, yes, words));
      await decline(w, wrong, "action.wrong_hash");
      await decline(w, answer(q, !yes, "Revise"), "action.decided");
      await decline(w, answer(q, yes, "Change"), "action.decided");
      await stranger(w, q);
      if (yes) expect(await dispatch(w, q.job, q.request)).toBe("eligible");
    });
  }

  check(test, "G3 Each answer write can fail independently, including loss of identity after insertion", async w => {
    const q = await request(w, await delivery(w));
    const verify = await oneDecision(w, q);
    const attempt = () => unchanged(w, () => rpc("action_decide", answer(q)));
    for (const [table, condition] of [["events", "new.type='release.answered'"], ["releases", "true"],
      ["desk_entries", "new.kind='answer'"], ["outbox", "true"], ["events", "new.type='outbox.queued'"]]) {
      await plant(w, "after insert", table,
        `if ${condition} then raise exception 'Zova' using errcode='P0027'; end if;`, async () => {
          expect(await attempt(), table).toMatchObject({ body: { code: "P0027", message: "Zova" } });
        });
    }
    await plant(w, "after insert", "outbox",
      "update os.principals set sign_in=null where is_ceo;", async () => refused(await attempt(), "42501"));
    await decide(q);
    await verify();
  });

  check(test, "G6 A new ruling invalidates an identical approval replay before the sweep writes the void", async w => {
    const q = await request(w, await delivery(w));
    const { replay, changed } = await approval(w, q);
    await changeRuling(w);
    expect(await dispatch(w, q.job, q.request)).toBe("screen");
    await noVoid(w, q);
    await changed();
    await replay("void");
    await noVoid(w, q);
    await sweep(w);
    expect(await one(w.reader, `select v.reason,v.actor_id,r.approved,r.decided_by,r.words,o.action_hash
      from os.action_voids v join os.releases r using(request_id) join os.outbox o using(request_id)
      where v.request_id=$1`, [q.request])).toEqual({ reason: "screen", actor_id: w.service,
      approved: true, decided_by: w.ceo, words: "Release this sample", action_hash: q.actionHash });
    expect((await events(w, q.job)).filter(e => e.type === "action.voided")).toEqual([
      { type: "action.voided", actor_id: w.service, request: q.request, alert: false },
    ]);
    await replay("void");
    await changed();
  });

  check(test, "G7 A temporary reply hold defers dispatch without invalidating the signed approval", async w => {
    // The incoming message refers to the actual earlier sending, while its successor is queued.
    const first = await offer(w);
    const id = await corrected(w, await receive(w, first, first.ask));
    const q = await request(w, await reviseFor(w, first, [id]));
    const { replay } = await approval(w, q);
    const h = await receive(w, first, first.ask);
    expect(await dispatch(w, q.job, q.request)).toBe("defer");
    await replay("approved");
    await noVoid(w, q);
    await dispose(w, h, "unrelated");
    expect(await dispatch(w, q.job, q.request)).toBe("eligible");
    await replay("approved");
  });

  check(test, "G8 A ruling during execution cannot erase approval while reconciling or after confirmation", async w => {
    const q = await request(w, await delivery(w));
    const { replay } = await approval(w, q);
    await sweep(w);
    await withReceiver(w, q, async fact => {
      await fact("executing");
      await changeRuling(w);
      expect(await dispatch(w, q.job, q.request)).toBe("executing");
      await replay("approved");
      await fact("unknown");
      expect(await dispatch(w, q.job, q.request)).toBe("unknown");
      await replay("approved");
      await sweep(w);
      await noVoid(w, q);
      await receipt(w, q);
      expect(await dispatch(w, q.job, q.request)).toBe("sent");
      await replay("approved");
      await noVoid(w, q);
    });
  });

  check(test, "G9 A later ruling preserves the original rejection and creates no queue or void", async w => {
    const q = await request(w, await delivery(w));
    const verify = await oneDecision(w, q);
    await decide(q, false, "Revise");
    await verify(false, "Revise");
    await changeRuling(w);
    expect(await dispatch(w, q.job, q.request)).toBe("rejected");
    await unchanged(w, () => decide(q, false, "Revise"));
    await decline(w, answer(q, true, "Revise"), "action.decided");
    await sweep(w);
    await noVoid(w, q);
    expect((await w.reader.query("select request_id from os.outbox where request_id=$1", [q.request])).rows)
      .toEqual([]);
  });
}
