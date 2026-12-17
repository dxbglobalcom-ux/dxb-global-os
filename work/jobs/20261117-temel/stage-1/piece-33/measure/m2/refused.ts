// Q2: a refused start. The owner sets os_clock.version to 35; the clock is started as os_engine through the module.
// What the caller receives, what stays open on the server and in the process, and whether the process ends by itself.
import { createRequire } from "node:module";
import { openClock } from "/home/dxb/DxB Global OS/foundation/clock/src/index.ts";
const pg = createRequire("/home/dxb/DxB Global OS/foundation/tests/package.json")("pg");
const url = "postgresql://os_engine:p33engine@127.0.0.1:54990/postgres";
const owner = new pg.Client({ host: "127.0.0.1", port: 54990, database: "postgres", user: "postgres", password: "p33local" });
await owner.connect();
await owner.query("set role os_owner; update os_clock.version set version = 35; reset role");
const sessions = async () => (await owner.query("select count(*)::int n, string_agg(state, ',') s from pg_stat_activity where usename='os_engine'")).rows[0];
const boss = openClock(url);
const events: string[] = [];
boss.on("error", (e: any) => events.push(`error ${e.message}`));
const t = performance.now();
let caught: any;
try { await boss.start(); } catch (e) { caught = e; }
console.log(`start() rejected after ${(performance.now() - t).toFixed(1)}ms:`, caught?.constructor?.name, JSON.stringify(caught?.message), "code", caught?.code);
const pool = (boss.getDb() as any).pool;
console.log("pool after the refusal: total", pool.totalCount, "idle", pool.idleCount, "ended", pool.ended, "| server sessions", JSON.stringify(await sessions()));
await new Promise((r) => setTimeout(r, 2000));
console.log("+2s: pool total", pool.totalCount, "| server", JSON.stringify(await sessions()));
await new Promise((r) => setTimeout(r, 10000));
console.log("+12s: pool total", pool.totalCount, "| server", JSON.stringify(await sessions()));
console.log("events", JSON.stringify(events));
// stop() after a refused start: does it close the pool?
const ts = performance.now();
let stopErr: any; try { await boss.stop(); } catch (e) { stopErr = e; }
console.log(`stop() after the refusal: ${stopErr ? "threw " + stopErr.message : "resolved"} in ${(performance.now() - ts).toFixed(1)}ms; pool ended ${pool.ended}`);
await owner.query("set role os_owner; update os_clock.version set version = 36; reset role");
// A second, fresh clock: refused, and the process left alone — does it end by itself, and when?
await owner.query("set role os_owner; update os_clock.version set version = 35; reset role");
const boss2 = openClock(url);
boss2.on("error", () => {});
try { await boss2.start(); } catch (e: any) { console.log("second refusal:", JSON.stringify(e.message)); }
await owner.query("set role os_owner; update os_clock.version set version = 36; reset role");
await owner.end();
const t0 = Date.now();
console.log("handles now:", JSON.stringify((process as any)._getActiveHandles().map((h: any) => h.constructor.name)));
process.on("exit", () => console.log(`process ended by itself ${Date.now() - t0}ms after the second refusal, nothing called`));
