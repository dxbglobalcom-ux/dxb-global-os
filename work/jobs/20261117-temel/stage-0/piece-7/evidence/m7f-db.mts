import { createRequire } from "node:module";
const req = createRequire("/home/dxb/DxB Global OS/foundation/bench/");
const { Client } = req("pg");
const { urlFor } = await import("./q.mts");
for (const who of ["login:os_engine","login:os_executor","login:os_intake","login:os_reader"]) for (const db of ["_supabase","template1","template0"]) {
  const u = new URL(urlFor(who)); u.pathname = "/" + db;
  const c = new Client({ connectionString: u.toString() }); c.on("error", () => undefined);
  try { await c.connect(); const r = (await c.query("select current_user u, current_database() d")).rows[0]; console.log(`${who} -> ${db}: CONNECTED as ${r.u} to ${r.d}`); await c.end(); }
  catch (e: any) { console.log(`${who} -> ${db}: ${e.code} ${e.message}`); }
}
