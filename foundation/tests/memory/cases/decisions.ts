import { isDeepStrictEqual } from "node:util";
import { setTimeout as pause } from "node:timers/promises";
import { expect } from "vitest";
import { anAccountMade, signedIn, theAccountRemoved } from "../../identity/fixtures/the-platform.ts";
import { call, move, one, stage } from "../../runs/fixtures/stage.ts";
import {
  accept, decide, deniedDecision, deny, denyDecision, fact, getDecision, offer, open, propose, read, rpc, transaction,
  unchanged, type Step,
} from "../fixtures/doors.ts";
import { badLines, edge, risky, tagged } from "../fixtures/samples.ts";
import { item, list, named } from "../fixtures/reading.ts";
import { beforeAct, event } from "../fixtures/effects.ts";

export function decisions(test: Step) {
  test("A A GET decides nothing, an array of decisions answers its first alone", 30_000, () => stage(async w => {
    const { run } = await open(w);
    const first = await propose(w, run);
    const second = await propose(w, run, { key: "paper" });
    const yes = { proposal: first, accept: true, reason: "Checked" };
    const no = { proposal: second, accept: false, reason: "Duplicate" };
    const decided = async () => (await w.reader.query(
      "select proposal_id, accepted, reason from os.memory_decisions where proposal_id in ($1,$2)", [first, second])).rows;
    const asked = await unchanged(w, () => getDecision(first, yes.reason));
    expect(asked.status).toBe(405);
    expect(await decided()).toEqual([]);
    // The data API hands the door the first object of a list and drops the rest without a word.
    expect(await rpc("memory_decide", [yes, no])).toEqual({ status: 200, body: 1 });
    expect(await decided()).toEqual([{ proposal_id: first, accepted: true, reason: yes.reason }]);
    expect(await rpc("memory_decide", no)).toEqual({ status: 200, body: null });
  }));

  test("A A stranger gets one answer before shape or a locked proposal, forged claims fail", 60_000, () => stage(async w => {
    const s = await open(w);
    const id = await propose(w, s.run);
    const account = await anAccountMade("memory");
    try {
      const other = await signedIn(account);
      const ask = (p: string | null, yes: boolean | null, why: string | null) =>
        unchanged(w, () => decide(p, yes, why, other));
      const missing = await ask(w.missing, true, null);
      deniedDecision(missing, "42501");
      await transaction(w.owner, async () => {
        await one(w.owner, "select id from os.memory_proposals where id=$1 for update", [id]);
        for (const [p, yes, why] of [[id, true, null], [id, false, null], [id, true, risky], [null, null, null]] as const) {
          expect(isDeepStrictEqual(await ask(p, yes, why), missing)).toBe(true);
        }
        const anon = await unchanged(w, () => decide(id, true, null, "the anon key"));
        expect(anon).toMatchObject({ status: 401, body: { code: "42501", message: "permission denied for schema os" } });
      });
    } finally {
      expect(await theAccountRemoved(account.id)).toMatch(/^2\d\d /);
    }
    await transaction(w.owner, async () => {
      await w.owner.query(`select set_config('request.jwt.claims',
        json_build_object('sub',sign_in,'role','authenticated')::text,true) from os.principals where is_ceo`);
      expect((await one(w.owner, "select os.fn_is_ceo() yes")).yes).toBe(false);
      await deny(w, call("memory_decide", id, true, null), "42501", undefined, w.owner);
    });
  }));

  test("A Decision shape, reason length, privacy and order before lookup and replay", 90_000, () => stage(async w => {
    const { run } = await open(w);
    const id = await propose(w, run);
    await denyDecision(w, id, null, null, "22023");
    await denyDecision(w, null, true, null, "22023");
    await denyDecision(w, w.missing, true, null, "22023");
    await denyDecision(w, id, false, null, "22023");
    for (const reason of [...badLines, ...tagged, "😀".repeat(301), " " + risky]) {
      await denyDecision(w, id, true, reason, "22023");
    }
    await denyDecision(w, w.missing, true, risky, "memory.looks_secret");
    const reason = "😀".repeat(300);
    expect(await decide(id, true, reason)).toEqual({ status: 200, body: 1 });
    expect((await one(w.reader, "select reason from os.memory_decisions where proposal_id=$1", [id])).reason).toBe(reason);
    await denyDecision(w, id, true, risky, "memory.looks_secret");
    await denyDecision(w, id, true, null, "memory.decided");
    await denyDecision(w, id, false, reason, "memory.decided");
  }));

  test("A His data request in repeatable read judges shape before isolation and isolation before the net", 40_000,
    () => stage(async w => {
      const id = await propose(w, (await open(w)).run);
      // PostgREST starts the transaction at this RPC's requested isolation.
      // Verify the actual server setting before calling the unchanged door.
      await w.owner.query(`create function os.memory_repeat(p uuid, r text) returns integer
        language plpgsql security invoker set default_transaction_isolation='repeatable read'
        set search_path=pg_catalog,pg_temp as $probe$
        begin
          if current_setting('transaction_isolation') <> 'repeatable read' then
            raise exception 'test did not reach repeatable read';
          end if;
          return os.memory_decide(p,true,r);
        end $probe$;
        revoke all on function os.memory_repeat(uuid,text) from public;
        grant execute on function os.memory_repeat(uuid,text) to authenticated`);
      try {
        const ask = (r: string | null) => unchanged(w, () => rpc("memory_repeat", { p: id, r }));
        const until = performance.now() + 15_000;
        let result = await ask(null);
        while (result.status === 404 && performance.now() < until) {
          await pause(100);
          result = await ask(null);
        }
        deniedDecision(result, "law.read_committed");
        deniedDecision(await ask(""), "22023");
        deniedDecision(await ask(risky), "law.read_committed");
      } finally {
        await w.owner.query("drop function os.memory_repeat(uuid,text)");
      }
    }));

  test("A Decisions survive job end and replay their original answer after two newer versions", 30_000, () => stage(async w => {
    const s = await open(w);
    const id = await propose(w, s.run);
    const stale = await propose(w, s.run, { headline: "canary other" });
    await move(w, "job", s.job, "cancelled");
    const first = await decide(id);
    expect(first).toEqual({ status: 200, body: 1 });
    expect(await unchanged(w, () => decide(id))).toEqual(first);
    await denyDecision(w, stale, true, null, "memory.moved_on");
    expect((await w.reader.query("select 1 from os.memory_decisions where proposal_id=$1", [stale])).rows).toEqual([]);
    const why = "Ç" + edge + "ş";
    const before = await beforeAct(w);
    const no = await decide(stale, false, why);
    expect(no).toEqual({ status: 200, body: null });
    await event(w, before, s, "refused", stale);
    const actor = (await one(w.reader, "select id from os.principals where is_ceo")).id;
    for (const [proposal_id, accepted, reason, entry_id] of [[id, true, null, id], [stale, false, why, null]]) {
      expect(await one(w.reader, "select *,isfinite(decided_at) finite from os.memory_decisions where proposal_id=$1",
        [proposal_id])).toEqual({ proposal_id, accepted, reason, entry_id, proposed_by: w.worker,
        decided_by: actor, decided_at: expect.any(Date), finite: true });
    }
    const next = await open(w);
    await accept(w, next.run, { replaces: 1, headline: "Second" }, 2);
    await accept(w, next.run, { replaces: 2, headline: "Third" }, 3);
    expect(await unchanged(w, () => decide(id))).toEqual(first);
    expect(await unchanged(w, () => decide(stale, false, why))).toEqual(no);
    await denyDecision(w, stale, true, why, "memory.decided");
    await denyDecision(w, stale, false, "canary", "memory.decided");
    await denyDecision(w, id, false, "canary", "memory.decided");
  }));

  test("A Withdrawal fences old proposals, a new job reuses the name at zero and replays without history", 30_000, () => stage(async w => {
    const s = await open(w);
    await accept(w, s.run);
    const stale = await propose(w, s.run, { replaces: 1 });
    const another = await propose(w, s.run, { replaces: 1, withdraws: true });
    await accept(w, s.run, { replaces: 1, withdraws: true }, 2);
    for (const id of [stale, another]) await denyDecision(w, id, true, null, "memory.moved_on");
    await move(w, "job", s.job, "cancelled");
    const fresh = await open(w);
    await list(w, fresh, [], 0);
    await deny(w, read(fresh.run, fact, "ink"), "memory.no_such_entry");
    for (const change of [{ withdraws: true }, { replaces: 2 }, { replaces: 2, withdraws: true }]) {
      await deny(w, offer(w, fresh.run, change), "memory.moved_on");
    }
    const request = w.id();
    const id = await accept(w, fresh.run, { request, headline: "New" }, 3);
    const replay = () => propose(w, fresh.run, { request, headline: "New", replaces: 0 });
    expect(await unchanged(w, replay)).toBe(id);
    await deny(w, offer(w, fresh.run, { request, headline: "New", replaces: 2 }), "memory.request_reused");
    await named(w, fresh, item(id, "ink", "New", null, 3), 3);
    await accept(w, fresh.run, { replaces: 3, headline: "Fourth" }, 4);
    await accept(w, fresh.run, { replaces: 4, headline: "Fifth" }, 5);
    expect(await unchanged(w, replay)).toBe(id);
    for (const replaces of [2, 5]) {
      await deny(w, offer(w, fresh.run, { request, headline: "New", replaces }), "memory.request_reused");
    }
    // The observer takes its snapshots outside the lock. A replay that
    // consults the entry history will hit the engine's lock timeout.
    await unchanged(w, () => transaction(w.owner, async () => {
      await w.owner.query("lock table os.memory_entries in access exclusive mode");
      await transaction(w.engine, async () => {
        await w.engine.query("set local lock_timeout='1s'");
        expect(await replay()).toBe(id);
      });
    }));
    expect(await one(w.reader, "select base,replaces from os.memory_proposals where id=$1", [id]))
      .toEqual({ base: 2, replaces: 0 });
  }));
}
