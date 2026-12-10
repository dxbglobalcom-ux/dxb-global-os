import * as L from "./lib.mjs";
const { say, sleep, mk, now } = L;
const hard = setTimeout(() => { say("HARD STOP at 200 s"); process.exit(3); }, 200000);
const rows = async (m) => (await L.admin.query("select topic, event, private, extension, payload from realtime.messages where payload->>'mark'=$1", [m])).rows;
say(`sysid ok; rt before any client: ${await L.rtState()}`);
await L.makeUser(); say("user made");
say("\n== 2d readiness: A1 signed in, private os:probe; a door mark every 250 ms until one arrives (bounded 20 s)");
const A1c = await L.signedIn(); const a1 = await L.join(A1c, "os:probe", true);
say(`A1 join: first=${a1.first} after ${a1.ms} ms err=${a1.err}`);
const sent = []; const dl = performance.now() + 20000; let ready = false;
while (performance.now() < dl && !ready) { const m = mk("ready-"); const t = await L.sendBridge("os:probe", m); sent.push({ m, t }); await sleep(250); ready = a1.got.some((g) => sent.some((s) => s.m === g.mark)); }
await sleep(1000);
for (const s of sent) { const h = a1.got.find((g) => g.mark === s.m); say(`  ready mark +${Math.round(s.t - a1.subscribedAt)} ms after SUBSCRIBED: ${h ? "ARRIVED in " + Math.round(h.at - s.t) + " ms" : "lost"}`); }
say(`  ready=${ready}`);
say("\n== 2d five sends through the trial door (real os_engine session)");
for (let i = 1; i <= 5; i++) { const m = mk("d-"); const t = await L.sendBridge("os:probe", m); await L.waitFor([a1], m, 5000); const h = a1.got.find((g) => g.mark === m); say(`  send ${i}: A1=${h ? (h.at - t).toFixed(1) + " ms" : "LOST(5s)"} payload.id present=${h ? typeof h.payload.id === "string" : "-"}`); await sleep(100); }
say("\n== 2d anonymous client on private os:probe");
const Nc = L.anonymous(); const n = await L.join(Nc, "os:probe", true, 15000); await sleep(3000);
say(`  first=${n.first} after ${n.ms} ms err=${n.err}; statuses=${JSON.stringify(n.statuses)}`);
{ const m = mk("anon-"); await L.sendBridge("os:probe", m); await sleep(3000); say(`  door send: anon got=${n.got.some((g) => g.mark === m)} control A1 got=${a1.got.some((g) => g.mark === m)}`); }
say("\n== 2e(i) a second signed-in client A2 on private os:probe sends a client broadcast 'forged'");
const A2c = await L.signedIn(); const a2 = await L.join(A2c, "os:probe", true);
say(`  A2 join: ${a2.first} ${a2.ms} ms err=${a2.err}`);
{ const m = mk("a2ready-"); const t = await L.sendBridge("os:probe", m); await L.waitFor([a2], m, 5000); say(`  A2 acknowledged; door mark reached A2=${a2.got.some((g) => g.mark === m)}`); }
for (let k = 1; k <= 2; k++) { const m = mk("forged-"); let ans; try { ans = await a2.ch.send({ type: "broadcast", event: "forged", payload: { mark: m } }); } catch (e) { ans = "THREW " + e.message; } await sleep(3000);
  say(`  try ${k}: send answered=${JSON.stringify(ans)}; A1 got=${a1.got.some((g) => g.mark === m)}; A2 got=${a2.got.some((g) => g.mark === m)}; rows in realtime.messages=${JSON.stringify(await rows(m))}; A2 statuses=${JSON.stringify(a2.statuses)}`); }
say("\n== 2e(ii) anonymous client Q joins PUBLIC 'os:probe' and PUBLIC 'private:os:probe', sends on each");
const Qc = L.anonymous(); const q1 = await L.join(Qc, "os:probe", false); const q2 = await L.join(Qc, "private:os:probe", false);
say(`  Q public os:probe: ${q1.first} ${q1.ms} ms err=${q1.err}; Q public private:os:probe: ${q2.first} ${q2.ms} ms err=${q2.err}`);
await sleep(1000);
for (const [name, ch] of [["os:probe", q1.ch], ["private:os:probe", q2.ch]]) { const m = mk("qpub-"); let ans; try { ans = await ch.send({ type: "broadcast", event: "forged", payload: { mark: m } }); } catch (e) { ans = "THREW " + e.message; } await sleep(3000);
  say(`  anon public ${name}: send answered=${JSON.stringify(ans)}; private subscriber A1 got=${a1.got.some((g) => g.mark === m)}; rows=${(await rows(m)).length}`); }
say("\n== 2e(iii) signed-in client P joins PUBLIC 'os:probe' and PUBLIC 'private:os:probe', sends on each");
const Pc = await L.signedIn(); const p1 = await L.join(Pc, "os:probe", false); const p2 = await L.join(Pc, "private:os:probe", false);
say(`  P public os:probe: ${p1.first} ${p1.ms} ms err=${p1.err}; P public private:os:probe: ${p2.first} ${p2.ms} ms err=${p2.err}`);
await sleep(1000);
for (const [name, ch] of [["os:probe", p1.ch], ["private:os:probe", p2.ch]]) { const m = mk("ppub-"); let ans; try { ans = await ch.send({ type: "broadcast", event: "forged", payload: { mark: m } }); } catch (e) { ans = "THREW " + e.message; } await sleep(3000);
  say(`  signed-in public ${name}: send answered=${JSON.stringify(ans)}; private subscriber A1 got=${a1.got.some((g) => g.mark === m)}; Q (anon, same public topic) got=${(name === "os:probe" ? q1 : q2).got.some((g) => g.mark === m)}; rows=${(await rows(m)).length}`); }
say("\n== control: A1 still receives the door after all of that");
{ const m = mk("end-"); const t = await L.sendBridge("os:probe", m); await L.waitFor([a1], m, 5000); const h = a1.got.find((g) => g.mark === m); say(`  A1=${h ? (h.at - t).toFixed(1) + " ms" : "LOST(5s)"}`); }
say("totals: " + JSON.stringify({ A1: a1.got.length, A2: a2.got.length, N: n.got.length, Q1: q1.got.length, Q2: q2.got.length, P1: p1.got.length, P2: p2.got.length }));
say("events seen by A1: " + JSON.stringify([...new Set(a1.got.map((g) => g.event))]));
say(`notices: ${JSON.stringify(L.notices)}`);
say(`rt at the end: ${await L.rtState()}`);
for (const cl of [A1c, A2c, Nc, Qc, Pc]) await cl.removeAllChannels();
await L.dropUser(); await L.admin.end(); await L.engine.end(); clearTimeout(hard); process.exit(0);
