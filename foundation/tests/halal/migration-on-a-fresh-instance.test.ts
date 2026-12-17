import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Client } from "pg";
import { afterAll, describe, expect, it } from "vitest";
import {
  acquireHostLock, connectionString, destroyInstance, instanceStatus, makeInstance,
} from "@dxb-foundation/bench";
import { applyChain, keptOf, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { installer } from "../birth/fixtures/scene.ts";
import { one } from "../runs/fixtures/stage.ts";

const db = join(import.meta.dirname, "../../../db/schema");
const schema = [
  "0001-roles.sql", "0002-os.sql", "0003-definer-functions-closed.sql", "0004-liveness.sql",
  "0005-broadcast.sql", "0006-clock.sql", "0007-clock-engine.sql", "0008-principals.sql",
  "0009-his-sign-in.sql", "0010-who-is-dealt-with.sql", "0011-accounts.sql", "0012-who-works.sql",
  "0013-the-menu-and-the-register.sql", "0014-what-stands-fixed.sql", "0015-what-the-system-tells.sql",
  "0016-jobs-parts-and-the-law.sql", "0017-runs-and-the-claim.sql", "0018-the-desk.sql", "0019-memory.sql",
  "0020-the-birth.sql",
];
const migration = "0021-the-halal-screen.sql";
const target = { connectionString: connectionString() };
const refused = { state: "file-failed", file: migration, applied: [] };
const applied = { state: "applied", applied: [migration], standing: 21 };

// Use the schema guards at 0020 and just the event words for these moves.
// No door or new vocabulary gets to prepare its own upgrade.
async function atTwenty(run: (owner: Client, root: string) => Promise<void>) {
  const root = mkdtempSync(join(tmpdir(), "halal-upgrade-"));
  const lock = acquireHostLock();
  try {
    await destroyInstance(lock);
    try {
      await makeInstance(lock);
      mkdirSync(join(root, "schema"));
      const stage = (file: string) => copyFileSync(join(db, file), join(root, "schema", file));
      schema.forEach(stage);
      expect(await applyChain({ root, target })).toMatchObject({ state: "applied", standing: 20, applied: schema });
      stage(migration);
      await installer(async c => {
        await c.query(`set role os_owner;
          insert into os.seat_roles values (gen_random_uuid(),'zor','Zor','Torva','walled');
          insert into os.job_types select gen_random_uuid(),'ziv','Ziv','Ziv',id from os.seat_roles;
          insert into os.event_types values ('job.cancelled'),('job.failed'),('job.routed'),('job.working'),
            ('job.delivered'),('job.closed'),('job.waiting')`);
        await run(c, root);
      });
    } finally {
      await destroyInstance(lock);
      expect(await instanceStatus()).toEqual({ state: "absent" });
    }
  } finally {
    lock.release();
    rmSync(root, { recursive: true, force: true });
  }
}

async function newJob(c: Client) {
  return (await one(c, `insert into os.jobs(id,company_id,job_type_id,came_through,giver_id,owner_id,value_tier,priority,status)
    select gen_random_uuid(),c.id,t.id,'ceo',p.id,p.id,'normal',0,'received'
    from os.companies c,os.job_types t,os.principals p where p.is_ceo returning id`)).id as string;
}

async function move(c: Client, id: string, status: string) {
  const on = status === "waiting" ? "choice" : null;
  await c.query("begin");
  try {
    const row = await one(c, `insert into os.events(type,actor_id,company_id,job_id,payload)
      select $2,owner_id,company_id,id,jsonb_strip_nulls(jsonb_build_object('from',status,'on',$3::text))
        from os.jobs where id=$1 returning id`, [id, "job." + status, on]);
    expect((await c.query("update os.jobs set status=$2,status_event_id=$3,waits_on=$4 where id=$1",
      [id, status, row.id, on])).rowCount).toBe(1);
    await c.query("commit");
  } finally { await c.query("rollback"); }
}

async function blocked(c: Client, migrationWaiting: boolean) {
  const end = Date.now() + 15_000;
  do {
    const { rows } = await c.query(`select l.pid,exists(select 1 from pg_locks b where b.pid=l.pid
        and b.relation=l.relation and b.mode='AccessShareLock' and b.granted) as read_first
      from pg_locks l where l.locktype='relation' and l.relation='os.jobs'::regclass
        and not l.granted and pg_backend_pid()=any(pg_blocking_pids(l.pid))`);
    if (rows.length) {
      expect(rows).toHaveLength(1);
      // chain/src/run.ts applies each file in its own session. The identity
      // and ledger queries never touch jobs. A granted read lock on jobs
      // in this waiting backend therefore belongs to the file itself.
      if (migrationWaiting) expect(rows[0].read_first).toBe(false);
      return;
    }
  } while (Date.now() < end);
  throw new Error("no wait on os.jobs");
}

describe("piece 25 — 0021 over jobs at 0020", () => {
  afterAll(async () => {
    const lock = acquireHostLock();
    try {
      await destroyInstance(lock);
      expect(await instanceStatus()).toEqual({ state: "absent" });
    } finally { lock.release(); }
  }, 120_000);

  it("T 0021 refuses each live status whole and preserves every ended status and an open screened job",
    { timeout: 420_000 }, () => atTwenty(async (c, root) => {
      const job = await newJob(c);
      for (const status of ["received", "routed", "working", "waiting"]) {
        if (status !== "received") await move(c, job, status);
        const before = await snapshotOf(target);
        const rows = await rowsOf(target);
        expect(await applyChain({ target, root }), status).toMatchObject(refused);
        expect(await snapshotOf(target)).toEqual(before);
        expect(await rowsOf(target)).toEqual(rows);
      }
      await move(c, job, "cancelled");
      await move(c, await newJob(c), "failed");
      for (const close of [false, true]) {
        const id = await newJob(c);
        for (const state of ["routed", "working", "delivered"]) await move(c, id, state);
        if (close) await move(c, id, "closed");
      }
      const screened = await newJob(c);
      expect((await c.query(`insert into os.parts(id,job_id,company_id,kind,origin,rule,mandatory,lane,seat_role_id,status,attempts,cap)
        select gen_random_uuid(),j.id,j.company_id,'check','class','halal.screen',true,'seat',s.id,'waiting',0,3
        from os.jobs j,os.seat_roles s where j.id=$1`, [screened])).rowCount).toBe(1);
      // One screened neighbour must not stand in for every open job.
      const bare = await newJob(c);
      const before = await snapshotOf(target);
      const mixed = await rowsOf(target);
      expect(await applyChain({ target, root })).toMatchObject(refused);
      expect(await snapshotOf(target)).toEqual(before);
      expect(await rowsOf(target)).toEqual(mixed);
      await move(c, bare, "cancelled");
      const old = await rowsOf(target);
      expect(await applyChain({ target, root })).toMatchObject(applied);
      expect(keptOf(old, await rowsOf(target))).toMatchObject({ lost: [], back: [] });
    }));

  for (const finish of ["commit", "rollback"]) {
    it("T 0021 waits before looking at a job writer, then sees its " + finish, { timeout: 420_000 },
      () => atTwenty(async (c, root) => {
        const before = await snapshotOf(target);
        await c.query("begin");
        const id = await newJob(c);
        const upgrade = applyChain({ target, root });
        const settled = Promise.allSettled([upgrade]);
        try {
          await blocked(c, true);
          await c.query(finish);
        } finally {
          await c.query("rollback");
          await settled;
        }
        expect(await upgrade).toMatchObject(finish === "commit" ? refused : applied);
        expect((await c.query("select id from os.jobs")).rows).toEqual(finish === "commit" ? [{ id }] : []);
        if (finish === "commit") {
          expect(await snapshotOf(target)).toEqual(before);
          expect(await applyChain({ target, root })).toMatchObject(refused);
        }
      }));

    it("T A writer waits for the jobs lock through the file's " + finish, { timeout: 420_000 },
      () => atTwenty(async (c, root) => installer(async writer => {
        await writer.query("set role os_owner; begin");
        await c.query("begin");
        try {
          // Hold the real file open at the end of its own transaction.
          await c.query(readFileSync(join(root, "schema", migration), "utf8"));
          const writing = newJob(writer);
          const settled = Promise.allSettled([writing]);
          try {
            await blocked(c, false);
            await c.query(finish);
          } finally {
            await c.query("rollback");
            await settled;
          }
          expect(await writing).toBeTypeOf("string");
        } finally {
          await c.query("rollback");
          await writer.query("rollback");
        }
      })));
  }
});
