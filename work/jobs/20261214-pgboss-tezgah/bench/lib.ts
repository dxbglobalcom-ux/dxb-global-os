// Bench code for the pg-boss trial (2026-12-14). Not the foundation's code; throwaway.
// pg-boss and pg are imported from foundation/tests' own node_modules (read only, nothing installed).
import pg from "../../../../foundation/tests/node_modules/pg/lib/index.js";
import { PgBoss } from "../../../../foundation/tests/node_modules/pg-boss/dist/index.js";

export { PgBoss, pg };

export const DB_URL = process.env.TEZGAH_DB_URL ?? "postgresql://postgres:tezgah@127.0.0.1:55499/postgres";

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let failures = 0;
export function check(name: string, pass: boolean, observed: unknown): void {
  if (!pass) failures++;
  console.log(`${pass ? "PASS" : "FAIL"} ${name} :: ${JSON.stringify(observed)}`);
}
/** A finding about pg-boss as it is (not a pass/fail of the bench): printed as NATIVE. */
export function native(name: string, observed: unknown): void {
  console.log(`NATIVE ${name} :: ${JSON.stringify(observed)}`);
}
export function done(): void {
  console.log(failures === 0 ? "TRIAL_GREEN" : `TRIAL_RED failures=${failures}`);
  process.exitCode = failures === 0 ? 0 : 1;
}

export function pool(max = 10): pg.Pool {
  return new pg.Pool({ connectionString: DB_URL, max, application_name: "pgboss-tezgah" });
}

/** pg-boss's Db interface over one client — its SQL then runs inside the client's open transaction. */
export const txDb = (client: pg.PoolClient) => ({
  executeSql: (text: string, values?: unknown[]) => client.query(text, values as any[]),
});

export async function dropSchemas(p: pg.Pool, ...schemas: string[]): Promise<void> {
  for (const s of schemas) await p.query(`drop schema if exists ${s} cascade`);
}

/** A pg-boss on its own schema. supervise off by default: the trials drive supervise() themselves. */
export async function newBoss(schema: string, extra: Record<string, unknown> = {}): Promise<PgBoss> {
  const boss = new PgBoss({
    connectionString: DB_URL,
    schema,
    migrate: true,
    createSchema: true,
    supervise: false,
    schedule: false,
    monitorIntervalSeconds: 1,
    application_name: "pgboss-tezgah",
    ...extra,
  } as any);
  boss.on("error", (e: unknown) => console.error("boss error:", (e as Error)?.message ?? e));
  await boss.start();
  return boss;
}

/** The thin layer's own rows: part (the holding's state), attempt, the stop row, desk, event. */
export async function layerSchema(p: pg.Pool, s: string): Promise<void> {
  await p.query(`
    create schema ${s};
    create table ${s}.part (
      id uuid primary key, queue text not null, job_id uuid unique,
      state text not null default 'ready',
      current_attempt int not null default 0,
      counted_attempts int not null default 0,
      cap int not null default 3,
      waiting_on text, wake_at timestamptz, not_after timestamptz);
    create table ${s}.attempt (
      part_id uuid not null references ${s}.part(id), n int not null, worker text not null, engine text,
      counts boolean not null default true, ended text, started_at timestamptz not null default clock_timestamp(),
      stop_generation int, primary key (part_id, n));
    create table ${s}.stop_row (id int primary key check (id = 1), mode text not null, generation int not null);
    insert into ${s}.stop_row values (1, 'run', 0);
    create table ${s}.desk (id bigserial primary key, part_id uuid not null, attempt int not null, body text not null);
    create table ${s}.event (id bigserial primary key, part_id uuid, kind text not null, at timestamptz not null default clock_timestamp());
  `);
}

export const STOP_LOCK = process.env.STOP_LOCK === "row" ? "row" : "advisory";
const STOP_KEY = 4242;

/** His door setting the stop: the exclusive side of the claim's lock, then the row. Returns ms waited. */
export async function setStop(p: pg.Pool, s: string, mode: string): Promise<number> {
  const c = await p.connect();
  const t0 = Date.now();
  try {
    await c.query("begin");
    if (STOP_LOCK === "advisory") await c.query("select pg_advisory_xact_lock($1)", [STOP_KEY]);
    await c.query(`update ${s}.stop_row set mode = $1, generation = generation + 1`, [mode]);
    await c.query("commit");
    return Date.now() - t0;
  } finally { c.release(); }
}

export type Token = { partId: string; jobId: string; queue: string; attempt: number; retryCount: number; worker: string };

/**
 * The layer's claim: one transaction — read his stop row (FOR SHARE), pg-boss fetch inside the
 * transaction, then the part's new attempt and its event. Lock order: stop row, job row, part row.
 */
export async function claim(p: pg.Pool, boss: PgBoss, s: string, queue: string, worker: string, engine = "e1", fetchOpts: Record<string, unknown> = {}): Promise<Token | "stopped" | null> {
  const c = await p.connect();
  try {
    await c.query("begin");
    // STOP_LOCK=row: the stop row read FOR SHARE (starves the stop's UPDATE under steady claiming — T04b).
    // default: a shared advisory lock, which Postgres's lock manager queues fairly behind a waiting stop.
    if (STOP_LOCK === "advisory") await c.query("select pg_advisory_xact_lock_shared($1)", [STOP_KEY]);
    const stop = await c.query(`select mode, generation from ${s}.stop_row where id = 1${STOP_LOCK === "row" ? " for share" : ""}`);
    if (stop.rows[0].mode !== "run") {
      await c.query("commit");
      return "stopped";
    }
    const jobs: any[] = await boss.fetch(queue, { ...fetchOpts, includeMetadata: true, db: txDb(c) } as any);
    if (jobs.length === 0) {
      await c.query("commit");
      return null;
    }
    const job = jobs[0];
    const before = await c.query(`select id, counted_attempts, cap from ${s}.part where job_id = $1 for update`, [job.id]);
    if (before.rows[0].counted_attempts >= before.rows[0].cap) {
      // The cap is the layer's, not pg-boss's retryLimit: the part is blocked with an alert, the job cancelled.
      await boss.cancel(queue, job.id, { db: txDb(c) } as any);
      await c.query(`update ${s}.part set state = 'blocked' where id = $1`, [before.rows[0].id]);
      await c.query(`insert into ${s}.event (part_id, kind) values ($1, 'blocked-alert')`, [before.rows[0].id]);
      await c.query("commit");
      return null;
    }
    const up = await c.query(
      `update ${s}.part set current_attempt = current_attempt + 1, counted_attempts = counted_attempts + 1, state = 'working'
        where job_id = $1 returning id, current_attempt`, [job.id]);
    if (up.rowCount !== 1) throw new Error(`no part for job ${job.id}`);
    const { id: partId, current_attempt: n } = up.rows[0];
    await c.query(`insert into ${s}.attempt (part_id, n, worker, engine, stop_generation) values ($1,$2,$3,$4,$5)`, [partId, n, worker, engine, stop.rows[0].generation]);
    await c.query(`insert into ${s}.event (part_id, kind) values ($1, 'claimed')`, [partId]);
    await c.query("commit");
    return { partId, jobId: job.id, queue, attempt: n, retryCount: job.retryCount, worker };
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/**
 * The layer's door for every act of a worker (renew, desk write, tool, outward request, finish).
 * Fence = pg-boss's job row still active (touch, a row lock taken FIRST, same order as the claim)
 * AND the part's current attempt is the caller's. Refused otherwise; the act and its event commit
 * together with the fence check or not at all.
 */
export async function door(p: pg.Pool, boss: PgBoss, s: string, t: Token, act: "renew" | "desk" | "finish", body = ""): Promise<{ accepted: boolean; why?: string }> {
  const c = await p.connect();
  try {
    await c.query("begin");
    const db = txDb(c);
    if (act === "finish") {
      // complete() itself only matches state='active' by id: the part check below is the fence.
      const r: any = await boss.complete(t.queue, t.jobId, { by: t.worker, attempt: t.attempt }, { db } as any);
      if (r.affected !== 1) { await c.query("rollback"); return { accepted: false, why: "job not active" }; }
    } else {
      const r: any = await boss.touch(t.queue, t.jobId, { db } as any);
      if (r.affected !== 1) { await c.query("rollback"); return { accepted: false, why: "job not active" }; }
    }
    const part = await c.query(`select current_attempt from ${s}.part where id = $1 for update`, [t.partId]);
    if (part.rows[0].current_attempt !== t.attempt) { await c.query("rollback"); return { accepted: false, why: `attempt ${t.attempt} is not current (${part.rows[0].current_attempt})` }; }
    if (act === "desk") await c.query(`insert into ${s}.desk (part_id, attempt, body) values ($1,$2,$3)`, [t.partId, t.attempt, body]);
    if (act === "finish") {
      await c.query(`update ${s}.part set state = 'done' where id = $1`, [t.partId]);
      await c.query(`update ${s}.attempt set ended = 'finished' where part_id = $1 and n = $2`, [t.partId, t.attempt]);
    }
    await c.query(`insert into ${s}.event (part_id, kind) values ($1, $2)`, [t.partId, act]);
    await c.query("commit");
    return { accepted: true };
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/** A part and its pg-boss job, born together in one transaction (the birth door's shape). */
export async function birth(p: pg.Pool, boss: PgBoss, s: string, queue: string, partId: string, cap = 3, sendOpts: Record<string, unknown> = {}): Promise<string> {
  const c = await p.connect();
  try {
    await c.query("begin");
    const jobId = await boss.send(queue, { partId }, { ...sendOpts, db: txDb(c) } as any);
    await c.query(`insert into ${s}.part (id, queue, job_id, cap) values ($1,$2,$3,$4)`, [partId, queue, jobId, cap]);
    await c.query(`insert into ${s}.event (part_id, kind) values ($1, 'born')`, [partId]);
    await c.query("commit");
    return jobId as string;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

export async function jobRow(p: pg.Pool, schema: string, id: string): Promise<any> {
  const r = await p.query(`select state, retry_count, retry_limit, started_on, output from ${schema}.job where id = $1`, [id]);
  return r.rows[0] ?? null;
}
