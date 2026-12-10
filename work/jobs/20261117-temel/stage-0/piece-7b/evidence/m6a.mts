// 6a: a write on public.hook_violations fires two closed definer trigger functions
// (fn_hook_violation_alert -> insert into alerts -> fn_alerts_broadcast -> notify_broadcast -> realtime.send).
// usage: m6a.mts <as: installer|service_role> <mode: rollback|commit-and-delete|revoked-rollback>
import { createRequire } from "node:module";
const req = createRequire("/home/dxb/DxB Global OS/foundation/bench/");
const { Client } = req("pg");
const [as, mode] = process.argv.slice(2);
const c = new Client({ connectionString: "postgresql://postgres:<local>@127.0.0.1:54522/postgres" });
c.on("error", () => undefined);
const notices: string[] = [];
c.on("notice", (n: any) => notices.push(`${n.severity} ${n.message}`));
await c.connect();
const one = async (sql: string, args: any[] = []) => (await c.query(sql, args)).rows;
const tag = `m7b-probe-${as}-${mode}-${Date.now()}`;
const counts = async () => (await one(`select (select count(*) from public.hook_violations where detail = $1)::int hv,
  (select count(*) from public.alerts where probable_cause = $1)::int al,
  (select count(*) from realtime.messages where payload->'payload'->>'title' like 'Hook violation:%' and payload->'entity'->>'id' in (select id::text from public.alerts where probable_cause = $1))::int rm,
  (select count(*) from realtime.messages)::int rm_all`, [tag]))[0];
console.log(`AS ${as} MODE ${mode} before:`, JSON.stringify(await counts()));
await c.query("begin");
if (mode === "revoked-rollback") {
  await c.query("revoke execute on function public.fn_hook_violation_alert() from service_role");
  await c.query("revoke execute on function public.fn_alerts_broadcast() from service_role");
  console.log("  revoked in txn; service_role may execute fn_hook_violation_alert:", (await one("select has_function_privilege('service_role','public.fn_hook_violation_alert()','execute') x"))[0].x,
    " fn_alerts_broadcast:", (await one("select has_function_privilege('service_role','public.fn_alerts_broadcast()','execute') x"))[0].x);
}
if (as === "service_role") await c.query("set local role service_role");
const who = (await one("select current_user, session_user"))[0];
console.log("  writing as", JSON.stringify(who));
const ins = await one(`insert into public.hook_violations (policy_id, gate, detail, action_taken) values ('const.halal_screen', 'pre', $1, 'escalated') returning id`, [tag]);
console.log("  inserted hook_violations id", ins[0].id);
if (as === "service_role") await c.query("reset role");
const inside = await counts();
console.log("  inside the transaction:", JSON.stringify(inside));
const al = await one(`select a.id, a.level, a.source, a.title from public.alerts a where a.probable_cause = $1`, [tag]);
console.log("  alert row:", JSON.stringify(al));
const rm = await one(`select m.topic, m.extension, m.event, m.payload->>'type' t, m.private from realtime.messages m where m.payload->'entity'->>'id' in (select id::text from public.alerts where probable_cause = $1)`, [tag]);
console.log("  realtime.messages row:", JSON.stringify(rm));
if (mode === "commit-and-delete") {
  await c.query("commit");
  console.log("  committed:", JSON.stringify(await counts()));
  await c.query("begin");
  const ids = al.map((r: any) => r.id);
  const d1 = await c.query(`delete from realtime.messages where payload->'entity'->>'id' = any($1::text[])`, [ids.map(String)]);
  const d2 = await c.query(`delete from public.alerts where probable_cause = $1`, [tag]);
  const d3 = await c.query(`delete from public.hook_violations where detail = $1`, [tag]);
  await c.query("commit");
  console.log(`  deleted realtime.messages=${d1.rowCount} alerts=${d2.rowCount} hook_violations=${d3.rowCount}`);
} else {
  await c.query("rollback");
  console.log("  rolled back");
}
console.log("  after:", JSON.stringify(await counts()));
console.log("  notices:", JSON.stringify(notices));
await c.end();
