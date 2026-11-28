import { createRequire } from "node:module";
const req = createRequire("/home/dxb/DxB Global OS/foundation/bench/");
const { Client } = req("pg");
const { urlFor } = await import("./q.mts");
const c = new Client({ connectionString: urlFor(process.argv[2]), application_name: "m7-holder" }); await c.connect();
await c.query("select pg_advisory_lock(424242)");
await c.query(`select /* os-login-secret-marker */ pg_sleep(${process.argv[3] ?? 8})`);
await c.end();
