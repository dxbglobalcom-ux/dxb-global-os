import * as L from "./lib.mjs";
const { say, sleep, mk, now } = L;
const hard = setTimeout(() => { say("HARD STOP at 200 s"); process.exit(3); }, 200000);
say(`sysid ok; t=${now()} rt before any client: ${await L.rtState()}`);
await L.makeUser(); say("user made");
say("\n== M5 readiness on this instance (no client had connected before): client A1, private os:probe; a bridge mark every 250 ms until one arrives (bounded 20 s)");
const A1c = await L.signedIn(); const a1 = await L.join(A1c, "os:probe", true);
say(`A1 join: first=${a1.first} after ${a1.ms} ms; t=${now()}; rt: ${await L.rtState()}`);
const sent = []; let firstHit;
const dl = performance.now() + 20000;
while (performance.now() < dl) {
  const m = mk("ready-"); const t = await L.sendBridge("os:probe", m); sent.push({ m, t });
  await sleep(250);
  const hit = a1.got.find((g) => sent.some((s) => s.m === g.mark));
  if (hit) { firstHit = hit; break; }
}
await sleep(1500);
for (const s of sent) { const h = a1.got.find((g) => g.mark === s.m); say(`  mark sent at +${Math.round(s.t - a1.subscribedAt)} ms after SUBSCRIBED: ${h ? "ARRIVED in " + Math.round(h.at - s.t) + " ms" : "lost"}`); }
say(`  rt after first arrival: ${await L.rtState()}`);
say("\n== M5 three signed-in clients on private os:probe, 5 bridge sends (os.trial_send by real os_engine)");
const A2c = await L.signedIn(); const a2 = await L.join(A2c, "os:probe", true);
const A3c = await L.signedIn(); const a3 = await L.join(A3c, "os:probe", true);
say(`A2 join: ${a2.first} ${a2.ms} ms; A3 join: ${a3.first} ${a3.ms} ms`);
const subs = { A1: a1, A2: a2, A3: a3 };
// the newly joined two: their first message
for (let i = 1; i <= 5; i++) {
  const m = mk("m5-"); const t = await L.sendBridge("os:probe", m); await L.waitFor(Object.values(subs), m, 5000);
  say(`  send ${i}: ` + Object.entries(subs).map(([k, s]) => { const h = s.got.find((g) => g.mark === m); return `${k}=${h ? (h.at - t).toFixed(1) + "ms" : "LOST(5s)"}`; }).join(" "));
  await sleep(100);
}
say("\n== M5 anonymous client, private os:probe");
const Nc = L.anonymous(); const n = await L.join(Nc, "os:probe", true, 15000);
await sleep(3000);
say(`  first=${n.first} after ${n.ms} ms err=${n.err}; statuses (3 s more)=${JSON.stringify(n.statuses)}`);
{ const m = mk("anon-"); const t = await L.sendBridge("os:probe", m); await sleep(3000); say(`  bridge send: anon got=${n.got.some((g) => g.mark === m)} control A1 got=${a1.got.some((g) => g.mark === m)}; anon messages total=${n.got.length}`); }
say("\n== M5 signed-in client B on private dxb:probe (old dxb: policy) vs control on os:probe");
const Bc = await L.signedIn(); const b = await L.join(Bc, "dxb:probe", true);
say(`  B join: ${b.first} ${b.ms} ms ${JSON.stringify(b.statuses)}`);
// warm B: dxb marks by realtime.send until one arrives (bounded 10 s)
{ const sentB = []; const dlb = performance.now() + 10000; let ok = false;
  while (performance.now() < dlb && !ok) { const m = mk("bwarm-"); sentB.push(m); await L.sendPg("dxb:probe", m); await sleep(250); ok = b.got.some((g) => sentB.includes(g.mark)); }
  say(`  B warm-up: ${sentB.length} marks sent until the first arrived=${ok}`); }
{ const m = mk("os-to-dxb-"); const t = await L.sendBridge("os:probe", m); await sleep(3000);
  say(`  bridge os:probe send: B (dxb:probe) got=${b.got.some((g) => g.mark === m)}; control A1 (os:probe) got=${a1.got.some((g) => g.mark === m)} in ${(() => { const h = a1.got.find((g) => g.mark === m); return h ? (h.at - t).toFixed(1) + " ms" : "-"; })()}`); }
{ const m = mk("dxb-to-os-"); const t = await L.sendPg("dxb:probe", m); await sleep(3000);
  say(`  postgres realtime.send dxb:probe: B got=${b.got.some((g) => g.mark === m)} in ${(() => { const h = b.got.find((g) => g.mark === m); return h ? (h.at - t).toFixed(1) + " ms" : "-"; })()}; A1/A2/A3 (os:probe) got=${[a1, a2, a3].map((s) => s.got.some((g) => g.mark === m)).join("/")}`); }
say("\n== M5 os:probe as a PUBLIC channel: a signed-in client P and an anonymous client Q");
const Pc = await L.signedIn(); const p = await L.join(Pc, "os:probe", false);
const Qc = L.anonymous(); const q = await L.join(Qc, "os:probe", false);
say(`  P join: ${p.first} ${p.ms} ms; Q join: ${q.first} ${q.ms} ms`);
await sleep(1000);
for (let i = 1; i <= 3; i++) { const m = mk("pub-"); await L.sendBridge("os:probe", m); await sleep(2500);
  say(`  bridge send ${i}: P(public, signed-in) got=${p.got.some((g) => g.mark === m)} Q(public, anon) got=${q.got.some((g) => g.mark === m)} control A1(private) got=${a1.got.some((g) => g.mark === m)}`); }
{ const m = mk("pubctl-"); await L.sendPg("os:probe", m, false); await sleep(2500);
  say(`  control: postgres realtime.send private=false: P got=${p.got.some((g) => g.mark === m)} Q got=${q.got.some((g) => g.mark === m)} A1(private) got=${a1.got.some((g) => g.mark === m)}`); }
say("\n== totals of messages received per client: " + JSON.stringify({ A1: a1.got.length, A2: a2.got.length, A3: a3.got.length, N: n.got.length, B: b.got.length, P: p.got.length, Q: q.got.length }));
say("events seen by B: " + JSON.stringify([...new Set(b.got.map((g) => g.event))]));
say("final statuses: " + JSON.stringify({ a1: a1.statuses, n: n.statuses, b: b.statuses, p: p.statuses, q: q.statuses }));
say(`notices on db sessions: ${JSON.stringify(L.notices)}`);
say(`rt at the end: ${await L.rtState()}`);
for (const cl of [A1c, A2c, A3c, Nc, Bc, Pc, Qc]) await cl.removeAllChannels();
await L.dropUser(); await L.admin.end(); await L.engine.end(); clearTimeout(hard); process.exit(0);
