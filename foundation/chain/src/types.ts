import { closeSync, constants, fstatSync, openSync, readFileSync, writeFileSync } from "node:fs";
import pg from "pg";

type Type = { oid: number; name: string; category: string; elem: number; base: number; labels: string[] | null };
type Column = { relation: string; name: string; type: number };
type Door = {
  name: string; result: number; many: boolean; names: string[] | null;
  modes: string[] | null; types: number[]; defaults: number;
};

// The driver's text parsers leave bigint and numeric alone, except in numeric arrays.
const scalars = new Map(Object.entries({
  int2: "number", int4: "number", float4: "number", float8: "number", oid: "number",
  bool: "boolean", date: "Date", timestamp: "Date", timestamptz: "Date", bytea: "Buffer",
  interval: "{ years?: number; months?: number; days?: number; hours?: number; minutes?: number; seconds?: number; milliseconds?: number }",
  json: "unknown", jsonb: "unknown", record: "Record<string, unknown>", void: "void",
}));
const field = (name: string) => /^[a-z_][a-z0-9_]*$/.test(name) ? name : JSON.stringify(name);

export async function doorTypes(client: pg.ClientBase): Promise<string> {
  const types = new Map<number, Type>();
  for (const t of (await client.query<Type>(`
    select oid, typname as name, typcategory as category, typelem as elem, typbasetype as base,
      (select array_agg(enumlabel::text order by enumsortorder) from pg_enum where enumtypid=t.oid) labels
    from pg_type t`)).rows) types.set(t.oid, t);

  const relations = new Map<string, Column[]>();
  for (const c of (await client.query<Column>(`
    select c.relname as relation, a.attname as name, a.atttypid as type
    from pg_class c join pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped
    where c.relnamespace='os'::regnamespace and c.relkind in ('r','p','v','c')
    order by c.relname collate "C", a.attnum`)).rows) {
    if (!relations.has(c.relation)) relations.set(c.relation, []);
    relations.get(c.relation)!.push(c);
  }

  // Render each reachable input row once, in catalogue traversal order.
  // Reserve its name first so an array or nested row can refer back to it.
  const inputsByRelation = new Map<string, string>();

  function ts(oid: number, output = false): string {
    const t = types.get(oid);
    if (!t) throw new Error("unknown catalogue type");
    if (t.base) return ts(t.base, output);
    if (t.labels) return t.labels.map(label => JSON.stringify(label)).join(" | ");
    if (t.category === "A") {
      const element = types.get(t.elem)?.name === "numeric" ? "number" : ts(t.elem, output);
      return `(${element} | null)[]`;
    }
    // The driver leaves a composite result in its wire text.
    if (output && t.category === "C") throw new Error("composite answer");
    // A row value passed to a function does not carry its table's constraints.
    if (t.category === "C" && relations.has(t.name)) {
      if (!inputsByRelation.has(t.name)) {
        inputsByRelation.set(t.name, "");
        const columns = relations.get(t.name)!.map(c => `${field(c.name)}: ${ts(c.type)}`);
        inputsByRelation.set(t.name, columns.join("; "));
      }
      return `InputRows[${JSON.stringify(t.name)}]`;
    }
    return scalars.get(t.name) ?? "string";
  }

  const doors = await client.query<Door>(`
    select proname as name, prorettype as result, proretset as many, proargnames as names,
      proargmodes::text[] as modes, coalesce(proallargtypes, proargtypes::oid[])::int[] as types,
      pronargdefaults as defaults
    from pg_proc where pronamespace='os'::regnamespace and prokind='f' and prorettype<>'trigger'::regtype
    order by proname collate "C", pg_get_function_identity_arguments(oid) collate "C"`);
  const signatures = new Map<string, string[]>();
  for (const d of doors.rows) {
    const params = d.types.map((oid, i) => ({
      name: field(d.names?.[i] || "$" + (i + 1)), mode: d.modes?.[i] ?? "i", oid,
    }));
    const inputs = params.filter(p => "ibv".includes(p.mode));
    const outputs = params.filter(p => "obt".includes(p.mode));
    const args = inputs.map((p, i) =>
      `${p.name}${i >= inputs.length - d.defaults ? "?" : ""}: ${ts(p.oid)} | null`).join("; ");
    const scalar = ts(d.result, true);
    const result = outputs.length
      ? "{ " + outputs.map(p => `${p.name}: ${ts(p.oid, true)} | null`).join("; ") + " }[]"
      : d.many ? `(${scalar} | null)[]` : scalar === "void" ? scalar : scalar + " | null";
    const signature = `{ args: { ${args} }; returns: ${result} }`;
    signatures.set(d.name, [...(signatures.get(d.name) ?? []), signature]);
  }
  const lines = ["// Generated from the os catalogue. Do not edit.", ""];
  if (inputsByRelation.size) {
    lines.push("type Row<T> = { [K in keyof T]: T[K] | null };", "", "interface InputRows {");
    for (const [name, columns] of inputsByRelation) lines.push(`  ${field(name)}: Row<{ ${columns} }>;`);
    lines.push("}", "");
  }
  lines.push("export interface Doors {");
  for (const [name, forms] of signatures) lines.push(`  ${field(name)}: ${forms.join(" | ")};`);
  return [...lines, "}", ""].join("\n");
}

// Check the same descriptor that supplies the text, even if the file is replaced.
export function readAddress(path: string): string {
  const fd = openSync(path, constants.O_RDONLY | constants.O_NONBLOCK | constants.O_NOFOLLOW);
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || (stat.mode & 0o7777) !== 0o600) throw new Error("address");
    const text = readFileSync(fd, "utf8").replace(/\r?\n$/, "");
    if (!text || /[\r\n\0]/.test(text)) throw new Error("address");
    return text;
  } finally { closeSync(fd); }
}

if (import.meta.main) {
  try {
    if (process.argv.length !== 4 || process.argv[2] !== "--address") throw new Error("address");
    const client = new pg.Client({ connectionString: readAddress(process.argv[3]) });
    client.on("error", () => { process.exitCode = 1; });
    try {
      await client.connect();
      writeFileSync(new URL("./doors.ts", import.meta.url), await doorTypes(client));
    } finally { await client.end(); }
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    console.error(code && /^[A-Z0-9]{5}$/.test(code) ? code : "catalogue");
    process.exitCode = 1;
  }
}
