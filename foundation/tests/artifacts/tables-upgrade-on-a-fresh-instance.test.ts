import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Client } from "pg";
import { afterAll, describe, expect, it } from "vitest";
import {
  acquireHostLock, connectionString, destroyInstance, instanceStatus, makeInstance, setLogins,
} from "@dxb-foundation/bench";
import { applyChain, keptOf, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { installer, scene } from "../birth/fixtures/scene.ts";
import { one } from "../runs/fixtures/stage.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { previousRoot } from "../outward/fixtures/installation.ts";
import { birth } from "./fixtures/tables.ts";

const db = join(import.meta.dirname, "../../../db");
const schema = [
  "0001-roles.sql", "0002-os.sql", "0003-definer-functions-closed.sql", "0004-liveness.sql",
  "0005-broadcast.sql", "0006-clock.sql", "0007-clock-engine.sql", "0008-principals.sql",
  "0009-his-sign-in.sql", "0010-who-is-dealt-with.sql", "0011-accounts.sql", "0012-who-works.sql",
  "0013-the-menu-and-the-register.sql", "0014-what-stands-fixed.sql", "0015-what-the-system-tells.sql",
  "0016-jobs-parts-and-the-law.sql", "0017-runs-and-the-claim.sql", "0018-the-desk.sql", "0019-memory.sql",
  "0020-the-birth.sql", "0021-the-halal-screen.sql",
];
const migration = "0022-what-a-job-makes.sql";
let target: { connectionString: string };
const refused = { state: "file-failed", file: migration, applied: [] };
const order = ["jobs", "runs", "tool_calls", "desk_entries", "desk_inputs"];

// Only a schema and its guards stand before the functions pass. Occupy
// the six old signatures, without installing a copy of their behaviour.
const tail = "uuid,text,uuid,text,text,integer,boolean,integer[],text[],text[]";
const old = ["call_start(uuid,uuid)", "desk_write(uuid," + tail + ")", "fn_desk_write(uuid,uuid,uuid,uuid," + tail + ")",
  "desk_read(uuid,integer)", "desk_open(uuid,integer)", "desk_headlines(uuid,text,integer)"];

async function prepare(owner: Client, root: string) {
  mkdirSync(join(root, "schema"));
  const stage = (file: string) => copyFileSync(join(db, "schema", file), join(root, "schema", file));
  schema.forEach(stage);
  expect(await applyChain({ root, target })).toMatchObject({ state: "applied", standing: 21, applied: schema });
  stage(migration);
  await owner.query(`set role os_owner;
    insert into os.seat_roles values (gen_random_uuid(),'zor','Zor','Torva','walled');
    insert into os.job_types select gen_random_uuid(),'ziv','Ziv','Ziv',id from os.seat_roles;
    insert into os.event_types values ('job.cancelled'),('job.routed'),('job.working'),('job.waiting')`);
  for (const signature of old) {
    await owner.query("create function os." + signature + " returns void language plpgsql as $$begin return; end$$");
  }
}

async function newJob(c: Client) {
  return (await one(c, `insert into os.jobs(id,company_id,job_type_id,came_through,giver_id,owner_id,value_tier,priority,status)
    select gen_random_uuid(),c.id,t.id,'ceo',p.id,p.id,'normal',0,'received'
    from os.companies c,os.job_types t,os.principals p where p.is_ceo returning id`)).id as string;
}

async function part(c: Client, job: string, rule: string | null) {
  return (await one(c, `insert into os.parts(id,job_id,company_id,kind,origin,rule,mandatory,lane,seat_role_id,status,attempts,cap)
    select gen_random_uuid(),j.id,j.company_id,'work',case when $2::text is null then 'own' else 'class' end,
      $2,true,'seat',s.id,'waiting',0,3 from os.jobs j,os.seat_roles s where j.id=$1 returning id`, [job, rule])).id as string;
}

async function move(c: Client, id: string, status: string, on: string | null = null) {
  const row = await one(c, `insert into os.events(type,actor_id,company_id,job_id,payload)
    select $2,owner_id,company_id,id,jsonb_strip_nulls(jsonb_build_object('from',status,'on',$3::text))
      from os.jobs where id=$1 returning id`, [id, "job." + status, on]);
  expect((await c.query("update os.jobs set status=$2,status_event_id=$3,waits_on=$4 where id=$1",
    [id, status, row.id, on])).rowCount).toBe(1);
}

async function refuse(c: Client, root: string) {
  for (const kind of ["choice", "approval", "ceo.choice", "client.approval"]) {
    const job = await newJob(c);
    if (kind.includes(".")) await part(c, job, kind);
    else {
      await c.query("begin");
      await move(c, job, "routed");
      await move(c, job, "working");
      await move(c, job, "waiting", kind);
      await c.query("commit");
    }
    const before = await snapshotOf(target);
    const rows = await rowsOf(target);
    expect(await applyChain({ target, root }), kind).toMatchObject(refused);
    expect(await snapshotOf(target)).toEqual(before);
    expect(await rowsOf(target)).toEqual(rows);
    await c.query("begin");
    await move(c, job, "cancelled");
    await c.query("commit");
  }
}

async function desk(c: Client) {
  const job = await newJob(c);
  const target = await part(c, job, null);
  const entries = await c.query(`insert into os.desk_entries(job_id,number,request_id,kind,part_id,actor_id,
      closes,headline,body,written_at)
    select j.id,n,gen_random_uuid(),case when n=1 then 'brief' else 'spec' end,
      case when n=2 then $2::uuid end,j.owner_id,false,'Ziv','Torva',now()
    from os.jobs j cross join generate_series(1,2) n where j.id=$1`, [job, target]);
  expect(entries.rowCount).toBe(2);
  await c.query("insert into os.desk_inputs(job_id,spec,number,entry,place,why) values ($1,2,1,1,null,'Ziv')", [job]);
  return job;
}

// Observe the actual backend, including the prefix of table locks it
// already holds. A first read of jobs could miss the pending question.
async function blocked(c: Client, table: string, prefix?: string[], holder?: number) {
  const end = Date.now() + 15_000;
  do {
    const { rows } = await c.query(`select l.pid,array(
      select distinct t.relname::text from pg_locks b join pg_class t on b.relation=t.oid
        where b.pid=l.pid and b.granted and t.relnamespace='os'::regnamespace and t.relname=any($2)
          and b.mode in ('ShareLock','ShareRowExclusiveLock','ExclusiveLock','AccessExclusiveLock')) held,
      exists(select 1 from pg_locks b where b.pid=l.pid and b.relation=l.relation and b.mode='AccessShareLock'
        and b.granted) as read_first
      from pg_locks l where l.locktype='relation' and l.relation=$1::regclass
        and not l.granted and coalesce($3::int,pg_backend_pid())=any(pg_blocking_pids(l.pid))`,
    ["os." + table, order, holder ?? null]);
    if (rows.length === 1) {
      if (prefix) {
        expect(rows[0].held.sort(), table).toEqual([...prefix].sort());
        if (table === "jobs") expect(rows[0].read_first).toBe(false);
      }
      return rows[0].pid as number;
    }
  } while (Date.now() < end);
  throw new Error("no observed wait on os." + table);
}

async function lockOrder(c: Client, root: string, job: string) {
  const sql = readFileSync(join(root, "schema", migration), "utf8");
  await installer(async file => {
    for (const [i, table] of order.entries()) {
      await c.query("begin");
      await c.query("lock table os." + table + " in row exclusive mode");
      await file.query("begin");
      const installing = file.query(sql);
      const settled = Promise.allSettled([installing]);
      try {
        await blocked(c, table, order.slice(0, i));
        await c.query("rollback");
        await installing;
      } finally {
        await c.query("rollback");
        await settled;
        await file.query("rollback");
      }
    }
    // A row enters an old wait while the migration is starting.
    await c.query("begin");
    await move(c, job, "routed");
    await move(c, job, "working");
    await move(c, job, "waiting", "choice");
    const upgrade = applyChain({ target, root });
    const settled = Promise.allSettled([upgrade]);
    try {
      await blocked(c, "jobs", []);
      await c.query("commit");
      expect(await upgrade).toMatchObject(refused);
    } finally { await c.query("rollback"); await settled; }
    await c.query("begin");
    await move(c, job, "working");
    await c.query("commit");

    // Reverse the order. The old writer must wait even if 0022 rolls back.
    await file.query("begin");
    await file.query(sql);
    await c.query("begin");
    const writing = newJob(c);
    const done = Promise.allSettled([writing]);
    try {
      await blocked(file, "jobs");
      await file.query("rollback");
      expect(await writing).toBeTypeOf("string");
    } finally {
      await file.query("rollback");
      await done;
      await c.query("rollback");
    }
  });
}

async function upgrade(c: Client, root: string, job: string) {
  const saved = await rowsOf(target);
  await c.query("begin");
  // A second wait is rolled back. The insert queues behind the file
  // while a different holder blocks its final table.
  await move(c, job, "waiting", "approval");
  await installer(async last => installer(async writer => {
    await last.query("set role os_owner; begin; lock table os.desk_inputs in row exclusive mode");
    await writer.query("set role os_owner; begin");
    const file = applyChain({ target, root });
    const waiting = [Promise.allSettled([file] as Promise<unknown>[])];
    try {
      await blocked(c, "jobs", []);
      await c.query("rollback");
      const pid = await blocked(last, "desk_inputs", order.slice(0, -1));
      const writing = newJob(writer);
      waiting.push(Promise.allSettled([writing]));
      await blocked(last, "jobs", undefined, pid);
      await last.query("rollback");
      expect(await file).toMatchObject({ state: "applied", applied: [migration], standing: 22 });
      expect(await writing).toBeTypeOf("string");
    } finally {
      await c.query("rollback");
      await last.query("rollback");
      await Promise.all(waiting);
      await writer.query("rollback");
    }
  }));
  expect(keptOf(saved, await rowsOf(target))).toMatchObject({ lost: [], back: [] });
  expect(await one(c, "select * from os.desk_inputs where job_id=$1", [job])).toEqual({
    job_id: job, spec: 2, number: 1, entry: 1, artifact: null, place: null, why: "Ziv",
  });
  for (const signature of old) {
    expect(await one(c, "select to_regprocedure($1) is null gone", ["os." + signature])).toEqual({ gone: true });
  }
}

describe("piece 26 — the twenty-second file over standing rows", () => {
  afterAll(async () => {
    const lock = acquireHostLock();
    try {
      await destroyInstance(lock);
      expect(await instanceStatus()).toEqual({ state: "absent" });
    } finally { lock.release(); }
  }, 120_000);

  it("T 0022 refuses both orphan waits and both live gates, locks in order, keeps the desk and bears a client job",
    { timeout: 330_000 }, async () => {
      const root = mkdtempSync(join(tmpdir(), "artifact-upgrade-"));
      const lock = acquireHostLock();
      try {
        await destroyInstance(lock);
        await makeInstance(lock);
        target = { connectionString: connectionString() };
        await installer(async c => {
          await prepare(c, root);
          await refuse(c, root);
          const job = await desk(c);
          await lockOrder(c, root, job);
          await upgrade(c, root, job);
        });
        expect(await applyChain({ root: previousRoot(), target })).toMatchObject({ state: "applied", standing: 22, applied: [] });
        await setLogins(lock);
        await scene(async w => { await birth(w); });
      } finally {
        lock.release();
        removeTheChainRoots();
        rmSync(root, { recursive: true, force: true });
      }
    });
});
