import { createRequire } from "node:module";
const req = createRequire("/home/dxb/DxB Global OS/foundation/bench/");
const { Client } = req("pg");
const roles = ["authenticator","pgbouncer","postgres","supabase_admin","supabase_auth_admin","supabase_etl_admin","supabase_functions_admin","supabase_read_only_user","supabase_replication_admin","supabase_storage_admin","dashboard_user","anon","authenticated","service_role","os_owner"];
for (const r of roles) {
  const c = new Client({ host: "127.0.0.1", port: 54522, database: "postgres", user: r, password: "postgres", connectionTimeoutMillis: 5000 });
  c.on("error", () => undefined);
  try { await c.connect(); const x = await c.query("select current_user, inet_client_addr()::text"); console.log(`${r}\tLOGIN_OK\t${x.rows[0].current_user}\tfrom ${x.rows[0].inet_client_addr}`); await c.end(); }
  catch (e: any) { console.log(`${r}\tREFUSED\t${e.code ?? ""}\t${String(e.message).slice(0,80)}`); }
}
