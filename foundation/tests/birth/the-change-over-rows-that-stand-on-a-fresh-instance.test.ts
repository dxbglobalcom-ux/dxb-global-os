import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";
import { describe, expect, it } from "vitest";
import {
  acquireHostLock, assertFoundationTarget, connectionString, destroyInstance, instanceStatus, makeInstance,
} from "@dxb-foundation/bench";
import { applyChain, keptOf, rowsOf, snapshotOf } from "@dxb-foundation/chain";

const root = fileURLToPath(new URL("../../../db/", import.meta.url));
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
async function atNineteen(run: (owner: Client) => Promise<void>) {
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
          for (const name of names) copyFileSync(join(root, dir, name), join(old, dir, name));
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
        await run(c);
      } finally {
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

const need = "insert into os.book_tools(book_id,tool_id) select b.id,t.id from os.books b,os.tools t";
const refused = { state: "file-failed", file: "0020-the-birth.sql", applied: [] };

// A writer does not block a plain SELECT. A granted AccessShareLock before the
// conflicting lock would let the file look at an empty table ahead of this commit.
async function blockedByWriter(c: Client) {
  const end = Date.now() + 15_000;
  do {
    const { rows } = await c.query(`select l.relation='os.book_tools'::regclass as at_tools,
      exists(select from pg_locks h join pg_class t on t.oid=h.relation
        where h.pid=l.pid and h.granted and t.relnamespace='os'::regnamespace
          and t.relkind='r') touched_table
      from pg_locks l where l.locktype='relation' and not l.granted
        and pg_backend_pid()=any(pg_blocking_pids(l.pid))`);
    if (rows.length) {
      expect(rows).toEqual([{ at_tools: true, touched_table: false }]);
      return;
    }
  } while (Date.now() < end);
  throw new Error("no wait at os.book_tools");
}

describe("piece 24 — file 0020 over the populated chain", () => {
  it("T 0020 preserves standing identities, the account, book and job", { timeout: 420_000 }, () =>
    atNineteen(async c => {
      const before = await rowsOf(target);
      expect(await applyChain({ target, root })).toMatchObject({
        state: "applied", applied: ["0020-the-birth.sql"], standing: 20,
      });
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

  it("T 0020 locks before looking and refuses a standing need whole", { timeout: 420_000 }, () =>
    atNineteen(async c => {
      const before = await snapshotOf(target);
      await c.query("begin");
      try {
        expect((await c.query(need)).rowCount).toBe(1);
        const delivery = applyChain({ target, root });
        try {
          await blockedByWriter(c);
        } finally {
          await c.query("commit");
          expect(await delivery).toMatchObject(refused);
        }
      } finally {
        await c.query("rollback");
      }
      expect(await snapshotOf(target)).toEqual(before);
      expect((await c.query("select * from os.book_tools")).rowCount).toBe(1);
      const rows = await rowsOf(target);
      expect(await applyChain({ target, root })).toMatchObject(refused);
      expect(await snapshotOf(target)).toEqual(before);
      expect(await rowsOf(target)).toEqual(rows);
    }));
});
