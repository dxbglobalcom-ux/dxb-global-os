import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { withWork, job, part, insert } from "../../law/fixtures/work.ts";
import { grant, maker, model, principal, tool, THE_LOGINS_ROWS } from "../../workers/fixtures/the-workers.ts";

export { job, part, insert };
export { written, needs } from "../../law/fixtures/work.ts";

type Work = Parameters<Parameters<typeof withWork>[0]>[0];
export type Stage = Work & {
  engine: Client; service: string; life: string; worker: string; model: string; tool: string;
  wakes: { pid: number; payload: string }[];
};
type Call = readonly [string, unknown[]];

export const engine = <T>(body: (c: Client) => Promise<T>) => asItself("os_engine", async (c) => {
  await c.query("set statement_timeout = '12s'");
  return body(c);
});

export async function one(c: Client, sql: string, values: unknown[] = []) {
  const { rows } = await c.query(sql, values);
  expect(rows, sql).toHaveLength(1);
  return rows[0];
}

export const call = (name: string, ...args: unknown[]): Call =>
  [`select * from os.${name}(${args.map((_, i) => "$" + (i + 1)).join(",")})`, args];

export async function scalar(c: Client, name: string, ...args: unknown[]) {
  const [sql, values] = call(name, ...args);
  const fields = Object.values(await one(c, sql, values));
  expect(fields, name).toHaveLength(1);
  return fields[0] as string;
}

export const claim = (w: Stage, session = w.engine, lane = "seat") =>
  one(session, ...call("run_claim", lane, w.life));
export const sweep = (w: Stage, session = w.engine) => one(session, ...call("engine_sweep", w.life));

export async function move(w: Stage, family: "job" | "part", id: string, to: string,
  run: string | null = null, session = w.owner) {
  const event = family === "job" ? await scalar(session, "job_transition", id, to, w.actor, to === "waiting" ? "choice" : null, run)
    : await scalar(session, "part_transition", id, to, w.actor, run);
  expect(event).toMatch(/^[1-9]\d*$/);
  return event;
}

export async function ready(w: Stage, parent?: string, overrides: Record<string, unknown> = {}) {
  const id = parent ?? await job(w);
  if (!parent) await move(w, "job", id, "routed");
  const child = await part(w, id, overrides);
  await move(w, "part", child, "ready");
  return { job: id, part: child };
}

export async function take(w: Stage, id: string, lane = "seat", session = w.engine) {
  const result = await claim(w, session, lane);
  expect(result).toMatchObject({ answer: "taken", part: id, run: expect.any(String) });
  return result.run as string;
}

export async function tick(w: Stage, seconds = 30) {
  const changed = await w.owner.query(`update os.engines set looked_at=clock_timestamp()-$2*interval '1 second'
    where principal_id=$1`, [w.service, seconds]);
  expect(changed.rowCount).toBe(1);
}

// The whole observed database of work, including a write that got the scope wrong.
// Compare server text (full precision) without shipping all prior cases over TCP.
const observed = ["os.engines", "os.jobs", "os.parts", "os.part_dependencies", "os.runs",
  "os.run_attempts", "os.tool_calls", "os.events", "os.alerts", "realtime.messages"];
const reading = "select " + observed.map((name) =>
  `(select md5(string_agg(h,'' order by h)) from (select md5(to_jsonb(t)::text) h from ${name} t) r) as ${name.split(".")[1]}`
).join(", ");

export async function snapshot(w: Stage) {
  const data = await one(w.reader, reading);
  return { ...data, wakes: w.wakes.slice() };
}

type Failure = { code: string; constraint?: string; column?: string; table?: string; prefix?: string };
export async function refused(w: Stage, c: Client, [sql, values]: Call, expected: Failure) {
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
  if (prefix) expect(error.message.startsWith(prefix), error.message).toBe(true);
  return error;
}

export async function deny(w: Stage, name: string, args: unknown[], rule: string, c = w.engine) {
  const shape = rule === "22023";
  const prefix = "os." + name + ":" + (shape ? "" : " " + rule + ":");
  const error = await refused(w, c, call(name, ...args), { code: shape ? rule : "OS001", prefix });
  const explanation = error.message.slice(prefix.length);
  expect(explanation.trim()).not.toBe("");
  expect(explanation).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  for (const word of explanation.toLowerCase().match(/\w+/g) ?? []) {
    if (!args.includes(word)) expect(["received", "routed", "working", "waiting", "delivered", "closed",
      "cancelled", "failed", "ready", "done", "blocked", "need", "ruling", "choice", "approval", "release"], error.message)
      .not.toContain(word);
  }
}

// Committed fixtures must leave the global claim and sweep queues empty.
// End remaining jobs through the law, then drain just this service's open runs.
async function retire(w: Stage) {
  await w.owner.query("rollback");
  await w.engine.query("rollback");
  const jobs = await w.reader.query(`select id from os.jobs where id=any($1::uuid[])
    and status in ('received','routed','working','waiting')`, [w.jobs]);
  for (const { id } of jobs.rows) await move(w, "job", id, "cancelled");
  const open = await w.reader.query(`select id from os.runs where opened_by=$1 and ended_at is null`, [w.service]);
  if (!open.rows.length) return;
  w.life = (await one(w.reader, "select life from os.engines where principal_id=$1", [w.service])).life;
  for (const _ of open.rows) expect((await sweep(w)).answer, "cleanup sweep").toBe("ended");
}

export function stage(body: (w: Stage) => Promise<void>, start = true) {
  return withWork((base) => engine(async (client) => {
    const w: Stage = {
      ...base, engine: client, service: THE_LOGINS_ROWS.os_engine, life: "1",
      worker: base.id(), model: base.id(), tool: base.id(), wakes: [],
    };
    w.reader.on("notification", (m) => {
      if (m.channel === "os_wake") w.wakes.push({ pid: m.processId, payload: m.payload ?? "" });
    });
    await w.reader.query("listen os_wake");
    await w.reader.query("set statement_timeout = '12s'");
    await w.owner.query("set statement_timeout = '12s'");
    const vendor = w.id();
    for (const [table, row] of [
      ["principals", principal(w.worker, "agent", w.agent)],
      ["model_makers", maker(vendor, w.slug)],
      ["models", model(w.model, vendor, "main", "active", 10)],
      ["tools", tool(w.tool, w.slug.replaceAll("-", "_"), "door")],
      ["seat_role_tools", grant(w.seat, "walled", w.tool, "door")],
    ] as const) await w.owner.query(...insert(table, row));
    if (start) w.life = await scalar(client, "engine_start");
    try {
      await body(w);
    } finally {
      await retire(w);
    }
  }));
}
