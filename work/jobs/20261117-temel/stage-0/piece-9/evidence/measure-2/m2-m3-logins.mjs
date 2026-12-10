// M2 and the real-session part of M3, on the FOUNDATION bench only. Passwords are read by the bench's own function and never printed.
import { execFileSync } from "node:child_process";
const pg = (await import("/home/dxb/DxB Global OS/foundation/bench/node_modules/pg/lib/index.js")).default;
const bench = await import("/home/dxb/DxB Global OS/foundation/bench/src/index.ts");
const status = execFileSync("node", ["/home/dxb/DxB Global OS/foundation/bench/src/cli.ts", "status"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
const SYSID = (status.match(/^INSTANCE_STANDING sysid=(\d+)$/) ?? [])[1];
const say = (...a) => console.log(...a);
if (!SYSID) { say("REFUSED: no standing foundation instance"); process.exit(9); }
const connect = async (cs) => { const c = new pg.Client({ connectionString: cs, connectionTimeoutMillis: 10000 }); c.on("error", () => {}); await c.connect(); return c; };
const admin = await connect(bench.connectionString());
if ((await admin.query("select system_identifier::text s from pg_control_system()")).rows[0].s !== SYSID) { say("REFUSED: not the foundation bench"); process.exit(9); }
const as = {};
for (const r of ["os_engine", "os_executor", "os_intake", "os_reader"]) { as[r] = await connect(bench.loginConnectionString(r)); as[r].notices = []; as[r].on("notice", (n) => as[r].notices.push(`${n.severity} ${n.code} ${n.message}`)); }
for (const r of Object.keys(as)) { const { rows } = await as[r].query("select session_user::text su, current_user::text cu, (select system_identifier::text from pg_control_system()) s"); say(`login ${r}: session_user=${rows[0].su} current_user=${rows[0].cu} sysid_ok=${rows[0].s === SYSID}`); }
const errOf = (e) => `SQLSTATE ${e.code} | ${e.message}`;
const cols = "id, topic, extension, payload, event, private, updated_at, inserted_at";

say("\n== M2 os_engine (real session) calls os.trial_look()");
try { await as.os_engine.query("select os.trial_look()"); say("  returned; notices=" + JSON.stringify(as.os_engine.notices.splice(0))); } catch (e) { say("  ERROR " + errOf(e)); }
const bridgeRow = (await admin.query(`select ${cols} from realtime.messages where payload->>'mark'='m2-bridge' and event='look'`)).rows;
say(`  rows with mark m2-bridge: ${bridgeRow.length}`); for (const r of bridgeRow) say("  ROW " + JSON.stringify(r));

say("\n== M2 postgres calls realtime.send('{\"mark\":\"m2-platform\"}', 'look', 'os:probe', true)");
const pnotices = []; admin.on("notice", (n) => pnotices.push(`${n.severity} ${n.code} ${n.message}`));
await admin.query(`select realtime.send('{"mark":"m2-platform"}'::jsonb, 'look', 'os:probe', true)`); say("  returned; notices=" + JSON.stringify(pnotices.splice(0)));
const platRow = (await admin.query(`select ${cols} from realtime.messages where payload->>'mark'='m2-platform' and event='look'`)).rows;
say(`  rows with mark m2-platform: ${platRow.length}`); for (const r of platRow) say("  ROW " + JSON.stringify(r));
if (bridgeRow[0] && platRow[0]) {
  say("\n== M2 column by column (bridge vs platform)");
  const types = (await admin.query("select attname, format_type(atttypid, atttypmod) t, attnotnull, pg_get_expr(d.adbin, d.adrelid) dflt from pg_attribute a left join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum where attrelid='realtime.messages'::regclass and attnum>0 and not attisdropped order by attnum")).rows;
  for (const t of types) { const a = bridgeRow[0][t.attname], b = platRow[0][t.attname]; say(`  ${t.attname} (${t.t}, notnull=${t.attnotnull}, default=${t.dflt}): bridge=${JSON.stringify(a)} platform=${JSON.stringify(b)} same=${JSON.stringify(a) === JSON.stringify(b)}`); }
  const pk = (p) => { const o = { ...p }; delete o.id; delete o.mark; return JSON.stringify(o); };
  say(`  payload keys bridge=${JSON.stringify(Object.keys(bridgeRow[0].payload))} platform=${JSON.stringify(Object.keys(platRow[0].payload))}; payload id == row id: bridge=${bridgeRow[0].payload.id === bridgeRow[0].id} platform=${platRow[0].payload.id === platRow[0].id}; payload minus id and mark same=${pk(bridgeRow[0].payload) === pk(platRow[0].payload)}`);
  const r = (await admin.query("select (select pg_partition_tree from (select tableoid::regclass::text pg_partition_tree from realtime.messages where payload->>'mark'='m2-bridge') x) b, (select tableoid::regclass::text from realtime.messages where payload->>'mark'='m2-platform') p")).rows[0];
  say(`  partition: bridge=${r.b} platform=${r.p}`);
}

say("\n== M2b payload that carries its own id: kept as given?");
try { await as.os_engine.query(`select os.trial_send('os:probe','look','{"mark":"m2-own-id","id":"given-by-caller"}'::jsonb)`); const r = (await admin.query("select id, payload from realtime.messages where payload->>'mark'='m2-own-id'")).rows; say("  " + JSON.stringify(r)); } catch (e) { say("  ERROR " + errOf(e)); }

say("\n== M3 the bridge's own refusals, through os.trial_send called by os_engine (real session)");
const cases = [
  ["topic dxb:probe", "select os.trial_send('dxb:probe','look','{\"mark\":\"m3-dxb\"}'::jsonb)"],
  ["topic os: alone", "select os.trial_send('os:','look','{\"mark\":\"m3-bare\"}'::jsonb)"],
  ["topic NULL", "select os.trial_send(null,'look','{\"mark\":\"m3-null\"}'::jsonb)"],
  ["event empty", "select os.trial_send('os:probe','','{\"mark\":\"m3-ev\"}'::jsonb)"],
  ["event NULL", "select os.trial_send('os:probe',null,'{\"mark\":\"m3-evnull\"}'::jsonb)"],
  ["payload array", "select os.trial_send('os:probe','look','[\"m3-arr\"]'::jsonb)"],
  ["payload scalar", "select os.trial_send('os:probe','look','\"m3-scalar\"'::jsonb)"],
  ["payload NULL", "select os.trial_send('os:probe','look',null)"],
  ["topic OS:probe (upper case)", "select os.trial_send('OS:probe','look','{\"mark\":\"m3-upper\"}'::jsonb)"],
];
for (const [name, sql] of cases) { try { await as.os_engine.query(sql); say(`  ${name}: RETURNED (no error)`); } catch (e) { say(`  ${name}: ${errOf(e)}`); } }
say("  rows with any m3- mark: " + (await admin.query("select count(*) n from realtime.messages where payload::text like '%m3-%'")).rows[0].n);

say("\n== M3 select os_broadcast.send(...) by each real login session");
for (const r of Object.keys(as)) { try { await as[r].query(`select os_broadcast.send('os:probe','look','{"mark":"m3-direct-${r}"}'::jsonb)`); say(`  ${r}: RETURNED`); } catch (e) { say(`  ${r}: ${errOf(e)}`); } }
say("\n== M3 os_engine (real session): set role os_broadcaster");
try { await as.os_engine.query("set role os_broadcaster"); say("  ACCEPTED"); } catch (e) { say("  " + errOf(e)); }
say("== M3 os_engine (real session): set role os_owner / anon (for comparison)");
for (const r of ["os_owner", "anon"]) { try { await as.os_engine.query(`set role ${r}`); say(`  set role ${r}: ACCEPTED`); await as.os_engine.query("reset role"); } catch (e) { say(`  set role ${r}: ${errOf(e)}`); } }
for (const c of [admin, ...Object.values(as)]) await c.end();
