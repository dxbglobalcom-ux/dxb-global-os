import * as L from "./lib.mjs";
const { say, sleep, mk } = L;
const pg = (await import("/home/dxb/DxB Global OS/foundation/bench/node_modules/pg/lib/index.js")).default;
const bench = await import("/home/dxb/DxB Global OS/foundation/bench/src/index.ts");
const hard = setTimeout(() => { say("HARD STOP at 200 s"); process.exit(3); }, 200000);
const conn = async () => { const c = new pg.Client({ connectionString: bench.connectionString() }); c.on("error", () => {}); await c.connect(); if ((await c.query("select system_identifier::text s from pg_control_system()")).rows[0].s !== L.sysid) process.exit(9); return c; };
const sender = await conn(); await sender.query("set role os_owner");
const poller = await conn();
const T0 = performance.now(); const at = () => Math.round(performance.now() - T0);
// the publication and the slot, polled every 25 ms from a session of its own
const seen = { pub: null, pubrel: null, slot: null, slotActive: null };
let polling = true;
(async () => { while (polling) { const r = (await poller.query("select exists(select 1 from pg_publication where pubname='supabase_realtime_messages_publication') p, exists(select 1 from pg_publication_rel pr join pg_publication p on p.oid=pr.prpubid where p.pubname='supabase_realtime_messages_publication') pr, exists(select 1 from pg_replication_slots where slot_name like 'supabase_realtime_messages_replication_slot%') s, exists(select 1 from pg_replication_slots where slot_name like 'supabase_realtime_messages_replication_slot%' and active) sa")).rows[0];
  const t = at(); if (r.p && seen.pub === null) seen.pub = t; if (r.pr && seen.pubrel === null) seen.pubrel = t; if (r.s && seen.slot === null) seen.slot = t; if (r.sa && seen.slotActive === null) seen.slotActive = t; await sleep(25); } })();
await sleep(200);
say(`instance sysid ok; before any client (t=${at()} ms): ${await L.rtState()}; poll so far ${JSON.stringify(seen)}`);
const send = async (m) => { const t = performance.now(); await sender.query("select os_broadcast.send('os:probe','look',jsonb_build_object('mark',$1::text))", [m]); return t; };
await L.makeUser();
async function trial(name, offsets) {
  const c = await L.signedIn();
  const tConnect = at();
  const s = await L.join(c, "os:probe", true);
  const tSub = at();
  say(`\n== ${name}: join called at t=${tConnect} ms; first status ${s.first} after ${s.ms} ms (t=${tSub})`);
  const marks = [];
  const base = s.subscribedAt;
  for (const off of offsets) { const wait = base + off - performance.now(); if (wait > 0) await sleep(wait); const m = mk(`${name}-${off}-`); const t = await send(m); marks.push({ off, m, t, tRel: Math.round(t - base) }); }
  await sleep(3000);
  for (const x of marks) { const h = s.got.find((g) => g.mark === x.m); say(`  mark at +${x.off} ms (sent at +${x.tRel} ms after SUBSCRIBED, t=${Math.round(x.t - T0)}): ${h ? "ARRIVED in " + (h.at - x.t).toFixed(1) + " ms" : "LOST"}`); }
  say(`  publication/slot first seen at t (ms): ${JSON.stringify(seen)}`);
  return { c, s };
}
const one = await trial("client1", [0, 250, 500, 1000, 2000, 4000]);
say(`  rt after client1: ${await L.rtState()}`);
await one.c.removeAllChannels(); one.c.realtime.disconnect(); await sleep(1000);
say(`  rt after client1 left (1 s): ${await L.rtState()}`);
const two = await trial("client2", [0, 250, 1000]);
const three = await trial("client3", [0, 250, 1000]);
say(`  client2 (still subscribed) got client3's marks: ${three.s.got.length ? JSON.stringify(two.s.got.filter((g) => g.mark?.startsWith("client3")).map((g) => g.mark.split("-")[1])) : "-"}`);
for (const x of [two, three]) { await x.c.removeAllChannels(); x.c.realtime.disconnect(); }
polling = false; await sleep(100);
say(`\nrt at the end: ${await L.rtState()}`);
await L.dropUser(); for (const c of [L.admin, L.engine, sender, poller]) await c.end(); clearTimeout(hard); process.exit(0);
