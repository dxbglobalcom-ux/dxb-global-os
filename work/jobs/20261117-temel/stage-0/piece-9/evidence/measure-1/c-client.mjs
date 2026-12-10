// Part C on the FOUNDATION bench only. Keys are read from `supabase status` of foundation/bench and never printed.
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
const { createClient } = await import("/home/dxb/DxB Global OS/node_modules/.pnpm/@supabase+supabase-js@2.110.0/node_modules/@supabase/supabase-js/dist/index.mjs");
const pg = (await import("/home/dxb/DxB Global OS/foundation/bench/node_modules/pg/lib/index.js")).default;
const bench = await import("/home/dxb/DxB Global OS/foundation/bench/src/index.ts");
const say = (...a) => console.log(...a);
const st = JSON.parse(execFileSync("/home/dxb/DxB Global OS/foundation/bench/node_modules/.bin/supabase", ["status", "--workdir", "/home/dxb/DxB Global OS/foundation/bench", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
const URL_ = st.API_URL; if (URL_ !== "http://127.0.0.1:54521") { say("REFUSED: API_URL is not the foundation bench"); process.exit(9); }
const ANON = st.ANON_KEY, SERVICE = st.SERVICE_ROLE_KEY;
const db = async (cs) => { const c = new pg.Client({ connectionString: cs }); c.on("error", () => {}); await c.connect(); return c; };
const admin = await db(bench.connectionString());
if ((await admin.query("select system_identifier::text s from pg_control_system()")).rows[0].s !== "7713388014380769319") { say("REFUSED: db not the foundation bench"); process.exit(9); }
const engine = await db(bench.loginConnectionString("os_engine"));
const notices = []; for (const c of [admin, engine]) c.on("notice", (n) => notices.push(`${n.severity} ${n.message}`));
const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

// the user, made through the FOUNDATION instance's auth admin API
const svc = createClient(URL_, SERVICE, opts);
const email = `probe-${randomBytes(4).toString("hex")}@example.test`, password = randomBytes(18).toString("base64url");
const made = await svc.auth.admin.createUser({ email, password, email_confirm: true });
say(`user created: ${made.error ? "ERROR " + made.error.message : "ok id=" + made.data.user.id}`);

async function signedIn() { const c = createClient(URL_, ANON, opts); const r = await c.auth.signInWithPassword({ email, password }); if (r.error) throw new Error("sign-in " + r.error.message); await c.realtime.setAuth(r.data.session.access_token); return c; }
function anonymous() { return createClient(URL_, ANON, opts); }

/** subscribe; resolves with the first terminal status and how long it took; records every status and every broadcast */
function join(client, topic, isPrivate, waitMs = 12000) {
  const ch = client.channel(topic, { config: { private: isPrivate } });
  const got = []; const statuses = [];
  ch.on("broadcast", { event: "probe" }, (m) => got.push({ at: performance.now(), mark: m.payload?.mark, payload: m.payload }));
  const t0 = performance.now();
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ ch, got, statuses, first: "NO_ANSWER", ms: waitMs }), waitMs);
    ch.subscribe((status, err) => { statuses.push(`${status}${err ? " : " + (err.message ?? String(err)) : ""} @${Math.round(performance.now() - t0)}ms`);
      if (statuses.length === 1) { clearTimeout(timer); resolve({ ch, got, statuses, first: status, err: err?.message, ms: Math.round(performance.now() - t0) }); } });
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mk = () => randomBytes(5).toString("hex");
const sendOs = async (topic, mark, priv = true) => { const t = performance.now(); await engine.query("select os.probe_send($1,$2,$3)", [topic, mark, priv]); return t; };
const sendPg = async (topic, payloadSql, priv = true) => { const t = performance.now(); await admin.query(`select realtime.send(${payloadSql}, 'probe', $1, $2)`, [topic, priv]); return t; };
const rows = async (mark) => Number((await admin.query("select count(*) n from realtime.messages where payload->>'mark'=$1", [mark])).rows[0].n);

say("\n== C9 signed-in client, private os:probe, 5 sends through os.probe_send as os_engine");
const A = await signedIn(); const a = await join(A, "os:probe", true);
say(`join: first=${a.first} after ${a.ms} ms; statuses=${JSON.stringify(a.statuses)}`);
const latencies = [];
for (let i = 1; i <= 5; i++) {
  const mark = mk(); const before = a.got.length; const t = await sendOs("os:probe", mark);
  const deadline = performance.now() + 10000; while (performance.now() < deadline && !a.got.slice(before).some((g) => g.mark === mark)) await sleep(5);
  const hit = a.got.slice(before).find((g) => g.mark === mark);
  const extra = a.got.slice(before).filter((g) => g.mark !== mark).length;
  if (hit) latencies.push(Math.round(hit.at - t));
  say(`send ${i}: mark=${mark} received=${!!hit} ${hit ? Math.round(hit.at - t) + " ms" : "(10 s)"} other_messages=${extra} rows=${await rows(mark)}`);
}
say(`latencies ms: ${JSON.stringify(latencies)}; max=${Math.max(...latencies)}`);

say("\n== C10a anonymous client (anon key, no sign-in) on private os:probe");
const N = anonymous(); const n = await join(N, "os:probe", true);
await sleep(3000); say(`first=${n.first} after ${n.ms} ms; err=${n.err}; all statuses after 3 s more=${JSON.stringify(n.statuses)}`);
{ const mark = mk(); await sendOs("os:probe", mark); await sleep(4000); say(`anon got the os mark? ${n.got.some((g) => g.mark === mark)} (signed-in control got it: ${a.got.some((g) => g.mark === mark)}) messages to anon total=${n.got.length}`); }

say("\n== C10b signed-in client on private dxb:probe (old policy dxb:%), cross sends");
const B = await signedIn(); const b = await join(B, "dxb:probe", true);
say(`dxb join: first=${b.first} after ${b.ms} ms; statuses=${JSON.stringify(b.statuses)}`);
{ const mark = mk(); const t = await sendOs("os:probe", mark); await sleep(4000);
  say(`os send ${mark}: dxb subscriber got it=${b.got.some((g) => g.mark === mark)}; os subscriber got it=${a.got.some((g) => g.mark === mark)}`); }
{ const mark = mk(); const t = await sendPg("dxb:probe", `jsonb_build_object('mark','${mark}')`); const dl = performance.now() + 8000;
  while (performance.now() < dl && !b.got.some((g) => g.mark === mark)) await sleep(5); const hit = b.got.find((g) => g.mark === mark);
  await sleep(1000);
  say(`dxb send (postgres, realtime.send) ${mark}: dxb subscriber got it=${!!hit}${hit ? " in " + Math.round(hit.at - t) + " ms" : ""}; os subscriber got it=${a.got.some((g) => g.mark === mark)}`); }

say("\n== C10c signed-in client on os:probe as PUBLIC channel while sends are private");
const C = await signedIn(); const c = await join(C, "os:probe", false);
say(`public join: first=${c.first} after ${c.ms} ms; statuses=${JSON.stringify(c.statuses)}`);
{ const mark = mk(); await sendOs("os:probe", mark, true); await sleep(4000);
  say(`private send ${mark}: public subscriber got it=${c.got.some((g) => g.mark === mark)}; private subscriber got it=${a.got.some((g) => g.mark === mark)}`); }
{ const mark = mk(); const t = await sendOs("os:probe", mark, false); await sleep(4000); const hit = c.got.find((g) => g.mark === mark);
  say(`PUBLIC send (private=false) ${mark}: public subscriber got it=${!!hit}${hit ? " in " + Math.round(hit.at - t) + " ms" : ""}; private subscriber got it=${a.got.some((g) => g.mark === mark)}`); }
say("anonymous client on os:probe as PUBLIC channel:");
const N2 = anonymous(); const n2 = await join(N2, "os:probe", false);
say(`anon public join: first=${n2.first} after ${n2.ms} ms`);
{ const mark = mk(); await sendOs("os:probe", mark, false); await sleep(4000); say(`PUBLIC send ${mark}: anonymous public subscriber got it=${n2.got.some((g) => g.mark === mark)}`); }

say("\n== C10d signed-in client on a topic with no policy (zz:probe, private)");
const D = await signedIn(); const d = await join(D, "zz:probe", true); await sleep(2000);
say(`zz join: first=${d.first} after ${d.ms} ms; err=${d.err}; statuses=${JSON.stringify(d.statuses)}`);

say("\n== C11 sends that return without error and are not delivered (private os:probe subscriber standing)");
const cases = [
  ["postgres: realtime.send with a scalar payload '\"x\"'", async (mark) => sendPg("os:probe", `'"${mark}"'::jsonb`)],
  ["postgres: realtime.send with a JSON array payload", async (mark) => sendPg("os:probe", `jsonb_build_array('${mark}')`)],
  ["os_engine: os.probe_send to dxb:probe (insert policy refuses)", async (mark) => sendOs("dxb:probe", mark)],
  ["postgres: realtime.send to zz:probe (no select policy; row lands, no subscriber may join)", async (mark) => sendPg("zz:probe", `jsonb_build_object('mark','${mark}')`)],
  ["os_engine: os.probe_send to os:nobody (no subscriber)", async (mark) => sendOs("os:nobody", mark)],
];
for (const [name, fn] of cases) {
  const mark = mk(); notices.length = 0; const beforeA = a.got.length, beforeB = b.got.length, beforeD = d.got.length; let err = "none";
  try { await fn(mark); } catch (e) { err = `${e.code} ${e.message}`; }
  await sleep(3000);
  const landed = Number((await admin.query("select count(*) n from realtime.messages where payload::text like $1", [`%${mark}%`])).rows[0].n);
  say(`${name}: error=${err}; notices=${JSON.stringify(notices)}; rows=${landed}; delivered os=${a.got.length - beforeA} dxb=${b.got.length - beforeB} zz=${d.got.length - beforeD}`);
}
say("\n== final statuses"); for (const [k, v] of Object.entries({ a, n, b, c, n2, d })) say(`${k}: ${JSON.stringify(v.statuses)} messages=${v.got.length}`);
for (const cl of [A, N, B, C, N2, D]) await cl.removeAllChannels();
await svc.auth.admin.deleteUser(made.data.user.id).catch(() => {});
await admin.end(); await engine.end();
process.exit(0);
