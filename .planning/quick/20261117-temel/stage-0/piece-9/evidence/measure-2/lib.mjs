// Shared by m5/m6: the FOUNDATION bench only. Keys are read from `supabase status` of foundation/bench and never printed.
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
const { createClient } = await import("/home/dxb/DxB Global OS/node_modules/.pnpm/@supabase+supabase-js@2.110.0/node_modules/@supabase/supabase-js/dist/index.mjs");
const pg = (await import("/home/dxb/DxB Global OS/foundation/bench/node_modules/pg/lib/index.js")).default;
const bench = await import("/home/dxb/DxB Global OS/foundation/bench/src/index.ts");
export const say = (...a) => console.log(...a);
const status = execFileSync("node", ["/home/dxb/DxB Global OS/foundation/bench/src/cli.ts", "status"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
const SYSID = (status.match(/^INSTANCE_STANDING sysid=(\d+)$/) ?? [])[1];
if (!SYSID) { say("REFUSED: no standing foundation instance"); process.exit(9); }
const st = JSON.parse(execFileSync("/home/dxb/DxB Global OS/foundation/bench/node_modules/.bin/supabase", ["status", "--workdir", "/home/dxb/DxB Global OS/foundation/bench", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
export const URL_ = st.API_URL; if (URL_ !== "http://127.0.0.1:54521") { say("REFUSED: API_URL is not the foundation bench"); process.exit(9); }
const ANON = st.ANON_KEY, SERVICE = st.SERVICE_ROLE_KEY;
const db = async (cs) => { const c = new pg.Client({ connectionString: cs }); c.on("error", () => {}); await c.connect(); return c; };
export const admin = await db(bench.connectionString());
if ((await admin.query("select system_identifier::text s from pg_control_system()")).rows[0].s !== SYSID) { say("REFUSED: db not the foundation bench"); process.exit(9); }
export const engine = await db(bench.loginConnectionString("os_engine"));
if ((await engine.query("select session_user::text u")).rows[0].u !== "os_engine") { say("REFUSED: engine session is not os_engine"); process.exit(9); }
export const sysid = SYSID;
export const notices = []; for (const c of [admin, engine]) c.on("notice", (n) => notices.push(`${n.severity} ${n.message}`));
const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const svc = createClient(URL_, SERVICE, opts);
const email = `probe-${randomBytes(4).toString("hex")}@example.test`, password = randomBytes(18).toString("base64url");
export let userId;
export async function makeUser() { const made = await svc.auth.admin.createUser({ email, password, email_confirm: true }); if (made.error) throw new Error("createUser " + made.error.message); userId = made.data.user.id; return userId; }
export async function dropUser() { if (userId) await svc.auth.admin.deleteUser(userId).catch(() => {}); }
export async function signedIn() { const c = createClient(URL_, ANON, opts); const r = await c.auth.signInWithPassword({ email, password }); if (r.error) throw new Error("sign-in " + r.error.message); await c.realtime.setAuth(r.data.session.access_token); return c; }
export function anonymous() { return createClient(URL_, ANON, opts); }
export const t0 = performance.now();
export const now = () => Math.round(performance.now() - t0);
/** subscribe; resolves at the first status; records every status and every broadcast (any event) */
export function join(client, topic, isPrivate, waitMs = 15000) {
  const ch = client.channel(topic, { config: { private: isPrivate } });
  const got = []; const statuses = [];
  ch.on("broadcast", { event: "*" }, (m) => got.push({ at: performance.now(), mark: m.payload?.mark, event: m.event, payload: m.payload }));
  const start = performance.now();
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ ch, got, statuses, first: "NO_ANSWER", ms: waitMs, start }), waitMs);
    ch.subscribe((s, err) => { statuses.push(`${s}${err ? " : " + (err.message ?? String(err)) : ""} @${Math.round(performance.now() - start)}ms`);
      if (statuses.length === 1) { clearTimeout(timer); resolve({ ch, got, statuses, first: s, err: err?.message, ms: Math.round(performance.now() - start), start, subscribedAt: performance.now() }); } });
  });
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const mk = (p = "") => p + randomBytes(4).toString("hex");
/** the bridge, through a door of os called by the real os_engine session */
export const sendBridge = async (topic, mark) => { const t = performance.now(); await engine.query("select os.trial_send($1,'look',jsonb_build_object('mark',$2::text))", [topic, mark]); return t; };
export const sendPg = async (topic, mark, priv = true) => { const t = performance.now(); await admin.query("select realtime.send(jsonb_build_object('mark',$2::text),'look',$1,$3)", [topic, mark, priv]); return t; };
export const waitFor = async (subs, mark, ms) => { const dl = performance.now() + ms; while (performance.now() < dl && !subs.every((s) => s.got.some((g) => g.mark === mark))) await sleep(2); };
export async function rtState() {
  const pub = (await admin.query("select string_agg(pubname, ',' order by pubname) p from pg_publication")).rows[0].p;
  const slots = (await admin.query("select string_agg(slot_name||':'||plugin||':'||slot_type||':active='||active||':temp='||temporary, ',' order by slot_name) s from pg_replication_slots")).rows[0].s;
  const pubrel = (await admin.query("select string_agg(p.pubname||'->'||pr.prrelid::regclass::text, ',') r from pg_publication_rel pr join pg_publication p on p.oid=pr.prpubid")).rows[0].r;
  const parts = (await admin.query("select count(*)::int n from pg_inherits where inhparent='realtime.messages'::regclass")).rows[0].n;
  return `pubs=[${pub}] pubrels=[${pubrel ?? ""}] slots=[${slots ?? ""}] partitions=${parts}`;
}
