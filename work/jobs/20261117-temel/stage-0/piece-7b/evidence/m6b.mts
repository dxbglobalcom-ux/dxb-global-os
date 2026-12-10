// 6b: has_function_privilege of the two non-trigger closed functions, and a call of each as roles that hold them.
import { createRequire } from "node:module";
const req = createRequire("/home/dxb/DxB Global OS/foundation/bench/");
const { Client } = req("pg");
const conn = async (user: string) => { const c = new Client({ connectionString: `postgresql://${user}:postgres@127.0.0.1:54522/postgres` }); c.on("error", () => undefined); await c.connect(); return c; };
const c = await conn("postgres");
const fns = ["public.fn_org_actor()", "public.fn_setting_numeric(text,numeric)"];
const roles = ["anon", "authenticated", "service_role", "authenticator", "os_engine", "os_executor", "os_intake", "os_reader"];
for (const f of fns) {
  const r = (await c.query(`select string_agg(r || '=' || has_function_privilege(r, $1, 'execute')::text, ' ' order by o) x from unnest($2::text[]) with ordinality u(r, o)`, [f, roles])).rows[0].x;
  console.log(`HFP ${f}: ${r}`);
}
for (const role of ["anon", "authenticated", "service_role"]) {
  await c.query("begin"); await c.query(`set local role ${role}`);
  for (const [f, sql] of [["fn_org_actor", "select public.fn_org_actor() v"], ["fn_setting_numeric", "select public.fn_setting_numeric('no.such.key.m7b', 42) v"]]) {
    try { const v = (await c.query(sql)).rows[0].v; console.log(`CALL as ${role} (set role from postgres) ${f} -> ${v}`); }
    catch (e: any) { console.log(`CALL as ${role} ${f} -> ERROR ${e.code} ${e.message}`); await c.query("rollback"); await c.query("begin"); await c.query(`set local role ${role}`); }
  }
  await c.query("rollback");
}
await c.end();
try {
  const a = await conn("authenticator");
  const who = (await a.query("select current_user")).rows[0].current_user;
  for (const sql of ["select public.fn_org_actor() v", "select public.fn_setting_numeric('no.such.key.m7b', 42) v"]) {
    try { console.log(`CALL as login ${who}: ${sql} -> ${(await a.query(sql)).rows[0].v}`); } catch (e: any) { console.log(`CALL as login ${who}: ${sql} -> ERROR ${e.code} ${e.message}`); }
  }
  await a.end();
} catch (e: any) { console.log(`authenticator login failed: ${e.code} ${String(e.message).slice(0, 80)}`); }
