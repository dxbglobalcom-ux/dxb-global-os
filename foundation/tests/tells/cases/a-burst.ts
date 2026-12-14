import { expect } from "vitest";
import { aPrivateBroadcast } from "../../broadcast/fixtures/the-door.ts";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { ACCEPTED, answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { byCodeUnit } from "../../fixed/fixtures/reading-the-catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asExpected, asTheOwner, rowsOf } from "../../shape/fixtures/the-owners-acts.ts";
import { company, inserted as aRowOfTheShape } from "../../shape/fixtures/the-shape.ts";
import { rowsOn, theCompanysTopic, theDaysPartition } from "../fixtures/the-looks.ts";
import { THE_TESTS_ACTOR, THE_WORD, keysOf } from "../fixtures/the-rows.ts";
import { told, type Told } from "../fixtures/the-writer.ts";

// Piece 19's SPEC §5 T4.7 — a burst (§2 decision 18; SPEC §3, §7 "one event, one send, one inner block"): three hundred
// events in one transaction, each through the writer — three hundred numbers, three hundred "look" rows on the brand's
// topic, every one written, every event's look_failed empty. And the lock the sending transaction holds on the
// platform's table, read from the catalogue — pg_locks, by the session's own process, from inside the transaction and
// from a session of its own — and said here: ROW EXCLUSIVE on realtime.messages and on the day's partition, granted, held
// until the transaction ends. The lock is read before anything of the table is read, so that it is the sends' alone.
// The owner's, in a transaction rolled back.

const A_BURST = 300;

/** The relation locks a process holds on realtime.messages and on its partitions, `<relation> <mode> granted=<t|f>`, every name with its schema. */
const ITS_LOCKS = `
select l.relation::pg_catalog.regclass::pg_catalog.text || ' ' || l.mode || ' granted=' || l.granted::pg_catalog.text
  from pg_catalog.pg_locks l
 where l.pid = $1 and l.locktype = 'relation'
   and (l.relation = 'realtime.messages'::pg_catalog.regclass
        or l.relation in (select i.inhrelid from pg_catalog.pg_inherits i where i.inhparent = 'realtime.messages'::pg_catalog.regclass))`;

export function aBurst(aCase: Step): void {
  aCase(`T4.7 a burst: ${A_BURST} events in one transaction, each through the writer, for one brand — ${A_BURST} numbers, each its own; ${A_BURST} looks on the brand's topic, each a private row whose payload is its id alone; every event's look_failed empty; and the lock the sending transaction holds, read from pg_locks by its own process before anything of the table is read — from inside it and from a session of its own: realtime.messages RowExclusiveLock and the day's partition RowExclusiveLock, each granted`, LOOK_MS, async () => {
    const K = keysOf(7, 1);
    await asTheOwner(async (owner) => {
      const setUp: Act[] = [["set-up: a brand", aRowOfTheShape("companies", company(K(1), "brand")), ACCEPTED]];
      expect(await answered(owner, setUp)).toEqual(asExpected(setUp));
      const said: Told = { type: THE_WORD, actor: THE_TESTS_ACTOR, company: K(1), client: null, payload: "{}", alert: false };
      const numbers: number[] = [];
      for (let nth = 0; nth < A_BURST; nth += 1) numbers.push(await told(owner, said));
      expect(new Set(numbers).size, "each number its own").toBe(A_BURST);
      await owner.query("set local search_path = pg_catalog, pg_temp");
      const itsProcess = await valueOf(owner, "select pg_catalog.pg_backend_pid()");
      await owner.query("reset role");
      const held = byCodeUnit(await columnOf(owner, ITS_LOCKS, [itsProcess]));
      const seenFromOutside = await onTheInstance(async (other) => {
        await other.query("set search_path = pg_catalog, pg_temp");
        return byCodeUnit(await columnOf(other, ITS_LOCKS, [itsProcess]));
      });
      await owner.query("set local role os_owner");
      // The day is this transaction's own, asked once its locks are read: no midnight lies between the sends and it.
      const partition = await theDaysPartition(owner);
      expect({ held, seenFromOutside }).toEqual({
        held: [`realtime.messages RowExclusiveLock granted=true`, `${partition} RowExclusiveLock granted=true`],
        seenFromOutside: [`realtime.messages RowExclusiveLock granted=true`, `${partition} RowExclusiveLock granted=true`],
      });
      const looks = await rowsOn(owner, [theCompanysTopic(K(1))]);
      expect(looks).toHaveLength(A_BURST);
      expect(looks).toEqual(looks.map((look) => aPrivateBroadcast(theCompanysTopic(K(1)), "look", { id: look.id })));
      const events = await rowsOf(owner, "os.events", "t.id = any($1::pg_catalog.int8[]) order by t.id", [numbers]);
      expect(events.map((event) => event.look_failed)).toEqual(numbers.map(() => null));
    });
  });
}
