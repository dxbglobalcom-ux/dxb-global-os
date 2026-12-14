import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import { aPrivateBroadcast } from "../../broadcast/fixtures/the-door.ts";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { ACCEPTED, answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asExpected, asTheOwner, byKeys, rowsOf } from "../../shape/fixtures/the-owners-acts.ts";
import { company, inserted as aRowOfTheShape, type Row } from "../../shape/fixtures/the-shape.ts";
import { rowsOn, theCompanysTopic, theDaysPartition, writtenOn } from "../fixtures/the-looks.ts";
import { THE_TESTS_ACTOR, THE_WORD, keysOf } from "../fixtures/the-rows.ts";
import { asWritten, theEvent, told, type Told } from "../fixtures/the-writer.ts";

// Piece 19's SPEC §5 T4.6 — a send that fails (§2 decisions 13 and 16; SPEC §3). Each on its own, in a transaction of
// the owner's where the door has already done its work — a brand written — the writer is called for that brand: the
// send's two policies dropped (42501), the day's partition detached (23514), the platform's table locked by another
// session (55P03 — the writer seen waiting for that lock, and back; the session's own lock_timeout as it was; the bound
// itself, 250ms, is read exactly in cases/a-stand-in-sender.ts). In each the event is written
// all the same with look_failed saying the server's code, and the door's earlier work stands. What is not caught: a
// statement's time run out during the send (57014) — the door's work is undone with it. The event's own row is not
// bounded: the actor's row held by another session is waited out — let go only once the writer is seen waiting, and
// waiting still after twice the send's bound. A wait is seen, not timed: another session reads the writer's own process
// in pg_stat_activity. A session with row security switched
// off, and sessions at the two far time zones: the send lands, in the day the platform keeps. Said as a limit, with its
// case (SPEC §7): a caller whose own wait for a lock is shorter waits the quarter second for the send. Every
// transaction is rolled back; one the server dooms is seen doomed.

/** The door's earlier work in its transaction — a brand under the case's key 1 — and what the door then tells the writer of it. */
export async function theDoorsEarlierWork(owner: Client, K: (n: number) => string): Promise<{ brand: Row; said: Told; topic: string }> {
  const brand = company(K(1), "brand");
  const acts: Act[] = [["the door's earlier work: a brand", aRowOfTheShape("companies", brand), ACCEPTED]];
  expect(await answered(owner, acts)).toEqual(asExpected(acts));
  return { brand, said: { type: THE_WORD, actor: THE_TESTS_ACTOR, company: K(1), client: null, payload: "{}", alert: false }, topic: theCompanysTopic(K(1)) };
}

/** The event under that number written as told, its look_failed `code`; and the door's earlier work standing. */
async function expectTheDoorsWorkStanding(owner: Client, made: number, said: Told, code: string | null, brand: Row): Promise<void> {
  expect(await theEvent(owner, made)).toEqual([asWritten(made, said, code)]);
  expect(await byKeys(owner, "os.companies", [String(brand.id)])).toEqual([brand]);
}

/** `work` while another session of the installer's — a member of the platform table's owner — holds realtime.messages in ACCESS EXCLUSIVE mode; let go however the work ends. */
export const whileTheTableIsLocked = <T>(work: () => Promise<T>): Promise<T> =>
  onTheInstance(async (holder) => {
    await holder.query("begin");
    try {
      await holder.query("set local lock_timeout = '5s'");
      await holder.query("lock table realtime.messages in access exclusive mode");
      return await work();
    } finally {
      await holder.query("rollback");
    }
  });

/** `work` begun — its failure left to whoever awaits it — and whether it has ended. */
function begun<T>(work: () => Promise<T>): { working: Promise<T>; over: () => boolean } {
  let ended = false;
  const working = work().finally(() => {
    ended = true;
  });
  working.catch(() => undefined);
  return { working, over: () => ended };
}

/** Whether a process waits for a lock, as pg_stat_activity says it. */
const WAITS_FOR_A_LOCK = "select a.wait_event_type = 'Lock' from pg_catalog.pg_stat_activity a where a.pid = $1";

/** Whether the server process `backend` is read waiting for a lock before its work is over: asked again and again on the watcher's session — in no transaction, each statement a reading of its own — until it is seen or the work has ended. */
async function seenWaiting(watcher: Client, backend: unknown, over: () => boolean): Promise<boolean> {
  while (!over()) {
    if ((await valueOf(watcher, WAITS_FOR_A_LOCK, [backend])) === true) return true;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  return false;
}

/** `work` on the server process `backend`, begun under the eye of a session of its own: what it answered, and whether that process was read waiting for a lock before the work was over. */
const watched = <T extends object>(backend: unknown, work: () => Promise<T>): Promise<T & { waited: boolean }> =>
  onTheInstance(async (watcher) => {
    const { working, over } = begun(work);
    const waited = await seenWaiting(watcher, backend, over);
    return { ...(await working), waited };
  });

/**
 * `work` — the writer's, on the server process `backend` — while another session of the owner's holds the principal's row FOR
 * UPDATE: let go only once a third session has read that process waiting for a lock and, half a second later — twice
 * the send's bound — waiting still. What the work answered, beside the two readings.
 */
const whileItsRowIsHeld = <T>(principal: string, backend: unknown, work: () => Promise<T>): Promise<{ answered: T; waiting: boolean[] }> =>
  onTheInstance((watcher) =>
    onTheInstance(async (holder) => {
      await holder.query("begin");
      let open = true;
      try {
        await holder.query("set local role os_owner");
        await holder.query("select 1 from os.principals p where p.id = $1 for update", [principal]);
        const { working, over } = begun(work);
        const atFirst = await seenWaiting(watcher, backend, over);
        await holder.query("select pg_catalog.pg_sleep(0.5)");
        const still = await seenWaiting(watcher, backend, over);
        open = false;
        await holder.query("rollback");
        return { answered: await working, waiting: [atFirst, still] };
      } finally {
        if (open) await holder.query("rollback");
      }
    }),
  );

/** A session's server process, as the server numbers it: what another session looks for in pg_stat_activity. */
const backendOf = (session: Client): Promise<unknown> => valueOf(session, "select pg_catalog.pg_backend_pid()");

/** What `work` answered, and how many milliseconds it took. */
async function timed<T>(work: () => Promise<T>): Promise<{ answered: T; ms: number }> {
  const began = performance.now();
  const answered = await work();
  return { answered, ms: performance.now() - began };
}

/** What a statement was answered: ACCEPTED, or the server's `<SQLSTATE> <message>`. Any other failure is thrown. */
async function answerOf(statement: () => Promise<unknown>): Promise<string> {
  try {
    await statement();
    return ACCEPTED;
  } catch (refusal) {
    if (refusal instanceof DatabaseError) return `${refusal.code ?? "no SQLSTATE"} ${refusal.message}`;
    throw refusal;
  }
}

export function aSendThatFails(aCase: Step): void {
  aCase("T4.6 a send that fails — the send's two policies dropped, in a transaction rolled back: after the door's earlier work the writer answers its event's number, the event written with look_failed 42501, no look on the brand's topic, and the brand standing", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      await owner.query("reset role");
      await owner.query("drop policy os_broadcast_send on realtime.messages");
      await owner.query("drop policy os_broadcast_send_only on realtime.messages");
      await owner.query("set local role os_owner");
      const { brand, said, topic } = await theDoorsEarlierWork(owner, keysOf(6, 1));
      const { answered: made, written } = await writtenOn(owner, [topic], () => told(owner, said));
      expect(written).toEqual([]);
      await expectTheDoorsWorkStanding(owner, made, said, "42501", brand);
    }),
  );

  aCase("T4.6 a send that fails — the day's partition, asked inside the transaction it is detached in, detached by the installer, in a transaction rolled back (the instrument: a row of today the installer writes is refused, 23514 no partition found): after the door's earlier work the writer answers, the event written with look_failed 23514, no look on the brand's topic, and the brand standing", LOOK_MS, async () => {
    await asTheOwner(async (owner) => {
      const partition = await theDaysPartition(owner);
      expect(partition).toMatch(/^realtime\.messages_\w+$/);
      await owner.query("reset role");
      await owner.query(`alter table realtime.messages detach partition ${partition}`);
      const control: Act[] = [["a row of today, written by the installer", "insert into realtime.messages (topic, extension, private, event, payload) values ('os:t4-6-2', 'broadcast', true, 'look', '{}')", '23514 no partition of relation "messages" found for row']];
      expect(await answered(owner, control)).toEqual(asExpected(control));
      await owner.query("set local role os_owner");
      const { brand, said, topic } = await theDoorsEarlierWork(owner, keysOf(6, 2));
      const { answered: made, written } = await writtenOn(owner, [topic], () => told(owner, said));
      expect(written).toEqual([]);
      await expectTheDoorsWorkStanding(owner, made, said, "23514", brand);
    });
  });

  aCase("T4.6 a send that fails — realtime.messages locked by another session: with the session's own lock_timeout set to three seconds, the writer's own process is read by a third session waiting for a lock, and the writer is back — within a quarter second at least and two seconds at most, a band that says only that the wait ended: the bound itself, 250ms, is read exactly in the stand-in sender's case — the event written with look_failed 55P03, and the session's lock_timeout reads 3s after it; said as a limit (SPEC §7), a caller whose own bound is 100ms is seen waiting and waits the quarter second all the same, 55P03, its bound reading 100ms after; on the plain road, the table let go, the session's 3s reads 3s after the call and the event's look is written; the brand stands, and the one look on its topic is the plain road's", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const { brand, said, topic } = await theDoorsEarlierWork(owner, keysOf(6, 3));
      const itsBound = (): Promise<unknown> => valueOf(owner, "show lock_timeout");
      const itsBackend = await backendOf(owner);
      await owner.query("set local lock_timeout = '3s'");
      const locked = await whileTheTableIsLocked(() => watched(itsBackend, () => timed(() => told(owner, said))));
      expect(await itsBound(), "after the send given up").toBe("3s");
      await owner.query("set local lock_timeout = '100ms'");
      const shorter = await whileTheTableIsLocked(() => watched(itsBackend, () => timed(() => told(owner, said))));
      expect(await itsBound(), "a shorter bound, after the send given up").toBe("100ms");
      await owner.query("set local lock_timeout = '3s'");
      const plain = await timed(() => told(owner, said));
      expect(await itsBound(), "on the plain road").toBe("3s");
      expect({ locked: locked.waited, shorter: shorter.waited }, "each seen waiting for a lock").toEqual({ locked: true, shorter: true });
      // Liveness only — the wait ended, and not at once: what the bound is, the stand-in sender's case reads.
      expect({ locked: locked.ms >= 250 && locked.ms <= 2_000, shorter: shorter.ms >= 250 && shorter.ms <= 2_000 }, `${locked.ms} ms, ${shorter.ms} ms`).toEqual({ locked: true, shorter: true });
      await expectTheDoorsWorkStanding(owner, locked.answered, said, "55P03", brand);
      expect(await theEvent(owner, shorter.answered)).toEqual([asWritten(shorter.answered, said, "55P03")]);
      expect(await theEvent(owner, plain.answered)).toEqual([asWritten(plain.answered, said, null)]);
      const looks = await rowsOn(owner, [topic]);
      expect(looks, "the plain road's look alone").toEqual([aPrivateBroadcast(topic, "look", { id: looks[0]?.id })]);
    }),
  );

  aCase("T4.6 what is not caught — a statement's time of 100ms with realtime.messages locked by another session: the writer's call is cancelled, 57014; the transaction is doomed — its next statement 25P02, its commit answered ROLLBACK — and the door's work is undone with it: neither the brand nor an event of it nor a look on its topic stands", LOOK_MS, async () => {
    const K = keysOf(6, 4);
    const answers = await onTheInstance(async (session) => {
      await session.query("begin");
      let open = true;
      try {
        await session.query("set local role os_owner");
        await session.query("set local timezone = 'UTC'");
        const { said } = await theDoorsEarlierWork(session, K);
        await session.query("set local statement_timeout = '100ms'");
        const call = await whileTheTableIsLocked(() => answerOf(() => told(session, said)));
        const next = await answerOf(() => session.query("select 1"));
        open = false;
        // Committed only once seen doomed: a transaction the server did not doom is rolled back, not kept.
        const ended = next.startsWith("25P02 ") ? (await session.query("commit")).command : `${(await session.query("rollback")).command}, not doomed`;
        return { call, next, ended };
      } finally {
        if (open) await session.query("rollback");
      }
    });
    expect(answers).toEqual({ call: "57014 canceling statement due to statement timeout", next: "25P02 current transaction is aborted, commands ignored until end of transaction block", ended: "ROLLBACK" });
    expect(
      await asTheOwner(async (owner) => ({
        brand: await byKeys(owner, "os.companies", [K(1)]),
        events: await rowsOf(owner, "os.events", "t.company_id = $1", [K(1)]),
        looks: await rowsOn(owner, [theCompanysTopic(K(1))]),
      })),
    ).toEqual({ brand: [], events: [], looks: [] });
  });

  aCase("T4.6 the event's own row is not bounded — the actor's row held FOR UPDATE by another session, the caller's lock_timeout twenty seconds, a ceiling that says only that the wait must end: the holder lets go only after a third session has read the writer's own process waiting for a lock, and waiting still half a second later — twice the send's bound; the writer waits it out, and the event is written, look_failed empty, the brand standing", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const { brand, said } = await theDoorsEarlierWork(owner, keysOf(6, 5));
      await owner.query("set local lock_timeout = '20s'");
      const waited = await whileItsRowIsHeld(THE_TESTS_ACTOR, await backendOf(owner), () => told(owner, said));
      expect(waited.waiting, "seen waiting for a lock, and half a second later still").toEqual([true, true]);
      await expectTheDoorsWorkStanding(owner, waited.answered, said, null, brand);
    }),
  );

  aCase("T4.6 a session with row security switched off: the writer's look lands — look_failed empty, one private look on the brand's topic — and the session's own setting still reads off after it; the instrument: os.broadcast said in that same session is refused it, 42501, the query would be affected by row security", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const { brand, said, topic } = await theDoorsEarlierWork(owner, keysOf(6, 6));
      await owner.query("set local row_security = off");
      const { answered: made, written } = await writtenOn(owner, [topic], () => told(owner, said));
      expect(written).toEqual([aPrivateBroadcast(topic, "look", { id: written[0]?.id })]);
      await expectTheDoorsWorkStanding(owner, made, said, null, brand);
      expect(await valueOf(owner, "show row_security")).toBe("off");
      const itself: Act[] = [["os.broadcast said in the session", ["select os.broadcast($1, 'look', '{}'::pg_catalog.jsonb)", [topic]], '42501 query would be affected by row-level security policy for table "messages"']];
      expect(await answered(owner, itself)).toEqual(asExpected(itself));
    }),
  );

  aCase("T4.6 sessions at the two far time zones, Pacific/Kiritimati (UTC+14) and Etc/GMT+12 (UTC-12): in each the writer's look lands, look_failed empty, in the day the platform keeps — the day's partition, where a row the installer writes in UTC goes, asked inside the same transaction — at the true time: its inserted_at is the transaction's start as UTC reads it, where the session's own reading of that start is not; the session's zone still reads as set after the call", LOOK_MS, async () => {
    for (const [nth, zone] of [[7, "Pacific/Kiritimati"], [8, "Etc/GMT+12"]] as const) {
      await asTheOwner(async (owner) => {
        await owner.query(`set local timezone = '${zone}'`);
        // Asked under the far zone: the session comes back the owner's, in that zone — the brand's insert and the zone read below would say otherwise.
        const partition = await theDaysPartition(owner);
        const { brand, said, topic } = await theDoorsEarlierWork(owner, keysOf(6, nth));
        const { answered: made, written } = await writtenOn(owner, [topic], () => told(owner, said));
        expect(written, zone).toEqual([aPrivateBroadcast(topic, "look", { id: written[0]?.id })]);
        await expectTheDoorsWorkStanding(owner, made, said, null, brand);
        expect(await valueOf(owner, "show timezone")).toBe(zone);
        await owner.query("reset role");
        const landed = await valueOf(
          owner,
          `select m.tableoid::pg_catalog.regclass::pg_catalog.text || ' at UTC ' || (m.inserted_at = (pg_catalog.now() at time zone 'UTC'))::pg_catalog.text
                  || ', at the session''s zone ' || (pg_catalog.now()::pg_catalog.timestamp = (pg_catalog.now() at time zone 'UTC'))::pg_catalog.text
             from realtime.messages m where m.id = $1`,
          [written[0]?.id],
        );
        await owner.query("set local role os_owner");
        expect(landed, zone).toBe(`${partition} at UTC true, at the session's zone false`);
      });
    }
  });
}
