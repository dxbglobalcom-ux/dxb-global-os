// Real login sessions on the FOUNDATION bench. Passwords are read by the bench's own function and never printed.
const pg = (await import("/home/dxb/DxB Global OS/foundation/bench/node_modules/pg/lib/index.js")).default;
const bench = await import("/home/dxb/DxB Global OS/foundation/bench/src/index.ts");
const SYSID = "7713388014380769319";
const connect = async (cs) => { const c = new pg.Client({ connectionString: cs, connectionTimeoutMillis: 10000 }); c.on("error", () => {}); await c.connect();
  const { rows } = await c.query("select system_identifier::text s from pg_control_system()").catch(() => ({ rows: [{ s: "unreadable" }] }));
  return { c, sys: rows[0].s }; };
const say = (...a) => console.log(...a);
const errOf = (e) => `${e.code ?? ""} ${e.message}`;
const admin = (await connect(bench.connectionString())).c;
const { rows: [id] } = await admin.query("select system_identifier::text s from pg_control_system()");
if (id.s !== SYSID) { say("REFUSED: not the foundation bench"); process.exit(9); }
const as = {};
for (const r of ["os_engine", "os_executor", "os_intake", "os_reader"]) as[r] = (await connect(bench.loginConnectionString(r))).c;
for (const r of Object.keys(as)) { const { rows } = await as[r].query("select session_user::text su, current_user::text cu"); say(`login ${r}: session_user=${rows[0].su} current_user=${rows[0].cu}`); }

say("\n== B5 real login: os_engine calls os.probe_send (committed function; os_owner is a member of anon with inherit, insert policy to os_owner)");
const count = async (mark) => Number((await admin.query("select count(*) n from realtime.messages where payload->>'mark'=$1", [mark])).rows[0].n);
const notices = []; as.os_engine.on("notice", (n) => notices.push(`${n.severity} ${n.message}`));
for (const [topic, mark] of [["os:probe", "b5-real-os"], ["dxb:probe", "b5-real-dxb"]]) {
  const before = await count(mark);
  try { await as.os_engine.query("select os.probe_send($1,$2,true)", [topic, mark]); say(`  ${topic}: call returned without error`); } catch (e) { say(`  ${topic}: ERROR ${errOf(e)}`); }
  say(`  ${topic}: rows with mark before=${before} after=${await count(mark)}; notices=${JSON.stringify(notices.splice(0))}`);
}
say("\n== os_engine calls realtime.send directly");
try { await as.os_engine.query("select realtime.send('{}'::jsonb,'e','os:probe',true)"); say("  returned"); } catch (e) { say(`  ERROR ${errOf(e)}`); }
say("== os_engine inserts into realtime.messages directly");
try { await as.os_engine.query("insert into realtime.messages(topic,extension) values ('os:probe','broadcast')"); say("  inserted"); } catch (e) { say(`  ERROR ${errOf(e)}`); }

say("\n== B7 LISTEN/NOTIFY with four logins: os_executor LISTEN os_wake; os_intake LISTEN dxb_ops_live; os_reader LISTEN both");
const got = { os_executor: [], os_intake: [], os_reader: [] };
for (const r of Object.keys(got)) as[r].on("notification", (n) => got[r].push(`${n.channel}:${n.payload}`));
for (const [r, ch] of [["os_executor", "os_wake"], ["os_intake", "dxb_ops_live"], ["os_reader", "os_wake"], ["os_reader", "dxb_ops_live"]]) {
  try { await as[r].query(`listen ${ch}`); say(`  ${r} LISTEN ${ch}: accepted`); } catch (e) { say(`  ${r} LISTEN ${ch}: ERROR ${errOf(e)}`); }
}
const mark = Math.random().toString(36).slice(2, 8);
try { await as.os_engine.query("select pg_notify('os_wake', $1)", [`wake-${mark}`]); say("  os_engine pg_notify os_wake: accepted"); } catch (e) { say(`  os_engine pg_notify os_wake: ERROR ${errOf(e)}`); }
try { await as.os_engine.query(`notify dxb_ops_live, 'engine-into-old-${mark}'`); say("  os_engine NOTIFY dxb_ops_live: accepted"); } catch (e) { say(`  os_engine NOTIFY dxb_ops_live: ERROR ${errOf(e)}`); }
try { await admin.query("select pg_notify('dxb_ops_live', $1)", [`old-${mark}`]); say("  postgres pg_notify dxb_ops_live: accepted"); } catch (e) { say(`  postgres: ERROR ${errOf(e)}`); }
await new Promise((r) => setTimeout(r, 1500));
for (const r of Object.keys(got)) say(`  received by ${r}: ${JSON.stringify(got[r])}`);
for (const c of [admin, ...Object.values(as)]) await c.end();
