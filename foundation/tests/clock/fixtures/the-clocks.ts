// The clocks of piece 10's SPEC §5 T1 and the hands around them: the engine's login running the library through
// `openClock`, the installer placing a routine as os_owner with the library's own statements, a worker that keeps what
// it received, and a clock's jobs as its schema's owner reads them. An address is never said in a message: it holds a
// password.
import { randomBytes } from "node:crypto";
import type { Client } from "pg";
import { PgBoss } from "pg-boss";
import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { openClock } from "@dxb-foundation/clock";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { whoIs } from "../../separation/fixtures/attempts-forms.ts";

/** The two schemas a clock stands in on the bench: the foundation's, and the old system's as every fresh bench holds it (SPEC §2.8). */
export type ClockSchema = "os_clock" | "pgboss";

/** The cron of every schedule row a case places: due in every minute. */
export const EVERY_MINUTE = "* * * * *";

/** A mark no other case and no other run carries. */
export const aMark = (of: string): string => `${of}-${randomBytes(6).toString("hex")}`;

/** `work` on a session of the installer's that has taken the owner's role. */
export const asTheOwner = <T>(work: (owner: Client) => Promise<T>): Promise<T> =>
  onTheInstance(async (client) => {
    await client.query("set role os_owner");
    return work(client);
  });

/** `work` on a plain session of os_engine's own over TCP, seen to be the login's before anything is asked of it. */
export const asTheEngine = <T>(work: (engine: Client) => Promise<T>): Promise<T> =>
  asLogin(loginConnectionString("os_engine"), async (client) => {
    expect(await whoIs(client)).toBe("os_engine os_engine");
    return work(client);
  });

/** A clock, and the message of every `error` event it raised. */
export type Heard = { clock: PgBoss; errors: string[] };

/** The clock listened to from its first moment: node throws an `error` event that nobody hears. */
export function heard(clock: PgBoss): Heard {
  const errors: string[] = [];
  clock.on("error", (error) => errors.push(error.message));
  return { clock, errors };
}

/** The foundation's clock as the engine opens it: `openClock` on os_engine's own address, not started. */
export const theEnginesClock = (): Heard => heard(openClock(loginConnectionString("os_engine")));

/**
 * `work` while the clock runs: started before it, stopped however it ends. A start that is refused throws: nothing
 * then runs and there is nothing to stop — the session the library opened to ask stays its pool's.
 */
export async function whileItRuns<T>(clock: PgBoss, work: () => Promise<T>): Promise<T> {
  await clock.start();
  try {
    return await work();
  } finally {
    await clock.stop();
  }
}

/**
 * The library, not started, speaking through the owner's one session: each call sends the library's own statement
 * text for os_clock on that session and on no other.
 */
const theLibraryAs = (owner: Client): PgBoss =>
  new PgBoss({ db: { executeSql: (text, values) => owner.query(text, values) }, schema: "os_clock", migrate: false, schedule: false, supervise: false });

/**
 * The installer, acting as os_owner, places a routine in os_clock by the library's own statements (SPEC §5 T1.4): a
 * queue, and a schedule row due every minute that carries `mark`.
 */
export const theOwnerPlaces = (queue: string, mark: string): Promise<void> =>
  asTheOwner(async (owner) => {
    const library = theLibraryAs(owner);
    await library.createQueue(queue);
    await library.schedule(queue, EVERY_MINUTE, { mark });
  });

/** The installer, acting as os_owner, makes a queue in os_clock by the library's own statement — a standard one, and no schedule. */
export const theOwnerMakesAQueue = (queue: string): Promise<void> => asTheOwner(async (owner) => void (await theLibraryAs(owner).createQueue(queue)));

/**
 * How a call of the library ended: "allowed", or the server's `<SQLSTATE> <message>` — known by the SQLSTATE it
 * carries, since the error is thrown by the library's own driver. Any other failure is the case's own.
 */
export const answerOfTheLibrary = (call: Promise<unknown>): Promise<string> =>
  call.then(
    () => "allowed",
    (refusal: unknown) => {
      const { code, message } = refusal as { code?: unknown; message?: unknown };
      if (typeof code === "string") return `${code} ${String(message)}`;
      throw refusal;
    },
  );

/** A worker on `queue` that keeps the mark of every job it receives, in order — and throws on the one made to fail. */
export async function aWorkerOn(clock: PgBoss, queue: string, madeToFail?: string): Promise<string[]> {
  const received: string[] = [];
  await clock.work<{ mark: string }>(queue, { pollingIntervalSeconds: 1 }, async (jobs) => {
    for (const { data } of jobs) {
      received.push(data.mark);
      if (data.mark === madeToFail) throw new Error("made to fail by the case");
    }
  });
  return received;
}

/** A job as a clock's own table holds it: its queue, its state, and the mark it carries — in the library's relay queue, the mark of the routine it relays. */
export type Job = { queue: string; mark: string | null; state: string };

/**
 * `work` on a session of the hand a clock's schema is its own to: os_owner for os_clock — the installer itself is
 * refused its functions — and the installer for the old pgboss, which is the installer's (SPEC §2.8).
 */
const asTheSchemasOwner = <T>(schema: ClockSchema, work: (owner: Client) => Promise<T>): Promise<T> =>
  schema === "os_clock" ? asTheOwner(work) : onTheInstance(work);

/** The library's own queue in every clock's schema: its cron loop puts a due schedule there, and its relay sends it on (SPEC §2.4). */
export const THE_RELAY = "__pgboss__send-it";

/** Every job of the schema's clock. */
export const jobsIn = (schema: ClockSchema): Promise<Job[]> =>
  asTheSchemasOwner(schema, async (owner) => {
    const read = `select j.name as queue, coalesce(j.data->>'mark', j.data->'data'->>'mark') as mark, j.state::text as state from ${schema}.job j order by 1, 2, 3`;
    return (await owner.query<Job>(read)).rows;
  });

/** The states of the jobs of `queue` that carry `mark`, each said once. */
export const statesOf = (jobs: readonly Job[], queue: string, mark: string): string[] =>
  [...new Set(jobs.filter((job) => job.queue === queue && job.mark === mark).map((job) => job.state))].sort();

/** The mark each schedule row of `queue` carries. */
export const marksScheduledIn = (schema: ClockSchema, queue: string): Promise<string[]> =>
  asTheSchemasOwner(schema, async (owner) => {
    const { rows } = await owner.query<{ mark: string }>(`select s.data->>'mark' as mark from ${schema}.schedule s where s.name = $1 order by 1`, [queue]);
    return rows.map((row) => row.mark);
  });

/**
 * `reading` asked again every half second until `settled` says yes or `withinMs` have passed. Answers the last
 * reading either way: the expectations after it say what was missing.
 */
export async function eventually<T>(reading: () => Promise<T>, settled: (read: T) => boolean, withinMs: number): Promise<T> {
  const deadline = Date.now() + withinMs;
  for (;;) {
    const read = await reading();
    if (settled(read) || Date.now() >= deadline) return read;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

/**
 * What a case put into a clock's schema under `queue`, taken out with the library's own function: the queue, its
 * jobs, a table made for it and — with the queue's row — its schedule rows. A queue that does not stand is left
 * alone, so this can end a case that failed before it placed anything.
 */
export const takeOut = (schema: ClockSchema, queue: string): Promise<void> =>
  asTheSchemasOwner(schema, async (owner) => void (await owner.query(`select ${schema}.delete_queue(q.name) from ${schema}.queue q where q.name = $1`, [queue])));
