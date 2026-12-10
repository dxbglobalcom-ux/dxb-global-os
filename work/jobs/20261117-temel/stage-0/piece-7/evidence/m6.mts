// M6: real denials. usage: m6.mts <who> <via|-> <old|os> <outfile>
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const req = createRequire("/home/dxb/DxB Global OS/foundation/bench/");
const { Client } = req("pg");
const { urlFor } = await import("./q.mts");
const [who, via, scope, out] = process.argv.slice(2);
const c = new Client({ connectionString: urlFor(who) }); c.on("error", () => undefined);
const t0 = Date.now();
await c.connect();
const permitted = (await c.query("select current_user, session_user")).rows[0];
await c.query("begin");
if (via !== "-") await c.query(`set local role ${via}`);
const cu = (await c.query("select current_user")).rows[0].current_user;
const nsf = scope === "os" ? "n.nspname in ('os','os_chain')" : "n.nspname not in ('os','os_chain','pg_catalog','information_schema','pg_toast') and n.nspname !~ '^pg_(temp|toast_temp)_'";
const rels = (await c.query(`select format('%I.%I',n.nspname,c.relname) q, n.nspname s, c.relkind k, has_table_privilege(c.oid,'SELECT') sel,
  has_table_privilege(c.oid,'INSERT') ins, has_table_privilege(c.oid,'UPDATE') upd, has_table_privilege(c.oid,'DELETE') del, has_table_privilege(c.oid,'TRUNCATE') tru,
  has_schema_privilege(n.oid,'USAGE') su, (select quote_ident(attname) from pg_attribute where attrelid=c.oid and attnum>0 and not attisdropped and attgenerated='' order by attnum limit 1) col
  from pg_class c join pg_namespace n on n.oid=c.relnamespace where ${nsf} and c.relkind in ('r','p','v','m','f') order by 1`)).rows;
const seqs = (await c.query(`select format('%I.%I',n.nspname,c.relname) q, n.nspname s, has_sequence_privilege(c.oid,'SELECT') sel, has_sequence_privilege(c.oid,'USAGE') usg, has_sequence_privilege(c.oid,'UPDATE') upd, has_schema_privilege(n.oid,'USAGE') su from pg_class c join pg_namespace n on n.oid=c.relnamespace where ${nsf} and c.relkind='S' order by 1`)).rows;
const fns = (await c.query(`select p.oid::regprocedure::text sig, format('%I.%I',n.nspname,p.proname) q, n.nspname s, p.prokind k, p.prosecdef d, p.prorettype::regtype::text rt,
  array(select format_type(t,null) from unnest(p.proargtypes::oid[]) t) args, exists(select 1 from unnest(p.proargtypes::oid[]) t join pg_type y on y.oid=t where y.typtype='p') pseudo,
  p.provariadic<>0 variadic, has_function_privilege(p.oid,'EXECUTE') ex, has_schema_privilege(n.oid,'USAGE') su
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace where ${nsf} order by 1`)).rows;
const rows: string[] = []; const tally: Record<string, number> = {};
const cls = (m: string) => /permission denied for schema/.test(m) ? "schema" : /permission denied for (table|view|materialized view|foreign table|relation)/.test(m) ? "table" : /permission denied for sequence/.test(m) ? "sequence" : /permission denied for function|permission denied for procedure|permission denied for aggregate/.test(m) ? "function" : "other";
async function attempt(kind: string, obj: string, sql: string, expect: string) {
  await c.query("savepoint s");
  let code = "OK", msg = "";
  try { await c.query(sql); } catch (e: any) { code = e.code ?? "?"; msg = e.message; }
  await c.query("rollback to savepoint s");
  const k = `${kind} ${code} ${code === "OK" ? "" : cls(msg)}`.trim(); tally[k] = (tally[k] ?? 0) + 1;
  rows.push([kind, obj, expect, code, code === "OK" ? "" : cls(msg), msg.slice(0, 140)].join("\t"));
}
for (const r of rels) await attempt("select", r.q, `select 1 from ${r.q} limit 0`, r.sel && r.su ? "allowed" : "denied");
for (const s of seqs) {
  await attempt("last_value", s.q, `select last_value from ${s.q}`, s.sel && s.su ? "allowed" : "denied");
  if ((s.usg || s.upd) && s.su) { rows.push(["nextval", s.q, "allowed", "NOT-TRIED", "", "catalogue says permitted; nextval is not undone by rollback"].join("\t")); tally["nextval NOT-TRIED(permitted)"] = (tally["nextval NOT-TRIED(permitted)"] ?? 0) + 1; }
  else await attempt("nextval", s.q, `select nextval('${s.q}')`, "denied");
}
for (const f of fns) {
  if (f.ex && f.su) { tally["call NOT-TRIED(permitted)"] = (tally["call NOT-TRIED(permitted)"] ?? 0) + 1; rows.push(["call", f.sig, "allowed", "NOT-TRIED", "", ""].join("\t")); continue; }
  const a = (f.args as string[]).map((t: string, i: number) => (f.variadic && i === f.args.length - 1 ? "variadic " : "") + `null::${t}`).join(", ");
  const sql = f.k === "p" ? `call ${f.q}(${a})` : f.k === "w" ? `select ${f.q}(${a}) over ()` : `select ${f.q}(${a})`;
  const tag = `call${f.rt === "trigger" ? "[trigger]" : f.rt === "event_trigger" ? "[event_trigger]" : f.pseudo ? "[pseudo-arg]" : f.k === "a" ? "[aggregate]" : ""}`;
  await attempt(tag, f.sig, sql, "denied");
}
// writes: ten relations of each schema (tables and views first), zero rows touched, rolled back
const bySchema: Record<string, any[]> = {};
for (const r of rels) (bySchema[r.s] ??= []).push(r);
for (const [s, list] of Object.entries(bySchema)) for (const r of list.slice(0, 10)) {
  if (!r.col) continue;
  await attempt("insert", r.q, `insert into ${r.q} select * from ${r.q} where false`, r.ins && r.sel && r.su ? "allowed" : "denied");
  await attempt("update", r.q, `update ${r.q} set ${r.col} = ${r.col} where false`, r.upd && r.sel && r.su ? "allowed" : "denied");
  await attempt("delete", r.q, `delete from ${r.q} where false`, r.del && r.sel && r.su ? "allowed" : "denied");
  if (r.k === "r" || r.k === "p") await attempt("truncate", r.q, `truncate ${r.q}`, r.tru && r.su ? "allowed" : "denied");
}
if (scope === "os") { await attempt("create", "os.probe", "create table os.probe(i int)", "denied"); await attempt("create", "os_chain.probe", "create table os_chain.probe(i int)", "denied"); }
await c.query("rollback"); await c.end();
writeFileSync(out, rows.join("\n") + "\n");
const mism = rows.filter((l) => { const [, , e, code] = l.split("\t"); return code !== "NOT-TRIED" && ((e === "allowed") !== (code === "OK")); });
const non42501 = rows.filter((l) => { const [, , , code] = l.split("\t"); return code !== "42501" && code !== "NOT-TRIED"; });
console.log(`AS ${permitted.current_user}${via !== "-" ? " -> " + cu : ""} scope=${scope}: permitted 'select current_user' ok; rels=${rels.length} seqs=${seqs.length} fns=${fns.length} attempts=${rows.length} non42501=${non42501.length} catalogue-mismatch=${mism.length} ms=${Date.now() - t0}`);
console.log("  " + JSON.stringify(tally));
for (const m of mism) console.log("  MISMATCH " + m);
