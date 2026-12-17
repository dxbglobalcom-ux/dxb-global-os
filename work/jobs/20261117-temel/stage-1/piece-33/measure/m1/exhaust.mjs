// Q1: how many non-superuser connections the image admits, what the driver answers when none is left,
// and what a login's CONNECTION LIMIT answers. Usage: node exhaust.mjs
import { createRequire } from "node:module";
const require = createRequire("/home/dxb/DxB Global OS/foundation/tests/package.json");
const pg = require("pg");
const base = { host: "127.0.0.1", port: 54990, database: "postgres" };
const reader = { ...base, user: "os_reader", password: "p33reader" };
const admin = { ...base, user: "supabase_admin", password: "p33local" };
const pgver = require("pg/package.json").version;
console.log("pg", pgver);

async function count(cfg) {
  const c = new pg.Client(cfg); await c.connect();
  const r = await c.query("select count(*)::int n, count(*) filter (where backend_type='client backend')::int clients from pg_stat_activity");
  await c.end(); return r.rows[0];
}
async function tryConnect(cfg) {
  const c = new pg.Client(cfg); const t = performance.now();
  try { await c.connect(); return { ok: true, c, ms: +(performance.now() - t).toFixed(1) }; }
  catch (e) { return { ok: false, code: e.code, msg: e.message, sev: e.severity, ms: +(performance.now() - t).toFixed(1), cls: e.constructor.name }; }
}
console.log("before (seen by admin):", await count(admin));
const held = [];
let fail;
for (let i = 0; i < 200; i++) {
  const r = await tryConnect(reader);
  if (!r.ok) { fail = r; break; }
  held.push(r.c);
}
console.log("non-superuser connections admitted:", held.length, "then:", fail);
// two more tries to see the timing is stable
for (let i = 0; i < 3; i++) { const r = await tryConnect(reader); console.log("again:", r.ok ? "ok?!" : `${r.code} ${r.ms}ms`); if (r.ok) held.push(r.c); }
// the superuser slots
const su = [];
for (let i = 0; i < 10; i++) { const r = await tryConnect(admin); if (!r.ok) { console.log("superuser refused after", su.length, ":", r.code, r.msg, r.ms + "ms"); break; } su.push(r.c); }
for (const c of su) await c.end();
const a = new pg.Client(admin); await a.connect();
const st = await a.query("select count(*)::int total, count(*) filter (where backend_type='client backend')::int clients, count(*) filter (where usename='os_reader')::int reader from pg_stat_activity");
console.log("at full (admin's view):", st.rows[0]);
for (const c of held) await c.end();
// CONNECTION LIMIT on the login
await a.query("alter role os_reader connection limit 2");
const two = [];
for (let i = 0; i < 4; i++) { const r = await tryConnect(reader); if (r.ok) two.push(r.c); else console.log(`limit 2, try ${i + 1}:`, r.code, JSON.stringify(r.msg), r.ms + "ms", r.sev); }
console.log("admitted under limit 2:", two.length);
for (const c of two) await c.end();
await a.query("alter role os_reader connection limit -1");
// pg.Pool under a full server: does pool.query reject, and how fast; does the pool retry?
await a.query("alter role os_reader connection limit 1");
const one = new pg.Client(reader); await one.connect();
const pool = new pg.Pool({ ...reader, max: 3 });
let perr; const t0 = performance.now();
try { await pool.query("select 1"); } catch (e) { perr = e; }
console.log("pool.query with the login full:", perr?.code, JSON.stringify(perr?.message), (performance.now() - t0).toFixed(1) + "ms", "totalCount", pool.totalCount);
await pool.end(); await one.end();
await a.query("alter role os_reader connection limit -1");
await a.end();
