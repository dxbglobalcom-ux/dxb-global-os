// Validates the generators against the driver: what pg 8.22.0 really returns from the doors, as os_engine.
import { createRequire } from "node:module";
const pg = createRequire("/home/dxb/DxB Global OS/foundation/tests/package.json")("pg");
const c = new pg.Client({ host: "127.0.0.1", port: 54990, database: "postgres", user: "os_engine", password: "p33engine" });
await c.connect();
const show = (label, rows) => console.log(label, JSON.stringify(rows), rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v === null ? "null" : typeof v]))));
const life = (await c.query("select os.engine_start() as life")).rows;
show("engine_start", life);
show("run_claim (life as the string it came back as)", (await c.query("select * from os.run_claim($1, $2)", ["seat", life[0].life])).rows);
show("run_claim (life as a JS number)", (await c.query("select * from os.run_claim($1, $2)", ["seat", Number(life[0].life)])).rows);
try { show("run_claim (life as a BigInt)", (await c.query("select * from os.run_claim($1, $2)", ["seat", BigInt(life[0].life)])).rows); } catch (e) { console.log("run_claim (life as a BigInt): threw", e.message); }
show("engine_sweep", (await c.query("select * from os.engine_sweep($1)", [life[0].life])).rows);
show("liveness_beat", (await c.query("select os.liveness_beat()")).rows);
try { await c.query("select * from os.run_claim(null, null)"); } catch (e) { console.log("run_claim(null,null):", e.code, e.message); }
await c.end();
