import { describe, expect } from "vitest";
import { applyChain } from "@dxb-foundation/chain";
import { pair, respond, sentBack } from "../artifacts/fixtures/decision.ts";
import { ask, end, gate, open } from "../artifacts/fixtures/world.ts";
import { born, mail, type Scene } from "../birth/fixtures/scene.ts";
import { check } from "../birth/fixtures/screened.ts";
import { columnOf, ledgerToTheInstant, valueOf } from "../chain/fixtures/looking.ts";
import { meet } from "../desk/fixtures/barrier.ts";
import { resumed, status } from "../halal/fixtures/answers.ts";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import { call, move, one, scalar, take } from "../runs/fixtures/stage.ts";
import { chainFiles, migration, repeat, target } from "./fixtures/installation.ts";
import { atFile22, refuses } from "./fixtures/installation-upgrade.ts";

const oldHistory = ["jobs", "parts", "runs", "desk_reads", "events", "screenings", "job_births",
  "artifacts", "asks", "ask_versions", "choices"];

// A new nullable member can change a whole row's representation. Select
// exactly the old columns and include every value, including original times.
async function history(w: Scene) {
  const projection = await columnOf(w.reader, `select 'select '||quote_literal(c.relname)||'||row('||
    string_agg(quote_ident(a.attname),',' order by a.attnum)||')::text from os.'||quote_ident(c.relname)
    from pg_class c join pg_attribute a on c.oid=a.attrelid and a.attnum>0 and not a.attisdropped
    where c.relnamespace='os'::regnamespace and c.relname=any($1) group by c.relname`, [oldHistory]);
  expect(projection).toHaveLength(oldHistory.length);
  const statement = projection.join(" union all ") + " order by 1";
  const before = await columnOf(w.reader, statement);
  for (const table of oldHistory) expect(before.some(s => s.startsWith(table + "(")), table).toBe(true);
  return async () => {
    expect(await columnOf(w.reader, statement)).toEqual(before);
  };
}

describe("piece 27 — preserve a populated 0022, including historical choice and order rows", () => {
  const test = atFile22();
  check(test, "A Each reserved class collides on an open job, an existing client gate without an ask remains legal", async w => {
    const job = await born(w, mail(w));
    const sql = chainFiles("schema")[migration];
    expect(sql, migration).toBeTypeOf("string");
    for (const rule of ["delivery.screen", "delivery.final", "test.probe"]) {
      // The collision is local to this transaction. No planted reserved
      // part survives to affect a later refusal or the positive control.
      await w.owner.query("begin");
      try {
        await open(w, job, { origin: "class", rule, seat_role: w.seat });
        await expect(w.owner.query(sql), rule).rejects.toMatchObject({ code: "55000", message: "0023: reserved rule" });
      } finally { await w.owner.query("rollback"); }
    }
    await open(w, job, { origin: "class", rule: "client.approval", seat_role: w.seat });
    await move(w, "job", job, "cancelled");
  });

  check(test, "A Refuse a release wait and stranded delivery, then preserve the original closed job and its history", async w => {
    const job = await pair(w);
    const seat = await gate(w, job, "choice");
    expect((await w.engine.query(...call("desk_read", seat.run, 20_000))).rows.length).toBeGreaterThan(0);
    const question = await ask(w, seat.run, "choice", [2,1]);
    await sentBack(w, seat.run);
    await respond(w, "choice", question, 2, true);
    await resumed(w, job);
    await end(w, await take(w, seat.part));
    expect(await scalar(w.owner, "job_transition", job, "waiting", w.worker, "release", null)).toMatch(/^[1-9]\d*$/);
    await status(w, job, "waiting", "release");
    await refuses("release wait");
    await move(w, "job", job, "working");
    await move(w, "job", job, "delivered");
    await refuses("delivered job");

    // In one ordering the last 0022 writer commits while 0023 is waiting.
    // The file must see that commit, including inside the waiting statement.
    const sql = chainFiles("schema")[migration];
    expect(sql, migration).toBeTypeOf("string");
    await w.owner.query("begin");
    try {
      await move(w, "job", job, "closed");
      await w.reader.query("begin");
      // Observe from the engine connection because the installer is blocked.
      await meet({ ...w, reader: w.engine }, w.owner, w.reader, "commit",
        () => w.reader.query(sql));
    } finally {
      await w.owner.query("rollback");
      await w.reader.query("rollback");
    }
    await status(w, job, "closed");
    const sameHistory = await history(w);
    const ledger = await ledgerToTheInstant(w.reader);
    expect(ledger).toHaveLength(23);
    const oldDesk = await valueOf(w.reader, "select 'os.desk_read(uuid,integer)'::regprocedure::oid");
    expect(await applyChain({ root: REAL_ROOT, target: target() })).toMatchObject({
      state: "applied", applied: [migration], standing: 23, reference: 6,
    });
    expect(await ledgerToTheInstant(w.reader)).toEqual(expect.arrayContaining([...ledger]));
    await sameHistory();
    expect(await valueOf(w.reader, "select 'os.desk_read(uuid,integer)'::regprocedure::oid")).not.toBe(oldDesk);
    expect(await one(w.reader, "select kind,sending from os.asks where id=$1", [question]))
      .toEqual({ kind: "choice", sending: null });
    expect(await one(w.reader, "select subject,artifact,manifest_hash from os.screenings where job_id=$1", [job]))
      .toEqual({ subject: "order", artifact: null, manifest_hash: null });
    expect(await one(w.reader, "select slice_key,event_at from os.desk_reads where run_id=$1 and what='slice'", [seat.run]))
      .toEqual({ slice_key: null, event_at: null });
    for (const table of ["job_completion_terms", "job_completions", "delivery_receipts", "releases", "outbox"]) {
      expect(await valueOf(w.reader, "select count(*)::int from os." + table), table).toBe(0);
    }
    await repeat();
  });
});
