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


say("\n== C9 repeat: 3 rounds, each a NEW signed-in client on private os:probe, first send immediately after SUBSCRIBED, then 4 more");
const all = [];
for (let round = 1; round <= 3; round++) {
  const A = await signedIn(); const a = await join(A, "os:probe", true);
  say(`round ${round} join: first=${a.first} after ${a.ms} ms`);
  for (let i = 1; i <= 5; i++) {
    const mark = mk(); const t = await sendOs("os:probe", mark);
    const deadline = performance.now() + 8000; while (performance.now() < deadline && !a.got.some((g) => g.mark === mark)) await sleep(2);
    const hit = a.got.find((g) => g.mark === mark); if (hit) all.push(Math.round(hit.at - t));
    say(`  send ${i}: received=${!!hit} ${hit ? (hit.at - t).toFixed(1) + " ms" : "(8 s)"} rows=${await rows(mark)}`);
  }
  await A.removeAllChannels();
}
say(`all latencies ms: ${JSON.stringify(all)} max=${Math.max(...all)}`);
await svc.auth.admin.deleteUser(made.data.user.id).catch(() => {});
await admin.end(); await engine.end(); process.exit(0);
