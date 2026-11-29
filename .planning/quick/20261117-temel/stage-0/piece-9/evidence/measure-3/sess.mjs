// usage: node sess.mjs <login> <file> — ONE fresh real login session on the FOUNDATION bench; statements separated by lines "--;;"; each answer printed. No password printed.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const pg = (await import("/home/dxb/DxB Global OS/foundation/bench/node_modules/pg/lib/index.js")).default;
const bench = await import("/home/dxb/DxB Global OS/foundation/bench/src/index.ts");
const status = execFileSync("node", ["/home/dxb/DxB Global OS/foundation/bench/src/cli.ts", "status"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
const SYSID = (status.match(/^INSTANCE_STANDING sysid=(\d+)$/) ?? [])[1];
if (!SYSID) { console.log("REFUSED: no standing foundation instance"); process.exit(9); }
const [login, file] = process.argv.slice(2);
const c = new pg.Client({ connectionString: bench.loginConnectionString(login), connectionTimeoutMillis: 10000 }); c.on("error", () => {});
await c.connect();
const notices = []; c.on("notice", (n) => notices.push(`${n.severity} ${n.code} ${n.message}`));
const h = (await c.query("select session_user::text su, current_user::text cu, pg_backend_pid() pid, (select system_identifier::text from pg_control_system()) s")).rows[0];
if (h.s !== SYSID) { console.log("REFUSED: not the foundation bench"); process.exit(9); }
console.log(`session: session_user=${h.su} current_user=${h.cu} new backend pid=${h.pid}`);
const stmts = readFileSync(file, "utf8").split(/^--;;\s*$/m).map((s) => s.trim()).filter(Boolean);
for (const s of stmts) {
  console.log("\n> " + s.replace(/\n/g, "\n  "));
  try { const r = await c.query(s); const rs = Array.isArray(r) ? r : [r]; for (const x of rs) { console.log(`  OK ${x.command} rowCount=${x.rowCount}`); for (const row of x.rows ?? []) console.log("  ROW " + JSON.stringify(row)); } }
  catch (e) { console.log(`  ERROR SQLSTATE ${e.code} | ${e.message}${e.where ? " | WHERE " + e.where.replace(/\n/g, " / ") : ""}`); }
  if (notices.length) console.log("  NOTICES " + JSON.stringify(notices.splice(0)));
}
await c.end();
