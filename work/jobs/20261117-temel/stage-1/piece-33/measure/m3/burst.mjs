// Q3: how many notifications arrive — many inside one transaction, many over one second, one rolled back.
import { createRequire } from "node:module";
const pg = createRequire("/home/dxb/DxB Global OS/foundation/tests/package.json")("pg");
const base = { host: "127.0.0.1", port: 54990, database: "postgres", user: "postgres", password: "p33local" };
const L = new pg.Client(base); await L.connect(); await L.query("listen p33b");
let got = []; L.on("notification", (m) => got.push(m.payload));
const S = new pg.Client(base); await S.connect();
const settle = () => new Promise((r) => setTimeout(r, 500));
async function trial(label, fn) { got = []; await fn(); await settle(); const inOrder = got.every((p, i) => i === 0 || p.split(":")[1] === undefined || +p.split(":")[1] > +got[i - 1].split(":")[1]); console.log(`${label}: arrived ${got.length}${got.length ? `, first ${got[0]}, last ${got.at(-1)}, in order ${inOrder}` : ""}`); }
await trial("1000 identical payloads in one transaction", async () => { await S.query("begin"); for (let i = 0; i < 1000; i++) await S.query("notify p33b, 'look'"); await S.query("commit"); });
await trial("1000 distinct payloads in one transaction", async () => { await S.query("begin"); for (let i = 0; i < 1000; i++) await S.query(`notify p33b, 'look:${i}'`); await S.query("commit"); });
await trial("1000 identical payloads by pg_notify in one statement", async () => { await S.query("select pg_notify('p33b', 'look') from generate_series(1, 1000)"); });
await trial("1000 identical payloads, each its own transaction, within one second", async () => { const t = performance.now(); for (let i = 0; i < 1000; i++) await S.query("notify p33b, 'look'"); console.log(`   (took ${(performance.now() - t).toFixed(0)}ms)`); });
await trial("1000 distinct payloads, each its own transaction", async () => { for (let i = 0; i < 1000; i++) await S.query(`notify p33b, 'look:${i}'`); });
await trial("one notify in a rolled-back transaction", async () => { await S.query("begin"); await S.query("notify p33b, 'rolled'"); await S.query("rollback"); });
await trial("notify while the listener sits inside an open transaction (delivered at its commit?)", async () => { await L.query("begin"); await S.query("notify p33b, 'during-tx'"); await settle(); console.log(`   before the listener's commit: ${got.length}`); await L.query("commit"); });
await L.end(); await S.end();
