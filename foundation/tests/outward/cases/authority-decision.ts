import { expect } from "vitest";
import { check, risky, rpc } from "../../artifacts/fixtures/world.ts";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { anAccountMade, signedIn, theAccountRemoved } from "../../identity/fixtures/the-platform.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { answer, decline, dispatch, refused, unchanged } from "../fixtures/authority.ts";
import { oneDecision } from "../fixtures/authority-release.ts";
import { decide, delivery, request, type Proposal } from "../fixtures/delivery.ts";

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
}
