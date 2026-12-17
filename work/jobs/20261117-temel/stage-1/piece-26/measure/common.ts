// Shared by the measurement files: where the numbers are written, three timed runs, plans, the real door text.
import { appendFileSync, readFileSync } from "node:fs";
import type { Client } from "pg";

const OUT = new URL("./measured.txt", import.meta.url);
export const say = (s: string) => appendFileSync(OUT, s + "\n");
export const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
export const ms = (xs: number[]) => `median ${median(xs).toFixed(1)} ms [${xs.map(x => x.toFixed(1)).join(", ")}]`;

export async function timed(f: () => Promise<unknown>) {
  const s = performance.now();
  let error = "";
  try { await f(); } catch (e) { error = String((e as Error).message ?? e).slice(0, 160); }
  return { t: performance.now() - s, error };
}

export async function thrice(f: (i: number) => Promise<unknown>, label: string) {
  const t: number[] = [];
  const errors = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const r = await timed(() => f(i));
    t.push(r.t);
    if (r.error) errors.add(r.error);
  }
  say(`${label}: ${ms(t)}${errors.size ? " ERR " + [...errors].join(" | ") : ""}`);
  return median(t);
}

export async function plan(c: Client, sql: string, values: unknown[] = []) {
  const r = await c.query("explain (analyze, buffers) " + sql, values);
  return r.rows.map(x => "    " + x["QUERY PLAN"]).join("\n");
}

const FUNCTIONS = new URL("../../../../../../db/functions/", import.meta.url);
export const door = (name: string) => readFileSync(new URL(name, FUNCTIONS), "utf8");
/** The text of the real door between two markers. */
export function between(text: string, from: string, to: string) {
  const a = text.indexOf(from);
  const b = text.indexOf(to, a + from.length);
  if (a < 0 || b < 0) throw new Error(`markers not found: ${from} / ${to}`);
  return text.slice(a + from.length, b);
}

/** The insertable columns of a table: neither generated nor identity. */
export async function columns(c: Client, table: string): Promise<string[]> {
  const r = await c.query(`select attname from pg_attribute where attrelid=$1::regclass and attnum>0
    and not attisdropped and attgenerated='' and attidentity='' order by attnum`, [table]);
  return r.rows.map(x => x.attname as string);
}

/** insert into t (cols) select <alias.col or override> from <source> */
export async function clone(c: Client, table: string, alias: string, overrides: Record<string, string>, from: string,
  values: unknown[] = []) {
  const cols = await columns(c, table);
  const sql = `insert into ${table} (${cols.map(x => `"${x}"`).join(",")}) select ${
    cols.map(x => overrides[x] ?? `${alias}."${x}"`).join(",")} ${from}`;
  return (await c.query(sql, values)).rowCount;
}
