import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import { call, job, move, one, ready, snapshot as work, take, type Stage } from "../../runs/fixtures/stage.ts";
import { checkExplanation } from "../../runs/fixtures/explanation.ts";
import type { instance } from "../../runs/fixtures/instance.ts";

export type Step = Parameters<Parameters<typeof instance>[0]>[0];
export type Entry = {
  kind: string; request?: string; part?: string | null; headline?: string; body?: string | null;
  replaces?: number | null; closes?: boolean; inputs?: number[] | null;
  places?: (string | null)[] | null; reasons?: string[] | null;
};

export async function start(w: Stage) {
  const parent = await job(w, { owner_id: w.worker });
  await move(w, "job", parent, "routed");
  const row = await ready(w, parent, { agent_id: w.agent });
  return { ...row, run: await take(w, row.part) };
}

export function args(w: Stage, run: string, e: Entry): unknown[] {
  return [run, e.request ?? w.id(), e.kind, e.part ?? null, e.headline ?? e.kind, e.body ?? null,
    e.replaces ?? null, e.closes ?? false, e.inputs ?? null, e.places ?? null, e.reasons ?? null];
}

async function number(c: Client, name: string, values: unknown[]) {
  const fields = Object.values(await one(c, ...call(name, ...values)));
  expect(fields).toEqual([expect.any(Number)]);
  return fields[0] as number;
}

export const write = (w: Stage, run: string, e: Entry, c = w.engine) =>
  number(c, "desk_write", args(w, run, e));

// Stand in only for the job's birth (24). Never grant the inner writer itself.
export async function birth<T>(w: Stage, body: (name: string) => Promise<T>) {
  const name = "give_for_desk_test";
  const signature = "os." + name + "(uuid,uuid,uuid,uuid,uuid,text,uuid,text,text,integer,boolean,integer[],text[],text[])";
  await w.owner.query(`create function ${signature} returns integer
    language sql security definer set search_path = pg_catalog, pg_temp
    as $$ select os.fn_desk_write($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) $$`);
  try {
    await w.owner.query("grant execute on function " + signature + " to os_engine");
    return await body(name);
  } finally {
    await w.owner.query("drop function " + signature);
  }
}

export function brief(w: Stage, parent: string, headline: string, body: string, replaces?: number) {
  return birthEntry(w, parent, "brief", headline, body, replaces);
}

export function birthEntry(w: Stage, parent: string, kind: "brief" | "terms" | "card" | "answer",
  headline: string, body: string, replaces?: number) {
  return birth(w, (name) => number(w.engine, name, [
    parent, null, null, w.giver, w.id(), kind, null, headline, body, replaces ?? null, false, null, null, null,
  ]));
}

// Include every desk, even one the caller could not name. The existing observation
// covers the law, runs, events, alerts, all broadcasts and the wake listener.
const digest = "select " + ["desk_entries", "desk_inputs", "desk_reads"].map((table) =>
  `(select md5(string_agg(h,'' order by h)) from (select md5(to_jsonb(t)::text) h from os.${table} t) r) as ${table}`
).join(", ");

export async function snapshot(w: Stage) {
  const state = await work(w);
  const desks = await one(w.reader, digest);
  return { ...state, ...desks, wakes: w.wakes.slice() };
}

type Failure = { code: string; constraint?: string; column?: string; table?: string; prefix?: string };
export async function refused(w: Stage, c: Client, [sql, values]: readonly [string, unknown[]], expected: Failure) {
  const before = await snapshot(w);
  let error: unknown;
  try {
    await c.query(sql, values);
  } catch (caught) {
    error = caught;
  }
  expect(await snapshot(w), sql).toEqual(before);
  if (!(error instanceof DatabaseError)) throw error ?? new Error("accepted: " + sql);
  const { prefix, ...fields } = expected;
  expect(error, error.message).toMatchObject(fields);
  if (["OS001", "22023", "42501"].includes(expected.code)) {
    checkExplanation(error.message, prefix ?? "", values);
    for (const field of [error.message, error.detail, error.hint]) {
      if (field) expect(field).not.toMatch(/canary|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}/i);
    }
  } else if (prefix) expect(error.message.startsWith(prefix), error.message).toBe(true);
  return error;
}

export function expectReference(message: string, reference: "the part" | "the entry replaced" | `input ${number}`) {
  expect(message).toMatch(new RegExp(`\\b${reference}\\b`));
}

export async function deny(w: Stage, name: string, values: unknown[], rule: string, c = w.engine) {
  const shape = rule === "22023" || rule === "42501";
  const prefix = "os." + name + ":" + (shape ? "" : " " + rule + ":");
  const error = await refused(w, c, call(name, ...values), { code: shape ? rule : "OS001", prefix });
  if (name === "desk_write") {
    const words = error.message.slice(prefix.length);
    if (rule === "desk.no_such_part") expectReference(words, "the part");
    if (rule === "desk.no_such_entry" || rule === "desk.not_in_force") {
      // The case identifies the fault when several references compete.
      const inputs = values[8];
      if (inputs == null) expectReference(words, "the entry replaced");
      else if (values[6] == null && Array.isArray(inputs) && inputs.length === 1) expectReference(words, "input 1");
    }
  }
  return error;
}

// Error.message is non-enumerable. Ignore only the JavaScript stack built locally.
export function serverFields(error: DatabaseError) {
  return Object.fromEntries(Object.getOwnPropertyNames(error)
    .filter((name) => name !== "stack").map((name) => [name, Reflect.get(error, name)]));
}
