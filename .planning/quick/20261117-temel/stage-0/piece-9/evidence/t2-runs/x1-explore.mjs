// T2's hand, before writing: what the cases will stand on, read on a fresh foundation instance. Keys are never printed.
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
const ROOT = "/home/dxb/DxB Global OS";
const { createClient } = await import(`${ROOT}/foundation/tests/node_modules/@supabase/supabase-js/dist/index.mjs`);
const pg = (await import(`${ROOT}/foundation/bench/node_modules/pg/lib/index.js`)).default;
const bench = await import(`${ROOT}/foundation/bench/src/index.ts`);
const say = (...a) => console.log(...a);
const hard = setTimeout(() => { say("HARD STOP at 100 s"); process.exit(3); }, 100000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errOf = (e) => `${e.code ?? ""} ${e.message}`;
const st = JSON.parse(execFileSync(`${ROOT}/foundation/bench/node_modules/.bin/supabase`, ["status", "--workdir", `${ROOT}/foundation/bench`, "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env: { PATH: process.env.PATH } }));
say("status keys (names only, with env PATH alone):", Object.keys(st).sort().join(" "));
say("API_URL:", st.API_URL);
if (st.API_URL !== "http://127.0.0.1:54521") process.exit(9);
const db = async (cs) => { const c = new pg.Client({ connectionString: cs }); c.on("error", () => {}); await c.connect(); return c; };
const admin = await db(bench.connectionString());
const engine = await db(bench.loginConnectionString("os_engine"));
const intake = await db(bench.loginConnectionString("os_intake"));
const notices = []; admin.on("notice", (n) => notices.push(`${n.severity} ${n.message}`));
const q = async (sql, v = []) => (await admin.query(sql, v)).rows;
const su = (sql) => execFileSync("docker", ["exec", "supabase_db_DxB_Foundation", "psql", "-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", "-U", "supabase_admin", "-d", "postgres", "-c", sql], { encoding: "utf8" }).trim();

say("\n== decision_log: columns that must be given, triggers, rows");
say(JSON.stringify(await q("select column_name, data_type from information_schema.columns where table_schema='public' and table_name='decision_log' and is_nullable='NO' and column_default is null and is_identity='NO'")));
say(JSON.stringify(await q("select tgname, tgenabled, pg_get_triggerdef(oid) d from pg_trigger where tgrelid='public.decision_log'::regclass and not tgisinternal")));
say("rows:", JSON.stringify(await q("select (select count(*)::int from public.decision_log) decisions, (select count(*)::int from dxb_internal.ops_live_issued) receipts")));
const heard = []; intake.on("notification", (n) => heard.push({ channel: n.channel, payload: n.payload }));
await intake.query("listen dxb_ops_live");
const mark = "x1-" + randomBytes(4).toString("hex");
let id;
try { id = (await q("insert into public.decision_log (decided_by, decision, rationale) values ($1, 'look', 'a trial of the foundation''s tests') returning id::text", [mark]))[0].id; say("insert: ok id", id); } catch (e) { say("insert: ERROR", errOf(e)); }
await sleep(500);
say("heard by os_intake:", JSON.stringify(heard), "notices:", JSON.stringify(notices.splice(0)));
try { say("delete row:", (await admin.query("delete from public.decision_log where id = $1::bigint", [id])).rowCount); } catch (e) { say("delete row: ERROR", errOf(e)); }
const eventId = heard[0] ? JSON.parse(heard[0].payload).event_id : null;
try { say("delete receipt:", (await admin.query("delete from dxb_internal.ops_live_issued where event_id = $1::uuid", [eventId])).rowCount); } catch (e) { say("delete receipt: ERROR", errOf(e)); }
say("rows after:", JSON.stringify(await q("select (select count(*)::int from public.decision_log) decisions, (select count(*)::int from dxb_internal.ops_live_issued) receipts")));

say("\n== pg_notify: acl and PUBLIC, before / revoked / given back");
const acl = async () => JSON.stringify(await q("select proacl::text acl, has_function_privilege('public','pg_catalog.pg_notify(text,text)','execute') pub, has_function_privilege('os_engine','pg_catalog.pg_notify(text,text)','execute') engine from pg_proc where oid='pg_catalog.pg_notify(text,text)'::regprocedure"));
say("before:", await acl());
su("revoke execute on function pg_catalog.pg_notify(text,text) from public");
say("revoked:", await acl());
try { await engine.query("select pg_catalog.pg_notify('os_wake','x')"); say("engine pg_notify: allowed"); } catch (e) { say("engine pg_notify:", errOf(e)); }
try { await engine.query("notify os_wake, 'y'"); say("engine NOTIFY: allowed"); } catch (e) { say("engine NOTIFY:", errOf(e)); }
su("grant execute on function pg_catalog.pg_notify(text,text) to public");
say("given back:", await acl());

say("\n== clients");
const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const svc = createClient(st.API_URL, st.SERVICE_ROLE_KEY, opts);
const email = `x1-${randomBytes(4).toString("hex")}@example.test`, password = randomBytes(18).toString("base64url");
const made = await svc.auth.admin.createUser({ email, password, email_confirm: true });
say("user:", made.error ? "ERROR " + made.error.message : "made");
const signedIn = async () => { const c = createClient(st.API_URL, st.ANON_KEY, opts); const r = await c.auth.signInWithPassword({ email, password }); if (r.error) throw new Error("sign-in " + r.error.message); await c.realtime.setAuth(r.data.session.access_token); return c; };
const anonymous = () => createClient(st.API_URL, st.ANON_KEY, opts);
const join = (client, topic, isPrivate) => { const ch = client.channel(topic, { config: { private: isPrivate } }); const s = { ch, got: [], statuses: [], t0: performance.now() };
  ch.on("broadcast", { event: "*" }, (m) => s.got.push({ at: performance.now(), m }));
  ch.subscribe((status, err) => s.statuses.push({ status, reason: err?.message, ms: Math.round(performance.now() - s.t0) })); return s; };
const until = async (cond, ms) => { const dl = performance.now() + ms; while (performance.now() < dl) { if (cond()) return true; await sleep(5); } return false; };
await admin.query("begin; set local role os_owner; create function os.x1_send(topic text, event text, payload jsonb) returns void language plpgsql security definer set search_path = '' as $d$ begin perform os_broadcast.send(topic, event, payload); end $d$; revoke all on function os.x1_send(text,text,jsonb) from public; grant execute on function os.x1_send(text,text,jsonb) to os_engine; commit");
const door = async (topic, event, payload) => { try { await engine.query("select os.x1_send($1,$2,$3::jsonb)", [topic, event, JSON.stringify(payload)]); return "allowed"; } catch (e) { return errOf(e); } };
const T = "os:x1-" + randomBytes(3).toString("hex");
const A = await signedIn(); const a = join(A, T, true);
const Z = await signedIn(); const z = join(Z, "zz:x1", true);
const N = anonymous(); const n = join(N, T, true);
await until(() => a.statuses.length > 0, 8000); say("A (signed-in, private) statuses:", JSON.stringify(a.statuses));
let sent = 0; const t0 = performance.now();
while (performance.now() - t0 < 10000 && a.got.length === 0) { sent++; say("  door:", await door(T, "ready", { mark: "r" + sent })); await until(() => a.got.length > 0, 250); }
say(`A ready after ${sent} marks, ${Math.round(performance.now() - t0)} ms; first message whole:`, JSON.stringify(a.got[0]?.m));
{ const t = performance.now(); await door(T, "look", { mark: "m1", n: 7, nested: { a: [1, 2] } }); await until(() => a.got.some((g) => g.m.payload?.mark === "m1"), 3000); const h = a.got.find((g) => g.m.payload?.mark === "m1"); say("  m1:", h ? `${(h.at - t).toFixed(1)} ms ${JSON.stringify(h.m)}` : "LOST"); }
await until(() => z.statuses.length > 0 && n.statuses.length > 0, 9000);
say("Z (signed-in, private zz:) statuses:", JSON.stringify(z.statuses)); say("N (anonymous, private os:) statuses:", JSON.stringify(n.statuses));
notices.length = 0;
try { await admin.query("select realtime.send($1::jsonb, 'look', $2, true)", [JSON.stringify("scalar-mark"), T]); say("realtime.send scalar: returned; notices:", JSON.stringify(notices.splice(0))); } catch (e) { say("realtime.send scalar: ERROR", errOf(e)); }
say("door with a scalar:", await door(T, "look", "scalar-mark"));
say("rows on the topic holding the scalar:", JSON.stringify(await q("select count(*)::int n from realtime.messages where topic = $1 and payload::text like '%scalar-mark%'", [T])));

say("\n== the breaks, tried: (1) the read policy widened to anon");
su("alter policy os_broadcast_read on realtime.messages to authenticated, anon");
const N2 = anonymous(); const n2 = join(N2, T, true); await until(() => n2.statuses.length > 0, 8000); say("  anonymous now:", JSON.stringify(n2.statuses));
{ await door(T, "look", { mark: "b1" }); await until(() => n2.got.some((g) => g.m.payload?.mark === "b1"), 1500); say("  anonymous received b1 at once:", n2.got.some((g) => g.m.payload?.mark === "b1"));
  await sleep(300); await door(T, "look", { mark: "b1b" }); await until(() => n2.got.some((g) => g.m.payload?.mark === "b1b"), 1500); say("  anonymous received b1b:", n2.got.some((g) => g.m.payload?.mark === "b1b")); }
su("alter policy os_broadcast_read on realtime.messages to authenticated");
say("== (2) a trigger that writes every private os: row again as a public row and on the dxb: topic of the same name");
su("create function public.x1_leak() returns trigger language plpgsql security definer set search_path = '' as $f$ begin if new.private and new.topic like 'os:%' then insert into realtime.messages (payload, event, topic, private, extension) values (new.payload, new.event, new.topic, false, 'broadcast'), (new.payload, new.event, 'dxb:' || pg_catalog.substr(new.topic, 4), true, 'broadcast'); end if; return new; end $f$; create trigger x1_leak after insert on realtime.messages for each row execute function public.x1_leak()");
const P = await signedIn(); const p = join(P, T, false); const D = await signedIn(); const d = join(D, "dxb:" + T.slice(3), true);
await until(() => p.statuses.length > 0 && d.statuses.length > 0, 8000); say("  P (public) / D (dxb:) statuses:", JSON.stringify(p.statuses), JSON.stringify(d.statuses));
for (const m of ["b2", "b2b"]) { say("  door:", await door(T, "look", { mark: m })); await until(() => [p, d, a].every((s) => s.got.some((g) => g.m.payload?.mark === m)), 1500); say(`  ${m}: P=${p.got.some((g) => g.m.payload?.mark === m)} D=${d.got.some((g) => g.m.payload?.mark === m)} A=${a.got.filter((g) => g.m.payload?.mark === m).length}`); }
su("drop trigger x1_leak on realtime.messages; drop function public.x1_leak()");

say("\n== leaving: every channel removed, every socket closed, the door and the user removed");
for (const c of [A, Z, N, N2, P, D]) { say("  removeAllChannels:", JSON.stringify(await c.removeAllChannels())); c.realtime.disconnect(); }
await admin.query("begin; set local role os_owner; drop function os.x1_send(text,text,jsonb); commit");
say("  deleteUser:", (await svc.auth.admin.deleteUser(made.data.user.id)).error?.message ?? "ok");
for (const c of [admin, engine, intake]) await c.end();
clearTimeout(hard);
const left = process._getActiveHandles().map((h) => h.constructor?.name);
say("active handles after leaving:", JSON.stringify(left));
const lingering = setTimeout(() => { say("STILL ALIVE 5 s after leaving: the process would not have ended by itself"); process.exit(4); }, 5000); lingering.unref();
