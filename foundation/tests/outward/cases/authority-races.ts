import { expect } from "vitest";
import { check, rpc } from "../../artifacts/fixtures/world.ts";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { together } from "../../desk/fixtures/barrier.ts";
import { blocked } from "../../halal/fixtures/gate.ts";
import type { Answer } from "../../identity/fixtures/the-platform.ts";
import { engine, one, scalar } from "../../runs/fixtures/stage.ts";
import { answer, observed, refused, unchanged } from "../fixtures/authority.ts";
import { oneDecision, pending } from "../fixtures/authority-release.ts";
import { decide, delivery, request, type Proposal } from "../fixtures/delivery.ts";

async function revoked(w: Scene, q: Proposal) {
  const { sign_in } = await one(w.owner, "select sign_in from os.principals where id=$1 and is_ceo", [w.ceo]);
  await w.owner.query("begin");
  const calls: Promise<Answer>[] = [];
  try {
    // NO KEY UPDATE admits KEY SHARE. A blocked decision proves it took
    // the stronger lock, including for a replay of a kept release.
    const { pid } = await one(w.owner, "select pg_backend_pid() pid from os.principals where id=$1 for no key update", [w.ceo]);
    const call = rpc("action_decide", answer(q));
    calls.push(call);
    await blocked(w, pid, "os.principals");
    expect((await w.owner.query("update os.principals set sign_in=null where id=$1 and sign_in=$2",
      [w.ceo, sign_in])).rowCount).toBe(1);
    await w.owner.query("commit");
    refused(await call, "42501");
    expect(await rpc("fn_is_ceo", {})).toEqual({ status: 200, body: false });
  } finally {
    await w.owner.query("rollback");
    await Promise.allSettled(calls);
    await w.owner.query("update os.principals set sign_in=$1 where id=$2 and sign_in is null", [sign_in, w.ceo]);
    expect(await rpc("fn_is_ceo", {})).toEqual({ status: 200, body: true });
  }
}

async function race(w: Scene, q: Proposal, rollback: boolean) {
  const verify = await oneDecision(w, q);
  const prior = await observed(w);
  // A deferred trigger interrupts the first successful call only at commit.
  // On release the queued calls see either its entire effect or none of it.
  await w.owner.query(`create function os.outward_pause() returns trigger language plpgsql
    security definer set search_path=pg_catalog,pg_temp as $probe$
    begin
      if not pg_try_advisory_xact_lock(270001::bigint) then
        perform pg_advisory_xact_lock(270001::bigint);
        ${rollback ? "raise exception 'Late failure' using errcode='P0027';" : ""}
      end if;
      return new;
    end $probe$;
    create constraint trigger outward_pause after insert on os.releases
      deferrable initially deferred for each row execute function os.outward_pause()`);
  const calls: Promise<Answer>[] = [];
  const send = () => calls.push(rpc("action_decide", answer(q)));
  try {
    await w.owner.query("begin");
    const { pid } = await one(w.owner, "select pg_backend_pid() pid,pg_advisory_xact_lock(270001::bigint)");
    send();
    const first = await blocked(w, pid);
    for (const [table, key] of [["principals", w.ceo], ["deals", w.deal], ["contacts", w.contact],
      ["relationships", w.client], ["contact_authorities", w.authority], ["channels", w.channel], ["channel_uses", w.use]]) {
      const row = "select id from os." + table + " where id=$1 for ";
      await one(w.owner, row + "share nowait", [key]);
      expect((await w.owner.query(row + "no key update skip locked", [key])).rows, table).toEqual([]);
    }
    send();
    await blocked(w, first, "os.jobs");
    for (let i = 0; i < 6; i++) send();
    expect(await observed(w)).toEqual(prior);
  } finally {
    await w.owner.query("rollback");
    await Promise.allSettled(calls);
    await w.owner.query("drop trigger outward_pause on os.releases; drop function os.outward_pause()");
  }
  const [first, ...others] = await Promise.all(calls);
  if (rollback) expect(first).toMatchObject({ body: { code: "P0027", message: "Late failure" } });
  else others.push(first);
  for (const reply of others) expect(reply).toEqual({ status: 200, body: "approved" });
  await verify();
}

export function races(test: Step) {
  check(test, "B5 Sign-in removed while waiting ends both first decision and historical replay", async w => {
    const q = await request(w, await delivery(w));
    const verify = await oneDecision(w, q);
    await unchanged(w, () => revoked(w, q));
    await decide(q);
    await verify();
    await unchanged(w, () => revoked(w, q));
    await unchanged(w, () => decide(q));
  });

  check(test, "F3 Two blocked engines, one normalized delivery and one question", async w => {
    const d = await delivery(w);
    const prior = await observed(w);
    await engine(async other => {
      await w.owner.query("begin");
      await one(w.owner, "select id from os.jobs where id=$1 for no key update", [d.job]);
      const ids = await together(w, w.owner, [w.engine, other], "rollback", (c, i) =>
        scalar(c, "action_request", d.run, i ? "reply" : "test", d.artifact, null, d.slice),
      async () => { expect(await observed(w)).toEqual(prior); });
      const q = await unchanged(w, () => request(w, d, "probe"));
      expect(ids).toEqual([q.request, q.request]);
      await pending(w, q);
    });
  });

  check(test, "G5 A cancelled call and a timed-out call leave a fresh question", async w => {
    const q = await request(w, await delivery(w));
    const verify = await oneDecision(w, q);
    for (const reason of ["user request", "statement timeout"]) {
      await unchanged(w, async () => {
        await w.owner.query("begin");
        const { pid } = await one(w.owner, "select pg_backend_pid() pid from os.jobs where id=$1 for update", [q.job]);
        const reply = rpc("action_decide", answer(q));
        try {
          const caller = await blocked(w, pid, "os.jobs");
          if (reason === "user request") {
            expect(await one(w.reader, `select pg_cancel_backend(pid) sent from pg_stat_activity
              where datname=current_database() and usename='authenticator' and pid=$1
                and $2=any(pg_blocking_pids(pid))`, [caller, pid])).toEqual({ sent: true });
          }
          expect(await reply).toMatchObject({ body: {
            code: "57014", message: "canceling statement due to " + reason,
          } });
        } finally {
          await w.owner.query("rollback");
          await Promise.allSettled([reply]);
        }
      });
    }
    await decide(q);
    await verify();
  });

  for (const rollback of [true, false]) {
    check(test, "G4 Eight real callers behind one decision / " + (rollback ? "rollback" : "commit"), async w => {
      await race(w, await request(w, await delivery(w)), rollback);
    });
  }
}
