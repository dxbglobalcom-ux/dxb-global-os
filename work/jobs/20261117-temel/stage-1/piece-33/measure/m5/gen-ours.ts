// Our own generator: the doors of a schema (its functions, no triggers) and its tables, read from pg_proc,
// pg_type and pg_attribute, typed as pg 8.22.0's default parsers deliver them. Deterministic: ordered by name and
// signature. Usage: node gen-ours.ts <schema> > out.ts
import { createRequire } from "node:module";
const pg = createRequire("/home/dxb/DxB Global OS/foundation/tests/package.json")("pg");
const schema = process.argv[2] ?? "os";
const c = new pg.Client({ host: "127.0.0.1", port: 54990, database: "postgres", user: "postgres", password: "p33local" });
await c.connect();
// Every type the schema's functions and tables use, resolved: a domain to its base, an array to its element.
const types = new Map<number, { name: string; cat: string; elem: number; base: number; enumLabels: string[] | null }>();
for (const t of (await c.query(`select t.oid::int, t.typname, t.typcategory, t.typelem::int, t.typbasetype::int,
    (select array_agg(e.enumlabel order by e.enumsortorder) from pg_enum e where e.enumtypid = t.oid) labels
    from pg_type t`)).rows) types.set(t.oid, { name: t.typname, cat: t.typcategory, elem: t.typelem, base: t.typbasetype, enumLabels: t.labels });
// As the driver parses the text form: int8 and numeric stay strings; int2/int4/oid/float are numbers; dates are Date.
const scalar: Record<string, string> = { int8: "string", numeric: "string", int2: "number", int4: "number", oid: "number",
  float4: "number", float8: "number", bool: "boolean", date: "Date", timestamp: "Date", timestamptz: "Date",
  json: "unknown", jsonb: "unknown", bytea: "Buffer", interval: "{ years?: number; months?: number; days?: number; hours?: number; minutes?: number; seconds?: number; milliseconds?: number }",
  void: "void", record: "Record<string, unknown>" };
const arrays: Record<string, string> = { int8: "string", numeric: "number" }; // _int8 → strings; _numeric → floats (pg-types 2.2.0)
function ts(oid: number): string {
  const t = types.get(oid);
  if (!t) throw new Error(`type ${oid} unknown`);
  if (t.base) return ts(t.base);
  if (t.enumLabels) return t.enumLabels.map((l) => JSON.stringify(l)).join(" | ");
  if (t.cat === "A") { const e = types.get(t.elem)!; return `(${arrays[e.name] ?? ts(t.elem)} | null)[]`; }
  return scalar[t.name] ?? "string";
}
const q = (s: string) => (/^[a-z_][a-z0-9_]*$/.test(s) ? s : JSON.stringify(s));
const out: string[] = [`// Generated from the catalogue of schema ${schema}. Do not edit: a test regenerates it and compares.`, ""];
out.push(`export interface Doors {`);
const fns = (await c.query(`select p.proname, p.oid::int, p.prorettype::int, p.proretset, p.proargnames, p.proargmodes::text[] modes,
    coalesce(p.proallargtypes, p.proargtypes::oid[])::int[] argtypes, p.pronargdefaults, pg_get_function_identity_arguments(p.oid) sig
    from pg_proc p where p.pronamespace = $1::regnamespace and p.prokind = 'f' and p.prorettype <> 'trigger'::regtype
    order by p.proname, sig`, [schema])).rows;
const byName = new Map<string, string[]>();
for (const f of fns) {
  const modes: string[] = f.modes ?? f.argtypes.map(() => "i");
  const names: string[] = f.proargnames ?? [];
  const ins = f.argtypes.map((t: number, i: number) => ({ t, m: modes[i], n: names[i] || `$${i + 1}` })).filter((a: any) => a.m === "i" || a.m === "b" || a.m === "v");
  const outs = f.argtypes.map((t: number, i: number) => ({ t, m: modes[i], n: names[i] })).filter((a: any) => a.m === "o" || a.m === "b" || a.m === "t");
  const firstDefault = ins.length - f.pronargdefaults;
  // The catalogue says nothing of a function's NOT NULL: every argument may be passed null, every column may come back null.
  const args = ins.map((a: any, i: number) => `${q(a.n)}${i >= firstDefault ? "?" : ""}: ${ts(a.t)} | null`).join("; ");
  const row = `{ ${outs.map((o: any) => `${q(o.n)}: ${ts(o.t)} | null`).join("; ")} }`;
  const returns = outs.length || f.proretset ? `${outs.length ? row : "(" + ts(f.prorettype) + " | null)"}[]` : f.prorettype === 2278 ? "void" : `${ts(f.prorettype)} | null`;
  const sig = `{ args: { ${args} }; returns: ${returns} }`;
  byName.set(f.proname, [...(byName.get(f.proname) ?? []), sig]);
}
for (const [n, sigs] of byName) out.push(`  ${q(n)}: ${sigs.join(" | ")};`);
out.push(`}`, "", `export interface Tables {`);
const cols = (await c.query(`select c.relname, a.attname, a.atttypid::int, a.attnotnull, a.attnum from pg_class c
    join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    where c.relnamespace = $1::regnamespace and c.relkind in ('r','p','v') order by c.relname, a.attnum`, [schema])).rows;
let cur = "";
for (const r of cols) {
  if (r.relname !== cur) { if (cur) out.push(`  };`); out.push(`  ${q(r.relname)}: {`); cur = r.relname; }
  out.push(`    ${q(r.attname)}: ${ts(r.atttypid)}${r.attnotnull ? "" : " | null"};`);
}
if (cur) out.push(`  };`);
out.push(`}`, "");
process.stdout.write(out.join("\n"));
await c.end();
