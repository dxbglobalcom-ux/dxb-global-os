import { expect } from "vitest";
import { check, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { endings } from "../../desk/fixtures/barrier.ts";
import { refusal, rejected, rpc, transaction } from "../../memory/fixtures/doors.ts";
import { insert, one } from "../../runs/fixtures/stage.ts";
import { blocked, gate, rolledBack } from "../fixtures/gate.ts";
import { request, writeRuling, type Term } from "../fixtures/rulings.ts";
import { still, watch } from "../fixtures/watch.ts";

type Body = ReturnType<typeof request>;
const write = (q: Body) => rpc("ruling_write", q);
const ok = (body: number) => ({ status: 200, body });
const terms: Term[] = [["zildor", "word"], ["vexta", "anywhere"]];

async function before(w: Scene) {
  const prior = await watch(w);
  const ids = await one(w.reader, `select array(select id from os.events) events,
    array(select id from realtime.messages) messages,array(select id from os.rulings) rulings,
    (select count(*)::int from os.ruling_terms) terms`);
  return { prior, ids };
}

// Account for exactly one committed writing, including a race's loser.
async function written(w: Scene, snapshot: Awaited<ReturnType<typeof before>>, q: Body, version: number) {
  const { prior, ids } = snapshot;
  const after = await watch(w);
  for (const [table, previous] of Object.entries(prior)) {
    if (!["rulings", "ruling_terms", "messages", "events"].includes(table)) expect(after[table], table).toEqual(previous);
  }
  const row = await one(w.reader, `select id,number,key,base,version,before,withdraws,covers,reach,refuses,written_by,
    isfinite(written_at) finite from os.rulings where id<>all($1::uuid[])`, [ids.rulings]);
  const { id, number } = row;
  expect(row).toEqual({ id: expect.any(String), number: expect.any(String), key: q.key, base: q.base, version,
    before: q.base || null, withdraws: q.withdraws, covers: q.covers, reach: q.reach, refuses: q.refuses, written_by: w.ceo, finite: true });
  const expected = (q.phrases ?? []).map((phrase, i) => ({ number: i + 1, phrase, match: q.matches![i] }));
  expect((await w.reader.query("select number,phrase,match from os.ruling_terms where ruling_id=$1 order by number",
    [id])).rows).toEqual(expected);
  expect(await one(w.reader, "select count(*)::int n from os.ruling_terms")).toEqual({ n: ids.terms + expected.length });
  expect(await one(w.reader, `select type,actor_id,job_id,company_id,client_id,part_id,run_id,payload,look_failed
    from os.events where id<>all($1::bigint[])`, [ids.events])).toEqual({ type: "ruling.written", actor_id: w.ceo,
    job_id: null, company_id: null, client_id: null, part_id: null, run_id: null, payload: { ruling: id }, look_failed: null });
  const look = await one(w.reader, `select id,topic,event,private,extension,payload
    from realtime.messages where id<>all($1::uuid[])`, [ids.messages]);
  expect(look).toEqual({ id: expect.any(String), topic: "os:shared", event: "look",
    private: true, extension: "broadcast", payload: { id: look.id } });
  return { id, number, key: q.key, version, covers: q.covers, reach: q.reach, refuses: q.refuses };
}

function lifecycle(test: Step) {
  check(test, "R5 Versions, replay, withdrawal and return with one shared event apiece", async w => {
    const key = "viska";
    const current = async () => (await w.owner.query("select * from os.fn_rulings_in_force() order by key collate \"C\"")).rows;
    expect(await current()).toEqual([]);
    const inForce = async (version?: Record<string, unknown>) => {
      expect(await still(w, current)).toEqual(version ? [version] : []);
    };
    const next = async (q: Body, version: number) => {
      const prior = await before(w);
      expect(await write(q)).toEqual(ok(version));
      const row = await written(w, prior, q, version);
      await inForce(q.withdraws ? undefined : row);
      expect(await still(w, () => write(q))).toEqual(ok(version));
      return row;
    };
    const moved = async (q: Body) => {
      const answer = await still(w, () => write(q));
      expect(answer.status).toBe(400);
      refusal("ruling_write", "ruling.moved_on", answer.body as Record<string, unknown>);
      expect(/zildor|vexta|viska|qenlu/i.test(JSON.stringify(answer))).toBe(false);
    };
    const original = request(key, terms);
    const first = await next(original, 1);
    for (const changes of [
      // ZILDOR retains a capital I in form. Zildor has exactly the
      // original form but different letters, as does QENLU for Qenlu.
      { covers: "QENLU" }, { phrases: ["Zildor", "vexta"] },
      { covers: "Zoq" }, { reach: "client" }, { phrases: ["ZILDOR", "vexta"] },
      { matches: ["start", "anywhere"] }, { refuses: true },
    ]) await moved({ ...original, ...changes });
    await moved(request(key, [terms[1], terms[0]]));
    await moved(request(key));
    await moved(request(key, terms, { base: 2 }));
    await inForce(first);
    const second = await next(request(key, [], { base: 1, reach: "own", refuses: true }), 2);
    await moved(original);
    await moved(request(key, terms, { base: 1, reach: "own", refuses: true }));
    await inForce(second);
    const withdrawn = request(key, [], { base: 2, withdraws: true });
    await next(withdrawn, 3);
    await moved({ ...withdrawn, base: 3 });
    expect(await still(w, () => write(withdrawn))).toEqual(ok(3));
    await moved(request(key, [], { base: 2 }));
    await inForce();
    const fourth = await next(request(key, terms, { base: 3, reach: "client" }), 4);
    await moved(withdrawn);
    await inForce(fourth);
  });

  check(test, "R6 A signed list takes a savepoint, never a later term or a term on a withdrawal", async w => {
    const term = (ruling_id: string, number: number) => insert("ruling_terms",
      { ruling_id, number, phrase: "qival", match: "word" });
    const guarded = async (query: ReturnType<typeof term>) => {
      const error = await still(w, () => rejected(w.owner, query));
      expect(error).toMatchObject({ code: "23001", where: expect.stringMatching(/\bfn_ruling_signed\(\)/) });
    };
    const key = w.id();
    await w.owner.query("begin");
    try {
      const row = await writeRuling(w.owner, key, terms, { inTransaction: true });
      await w.owner.query("savepoint next_term");
      await w.owner.query(...term(row.id, 3));
      await w.owner.query("release next_term");
      const { xid } = await one(w.owner, "select pg_current_xact_id()::text xid");
      await w.owner.query("commit");
      expect(await one(w.reader, `select signed_in::text xid, (select count(*)::int from os.ruling_terms
        where ruling_id=$1) n from os.rulings where id=$1`, [row.id])).toEqual({ xid, n: 3 });
    } finally { await w.owner.query("rollback"); }
    const original = await writeRuling(w.owner, w.id(), terms);
    await guarded(term(original.id, 3));
    const empty = await writeRuling(w.owner, w.id());
    await guarded(term(empty.id, 1));
    await transaction(w.owner, async () => {
      const withdrawal = await writeRuling(w.owner, key, [], { inTransaction: true, base: 1, withdraws: true });
      await guarded(term(withdrawal.id, 1));
    });
    for (const change of [-1, 1]) {
      await guarded([`insert into os.rulings(id,key,base,version,withdraws,covers,reach,refuses,written_by,written_at,signed_in)
        values(gen_random_uuid(),$1,0,1,false,'Qov','all',true,$2,now(),(pg_current_xact_id()::text::bigint+$3::int)::text::xid8)`,
        [w.id(), w.ceo, change]]);
    }
  });
}

function together(test: Step) {
  check(test, "R7 Concurrent writes, both orders, replay and distinct keys, commit and rollback", async w => {
    for (const end of endings) for (const reversed of [true, false]) for (const mode of ["same", "other", "distinct"]) {
      const key = w.id();
      const base = mode === "other" ? 1 : 0;
      if (base === 1) await writeRuling(w.owner, key);
      const left = request(key, terms, { base, covers: "Xeva" });
      const right = mode === "same" ? left :
        request(mode === "distinct" ? w.id() : left.key, [], { base, covers: "Tivu", reach: "client" });
      const [first, second] = reversed ? [right, left] : [left, right];
      const prior = await before(w);
      await gate(w, "rulings", end === "rollback", async holder => {
        const calls = [write(first)];
        try {
          const leader = await blocked(w, holder);
          expect((await w.owner.query("select id from os.principals where is_ceo for share skip locked")).rows).toEqual([]);
          await one(w.owner, "select id from os.principals where is_ceo for key share nowait");
          await one(w.owner, "select id from os.principals where id=$1 for update nowait", [w.actor]);
          calls.push(write(second));
          await blocked(w, leader, "os.principals");
          expect(await watch(w)).toEqual(prior.prior);
        } finally {
          await w.owner.query("rollback");
          await Promise.allSettled(calls);
        }
        const [a, b] = await Promise.all(calls);
        if (end === "rollback") rolledBack(a);
        else expect(a).toEqual(ok(base + 1));
        if (end === "commit" && mode === "other") {
          expect(b.status).toBe(400);
          refusal("ruling_write", "ruling.moved_on", b.body as Record<string, unknown>);
        } else expect(b).toEqual(ok(base + 1));
      });
      if (mode === "distinct" && end === "commit") {
        expect((await w.reader.query("select key,covers from os.rulings where key in ($1,$2) order by number",
          [first.key, second.key])).rows).toEqual([{ key: first.key, covers: first.covers }, { key: second.key, covers: second.covers }]);
      } else await written(w, prior, end === "commit" ? first : second, base + 1);
    }
  });

  check(test, "R8 A fault after the version, each term or the event leaves no writing or broadcast", async w => {
    const q = request(w.id(), terms);
    for (const [table, condition] of [
      ["rulings", "true"], ["ruling_terms", "new.number=1"], ["ruling_terms", "new.number=2"],
      ["events", "new.type='ruling.written'"],
    ]) {
      await plant(w, "after insert", table, `if ${condition} then raise exception 'vexa' using errcode='P0025'; end if;`,
        async () => {
          expect(await still(w, () => write(q))).toMatchObject({ body: { code: "P0025", message: "vexa" } });
        });
    }
    const prior = await before(w);
    expect(await write(q)).toEqual(ok(1));
    await written(w, prior, q, 1);
  });
}

export { lifecycle, together };
