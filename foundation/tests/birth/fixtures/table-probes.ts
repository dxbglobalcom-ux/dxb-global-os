import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import type { Call } from "../../law/fixtures/work.ts";
import { insert, one } from "../../runs/fixtures/stage.ts";
import { snapshot, type Scene, type Row } from "./scene.ts";

// Include owner data besides the effects of the doors. Even a failed
// statement inside a savepoint must leave the other session's view untouched.
async function state(w: Scene) {
  const tabs = ["deals", "message_sources", "job_type_parts", "job_type_part_needs",
    "channels", "contacts", "contact_authorities", "channel_uses"];
  const sums = tabs.map(t =>
    "(select md5(string_agg(to_jsonb(r)::text,',' order by to_jsonb(r)::text)) from os." + t + " r) as " + t);
  return [await snapshot(w), await one(w.reader, "select " + sums.join(","))];
}

export async function refuses(w: Scene, [sql, params]: Call, code: string, constraint?: string, c: Client = w.owner) {
  const before = await state(w);
  let error;
  try {
    await c.query(sql, params);
  } catch (e) {
    error = e;
  }
  expect(await state(w), sql).toEqual(before);
  if (!(error instanceof DatabaseError)) throw error ?? new Error("accepted: " + sql);
  expect(error.code, sql + " " + error.message).toBe(code);
  if (constraint) expect(error.constraint, sql + " " + error.message).toBe(constraint);
  return error;
}

export function tries(w: Scene, table: string, row: Row) {
  return async (constraint: string, changes: Row = {}, code?: string) => {
    const name = constraint.startsWith("_") ? table + constraint : constraint;
    const state = code ?? (name.endsWith("_check") ? "23514" : name.endsWith("_fkey") ? "23503" : "23505");
    await refuses(w, insert(table, { ...row, ...changes }), state, name);
  };
}

// A constraint with no prescribed spelling still has to be the one that spoke.
// The catalogue case also checks its ordered columns and target.
export async function primary(w: Scene, table: string) {
  return (await one(w.reader,
    "select conname from pg_constraint where conrelid=$1::regclass and contype='p'", ["os." + table])).conname as string;
}
