// Q2: the clock at rest, started through foundation/clock/src/index.ts as os_engine.
// Usage: node clock-rest.ts <seconds> <max|default> <tag>
// Samples every second: the pool's own counts and the server's sessions of os_engine (by an admin session);
// snapshots the os_clock tables' write counters and the version row at start and end.
import { createRequire } from "node:module";
import { clockOptions, openClock } from "/home/dxb/DxB Global OS/foundation/clock/src/index.ts";
import { PgBoss } from "/home/dxb/DxB Global OS/node_modules/.pnpm/pg-boss@12.25.1/node_modules/pg-boss/dist/index.js";
const require = createRequire("/home/dxb/DxB Global OS/foundation/tests/package.json");
const pg = require("pg");
const [secs, maxArg, tag] = process.argv.slice(2);
const url = "postgresql://os_engine:p33engine@127.0.0.1:54990/postgres";
const admin = new pg.Client({ host: "127.0.0.1", port: 54990, database: "postgres", user: "supabase_admin", password: "p33local" });
await admin.connect();
const t0 = Date.now();
const at = () => ((Date.now() - t0) / 1000).toFixed(1);
const counters = async () => (await admin.query(`select relname, n_tup_ins ins, n_tup_upd upd, n_tup_hot_upd hot, n_tup_del del, n_dead_tup dead
  from pg_stat_user_tables where schemaname='os_clock' and (n_tup_ins+n_tup_upd+n_tup_del) > 0 order by 1`)).rows;
const version = async () => (await admin.query("select *, xmin::text from os_clock.version")).rows;
const queues = async () => (await admin.query("select name, monitor_on, maintain_on, xmin::text from os_clock.queue")).rows;
await admin.query("select pg_stat_reset()");
await admin.query("select extensions.pg_stat_statements_reset()");
await new Promise((r) => setTimeout(r, 600));
console.log(`[${tag}] before: version`, JSON.stringify(await version()), "queues", JSON.stringify(await queues()));
const boss = maxArg === "default" ? openClock(url) : new PgBoss({ ...clockOptions(url), max: Number(maxArg) });
const errors: string[] = [];
boss.on("error", (e: any) => { errors.push(`${at()}s ${e.code ?? ""} ${e.message}`); });
boss.on("warning", (w: any) => console.log(`[${tag}] warning ${at()}s`, JSON.stringify(w).slice(0, 300)));
const ts = performance.now();
await boss.start();
console.log(`[${tag}] start() resolved in ${(performance.now() - ts).toFixed(0)}ms`);
const pool = (boss.getDb() as any).pool;
const samples: { s: number; total: number; idle: number; waiting: number; server: number; active: number }[] = [];
const timer = setInterval(async () => {
  const r = (await admin.query("select count(*)::int n, count(*) filter (where state <> 'idle')::int a from pg_stat_activity where usename='os_engine'")).rows[0];
  samples.push({ s: +at(), total: pool.totalCount, idle: pool.idleCount, waiting: pool.waitingCount, server: r.n, active: r.a });
}, 1000);
await new Promise((r) => setTimeout(r, Number(secs) * 1000));
clearInterval(timer);
const hist = (k: "total" | "server") => samples.reduce((m: Record<number, number>, x) => ((m[x[k]] = (m[x[k]] ?? 0) + 1), m), {});
console.log(`[${tag}] samples=${samples.length} pool.total histogram`, JSON.stringify(hist("total")), "server sessions histogram", JSON.stringify(hist("server")),
  "max waiting", Math.max(...samples.map((x) => x.waiting)), "max active", Math.max(...samples.map((x) => x.active)));
console.log(`[${tag}] after: version`, JSON.stringify(await version()), "queues", JSON.stringify(await queues()));
console.log(`[${tag}] table counters`, JSON.stringify(await counters()));
const stm = await admin.query(`select calls, rows, round(mean_exec_time::numeric,2) mean_ms, regexp_replace(left(query, 140), '\\s+', ' ', 'g') q
  from extensions.pg_stat_statements s join pg_roles r on r.oid = s.userid where r.rolname='os_engine' order by calls desc`);
for (const r of stm.rows) console.log(`[${tag}] stmt calls=${r.calls} rows=${r.rows} mean=${r.mean_ms}ms ${r.q}`);
console.log(`[${tag}] errors ${errors.length}`, errors.slice(0, 5));
const tStop = performance.now();
await boss.stop();
console.log(`[${tag}] stop() resolved in ${(performance.now() - tStop).toFixed(0)}ms; pool.total=${pool.totalCount} ended=${pool.ended}`);
for (const w of [0, 1000, 11000]) {
  await new Promise((r) => setTimeout(r, w));
  const n = (await admin.query("select count(*)::int n from pg_stat_activity where usename='os_engine'")).rows[0].n;
  console.log(`[${tag}] +${w}ms after stop: os_engine sessions=${n}`);
}
await admin.end();
const handles = (process as any)._getActiveHandles().map((h: any) => h.constructor.name);
console.log(`[${tag}] active handles after admin.end:`, JSON.stringify(handles));
const exitWatch = Date.now();
process.on("exit", () => console.log(`[${tag}] process exits on its own ${Date.now() - exitWatch}ms after the last line`));
