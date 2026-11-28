// M5 real: as <who> [then set role <via>], try `set role` and `set session authorization` to targets, each in a savepoint.
// usage: m5.mts <who> <via|-> <targets: all|os>
import { createRequire } from "node:module";
const req = createRequire("/home/dxb/DxB Global OS/foundation/bench/");
const { Client } = req("pg");
const { urlFor } = await import("./q.mts");
const [who, via, set] = process.argv.slice(2);
const c = new Client({ connectionString: urlFor(who) }); c.on("error", () => undefined);
await c.connect();
const me = (await c.query("select current_user")).rows[0].current_user;
await c.query("begin");
if (via !== "-") await c.query(`set local role ${via}`);
const cur = (await c.query("select current_user")).rows[0].current_user;
const targets = (await c.query(set === "os" ? "select rolname from pg_roles where rolname like 'os\\_%' order by 1" : "select rolname from pg_roles where rolname <> current_user order by 1")).rows.map((r: any) => r.rolname);
const tally: Record<string, number> = {}; const odd: string[] = [];
for (const t of targets) for (const stmt of [`set role "${t}"`, `set session authorization "${t}"`]) {
  await c.query("savepoint s");
  let code = "OK";
  try { await c.query(stmt); } catch (e: any) { code = e.code; }
  await c.query("rollback to savepoint s");
  const k = `${stmt.split(" ").slice(0, stmt.startsWith("set role") ? 2 : 3).join(" ")} ${code}`; tally[k] = (tally[k] ?? 0) + 1;
  if (code !== "42501") odd.push(`${stmt} -> ${code}`);
}
await c.query("rollback"); await c.end();
console.log(`AS ${me}${via !== "-" ? " -> " + cur : ""}: targets=${targets.length} ${JSON.stringify(tally)}`);
for (const o of odd) console.log(`  not-42501: ${o}`);
