import { rootAt } from "../tells/fixtures/before-memory.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";
import { afterAll, describe, expect, it } from "vitest";
import {
  acquireHostLock, assertFoundationTarget, connectionString, destroyInstance, instanceStatus, makeInstance,
} from "@dxb-foundation/bench";
import { applyChain, keptOf, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { PROVED_GONE_MS, removeTheInstanceAndProveItGone } from "../bench/fixtures/real-bench.ts";
import { DESTROY_MS } from "../roles/fixtures/the-run.ts";

const real = fileURLToPath(new URL("../../../db/", import.meta.url));
const schema = [
  "0001-roles.sql", "0002-os.sql", "0003-definer-functions-closed.sql", "0004-liveness.sql",
  "0005-broadcast.sql", "0006-clock.sql", "0007-clock-engine.sql", "0008-principals.sql",
  "0009-his-sign-in.sql", "0010-who-is-dealt-with.sql", "0011-accounts.sql", "0012-who-works.sql",
  "0013-the-menu-and-the-register.sql", "0014-what-stands-fixed.sql", "0015-what-the-system-tells.sql",
  "0016-jobs-parts-and-the-law.sql", "0017-runs-and-the-claim.sql", "0018-the-desk.sql", "0019-memory.sql",
];
const target = { connectionString: connectionString() };

// Reach file 19 on a clean chain with the guards from its schema files. No
// current door or new event word gets to prepare the data for its own upgrade.
async function atNineteen(run: (owner: Client, root: string) => Promise<void>) {
  const lock = acquireHostLock();
  try {
    await destroyInstance(lock);
    try {
      await makeInstance(lock);
      const old = mkdtempSync(join(tmpdir(), "birth-"));
      try {
        for (const [dir, names] of [
          ["schema", schema], ["reference", ["channel_kinds.json", "platforms.json", "relationship_kinds.json"]],
        ] as const) {
          mkdirSync(join(old, dir));
          for (const name of names) copyFileSync(join(real, dir, name), join(old, dir, name));
        }
        expect(await applyChain({ root: old, target })).toEqual({
          state: "applied", standing: 19, applied: schema, reference: 3,
        });
      } finally {
        rmSync(old, { recursive: true, force: true });
      }
      const c = new Client(target);
      try {
        await c.connect();
        await assertFoundationTarget(c);
        await c.query("set role os_owner");
        await c.query(standing);
        // Stop at 0020: 0021 refuses every open job, including this received one.
        await run(c, rootAt(20));
      } finally {
        removeTheChainRoots();
        await c.end();
      }
    } finally {
      await destroyInstance(lock);
      expect(await instanceStatus()).toEqual({ state: "absent" });
    }
  } finally {
    lock.release();
  }
}

// All three principal kinds, a signed book, a job with no birth, and both
// chains of identity. The single statement batch closes the deferred client key.
const standing = `
  insert into os.departments values ('00000000-0024-4000-8000-000000000001','desk','Desk');
  insert into os.seat_roles values ('00000000-0024-4000-8000-000000000002','own','Owner','Work','walled');
  insert into os.agents values (gen_random_uuid(),'master','Master','00000000-0024-4000-8000-000000000002',
    '00000000-0024-4000-8000-000000000001','active');
  insert into os.principals(id,kind,agent_id) select gen_random_uuid(),'agent',id from os.agents;
  insert into os.principals(id,kind,sign_in) values(gen_random_uuid(),'human',gen_random_uuid());
  insert into os.job_types select gen_random_uuid(),'print','Print','Baskı',id from os.seat_roles;
  insert into os.books select gen_random_uuid(),id,1,'books/a',repeat('0',64) from os.job_types;
  insert into os.tools values (gen_random_uuid(),'print','door');
  insert into os.parties(id,kind,name) values(gen_random_uuid(),'organisation','Ink');
  with ids as (select gen_random_uuid() id)
  insert into os.relationships(id,company_id,party_id,kind,client_id)
    select ids.id,c.id,p.id,'client',ids.id from ids,os.companies c,os.parties p;
  insert into os.clients(id,company_id,party_id) select id,company_id,party_id from os.relationships;
  insert into os.contacts(id,party_id,name) select gen_random_uuid(),id,'Master' from os.parties;
  insert into os.contact_authorities(id,contact_id,relationship_id,party_id)
    select gen_random_uuid(),c.id,r.id,c.party_id from os.contacts c join os.relationships r using(party_id);
  insert into os.channels(id,platform,platform_ref,kind,holder_company_id)
    select gen_random_uuid(),'mail','desk@example.test','mailbox',id from os.companies;
  insert into os.channel_uses(id,channel_id,company_id,serves,client_id,role)
    select gen_random_uuid(),a.id,c.company_id,'client',c.id,'manager' from os.channels a,os.clients c;
  insert into os.jobs(id,company_id,client_id,job_type_id,book_id,came_through,giver_id,owner_id,value_tier,priority,status)
    select gen_random_uuid(),c.company_id,c.id,b.job_type_id,b.id,'ceo',p.id,a.id,'normal',0,'received'
    from os.clients c,os.books b,os.principals p,os.principals a where p.is_ceo and a.kind='agent'`;

const book = `insert into os.books(id,job_type_id,version,path,hash)
  select gen_random_uuid(),id,2,'books/b',repeat('1',64) from os.job_types returning id`;
const refused = { state: "file-failed", file: "0020-the-birth.sql", applied: [] };
const applied = { state: "applied", applied: ["0020-the-birth.sql"], standing: 20 };

// Read the actual wait edge. A prior plain SELECT also leaves a granted
// relation lock, even if the table looked empty to that statement.
async function blocked(c: Client, table: string, blocker?: number, waiter?: number): Promise<number> {
  const end = Date.now() + 15_000;
  do {
    const { rows } = await c.query(`select l.pid,l.relation=$1::regclass as expected,
      array(select distinct t.relname::text from pg_locks h join pg_class t on t.oid=h.relation
        where h.pid=l.pid and h.granted and t.relnamespace='os'::regnamespace
          and t.relkind='r') touched
      from pg_locks l where l.locktype='relation' and not l.granted
        and coalesce($2::int,pg_backend_pid())=any(pg_blocking_pids(l.pid))
        and ($3::int is null or l.pid=$3)`, [table, blocker, waiter]);
    if (rows.length) {
      expect(rows).toHaveLength(1);
      expect(rows[0].expected, table).toBe(true);
      if (!waiter) expect(rows[0].touched).toEqual(table === "os.books" ? [] : ["books"]);
      return rows[0].pid;
    }
  } while (Date.now() < end);
  throw new Error("no wait at " + table);
}

async function signAfterFile(signer: Client, withNeed: boolean) {
  const { rows: [{ id }] } = await signer.query(book);
  if (withNeed) {
    expect((await signer.query(`insert into os.book_tools(book_id,tool_id,seat_role_id)
      select $1,t.id,s.id from os.tools t,os.seat_roles s`, [id])).rowCount).toBe(1);
  }
  const { rows: [{ xid }] } = await signer.query("select pg_current_xact_id()::text xid");
  await signer.query("commit");
  return { id, xid };
}

describe("piece 24 — file 0020 over the populated chain", () => {
  // Each case removes its own instance. This catches one whose process was cut short.
  afterAll(() => removeTheInstanceAndProveItGone(DESTROY_MS), DESTROY_MS + PROVED_GONE_MS);
  it("T 0020 preserves standing identities, the account, book and job", { timeout: 420_000 }, () =>
    atNineteen(async (c, root) => {
      const before = await rowsOf(target);
      expect(await applyChain({ target, root })).toMatchObject(applied);
      expect(keptOf(before, await rowsOf(target))).toMatchObject({ lost: [], back: [] });
      expect((await c.query(`select kind,count(*)::int n,count(contact_id)::int contacts
        from os.principals group by kind order by kind`)).rows).toEqual([
        { kind: "agent", n: 1, contacts: 0 }, { kind: "human", n: 2, contacts: 0 },
        { kind: "service", n: 4, contacts: 0 },
      ]);
      for (const t of ["contacts", "contact_authorities", "channel_uses", "jobs", "books"]) {
        expect((await c.query("select 1 from os." + t)).rowCount, t).toBe(1);
      }
      expect((await c.query("select 1 from os.job_births")).rowCount).toBe(0);
      expect((await c.query("select signed_in is not null as signed from os.books")).rows).toEqual([{ signed: true }]);
    }));

  for (const withNeed of [true, false]) {
    const kind = withNeed ? "with a need" : "without a need";
    it("T 0020 waits first at books for a signer " + kind, { timeout: 420_000 }, () =>
      atNineteen(async (c, root) => {
        const before = await snapshotOf(target);
        await c.query("begin");
        const { rows: [{ id }] } = await c.query(book);
        const delivery = applyChain({ target, root });
        const settled = Promise.allSettled([delivery]);
        try {
          await blocked(c, "os.books");
          if (withNeed) {
            expect((await c.query("insert into os.book_tools(book_id,tool_id) select $1,id from os.tools", [id]))
              .rowCount).toBe(1);
          }
          await c.query("commit");
        } finally {
          await c.query("rollback");
          await settled;
        }
        const result = await delivery;
        if (!withNeed) {
          expect(result).toMatchObject(applied);
          expect((await c.query("select id from os.books where signed_in is not null and id=$1", [id])).rows)
            .toEqual([{ id }]);
          return;
        }
        expect(result).toMatchObject(refused);
        expect(await snapshotOf(target)).toEqual(before);
        expect((await c.query("select book_id from os.book_tools")).rows).toEqual([{ book_id: id }]);
        const rows = await rowsOf(target);
        // The same refusal in isolation rules out a deadlock victim.
        expect(await applyChain({ target, root })).toEqual(result);
        expect(await snapshotOf(target)).toEqual(before);
        expect(await rowsOf(target)).toEqual(rows);
      }));

    it("T A signer " + kind + " waits at books behind 0020 locking book_tools", { timeout: 420_000 }, () =>
      atNineteen(async (c, root) => {
        const signer = new Client(target);
        try {
          await signer.connect();
          await assertFoundationTarget(signer);
          await signer.query("set role os_owner; begin");
          const { rows: [{ pid }] } = await signer.query("select pg_backend_pid() pid");
          // A separate holder stops the file immediately after its books lock.
          await c.query("begin; lock table os.book_tools in row exclusive mode");
          const delivery = applyChain({ target, root });
          const settled = Promise.allSettled([delivery]);
          try {
            const file = await blocked(c, "os.book_tools");
            const signing = signAfterFile(signer, withNeed);
            const done = Promise.allSettled([signing]);
            try {
              await blocked(c, "os.books", file, pid);
            } finally {
              await c.query("rollback");
              await done;
            }
            const { id, xid } = await signing;
            expect(await delivery).toMatchObject(applied);
            expect((await c.query("select signed_in::text xid from os.books where id=$1", [id])).rows)
              .toEqual([{ xid }]);
            expect((await c.query("select book_id from os.book_tools")).rows)
              .toEqual(withNeed ? [{ book_id: id }] : []);
          } finally {
            await c.query("rollback");
            await settled;
          }
        } finally {
          await signer.end();
        }
      }));
  }
});
