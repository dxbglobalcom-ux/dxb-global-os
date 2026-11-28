import { createRequire } from "node:module";
const req = createRequire("/home/dxb/DxB Global OS/foundation/bench/");
const { Client } = req("pg");
const { urlFor } = await import("./q.mts");
async function open(who: string, via: string) { const c = new Client({ connectionString: urlFor(who) }); c.on("error", () => undefined); await c.connect(); if (via !== "-") await c.query(`set role ${via}`); const p = (await c.query("select pg_backend_pid() p, current_user u")).rows[0]; return { c, pid: p.p, u: p.u }; }
async function tryIt(a: any, b: any, fn: string) {
  try { const r = await a.c.query(`select ${fn}($1) r`, [b.pid]); console.log(`${a.u} ${fn} ${b.u}: returned ${r.rows[0].r}`); }
  catch (e: any) { console.log(`${a.u} ${fn} ${b.u}: ${e.code} ${e.message}`); }
}
const eng = await open("login:os_engine", "-"), anon = await open("pw:authenticator", "anon"), sro = await open("pw:supabase_read_only_user", "-"), inst = await open("installer", "-"), rdr = await open("login:os_reader", "-");
await tryIt(anon, eng, "pg_cancel_backend"); await tryIt(anon, eng, "pg_terminate_backend");
await tryIt(sro, eng, "pg_cancel_backend");
await tryIt(eng, anon, "pg_cancel_backend"); await tryIt(eng, anon, "pg_terminate_backend");
await tryIt(eng, rdr, "pg_cancel_backend");
await tryIt(eng, inst, "pg_cancel_backend");
await tryIt(inst, eng, "pg_cancel_backend");
// the installer terminating an os login's session (pg_signal_backend): on our own os_reader session
await tryIt(inst, rdr, "pg_terminate_backend");
for (const x of [eng, anon, sro, inst, rdr]) await x.c.end().catch(() => undefined);
