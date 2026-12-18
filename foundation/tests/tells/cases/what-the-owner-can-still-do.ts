import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { ACCEPTED, answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asExpected, asTheOwner, byKeys, rowsOf, stands } from "../../shape/fixtures/the-owners-acts.ts";
import { grant, inserted as aRowOfWhoWorks, seatRole, slugsOf, tool } from "../../workers/fixtures/the-workers.ts";
import { THE_KEEPER } from "../fixtures/the-keeper.ts";
import { THE_WORD, aWord, keysOf, theActorWritten } from "../fixtures/the-rows.ts";
import { theEvent, told } from "../fixtures/the-writer.ts";

// Piece 19's SPEC §7, the limits of the log, each said as that with its case — what os.fn_keep does not hold, because
// it is not a statement over the log's rows (decision 4): the owner may switch the guard's trigger off and on inside one
// transaction, and change and remove what it holds meanwhile; a table the owner makes to inherit from the log reads as
// the log, and its rows are free; and TRUNCATE … CASCADE is held by no RESTRICT key — the owner's truncate of a tool
// takes along the grant naming it once the three paths to kept tool records are removed. No door
// says any of it; the snapshot sees a trigger, its letter and a table. Each is the owner's, in a transaction rolled back,
// under keys of its own — keysOf(11, n): T4 has no item eleven.

const ITS_LETTER = "select t.tgenabled::pg_catalog.text from pg_catalog.pg_trigger t where t.tgrelid = 'os.events'::pg_catalog.regclass and t.tgname = 'events_kept'";

export function whatTheOwnerCanStillDo(aCase: Step): void {
  aCase("T4 §7, said as its limit — switched off and on inside one transaction: events_kept switched off by the owner; an event's look_failed written over and another event removed, each taken; switched on again, always — an UPDATE refused 23001 again; the event read back as it was written over, the other gone, and the trigger enabled A again", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const K = keysOf(11, 1);
      const setUp: Act[] = [
        ["set-up: the word, in the case's transaction", aWord(THE_WORD), ACCEPTED],
        ["set-up: an actor", theActorWritten(K(1)), ACCEPTED],
      ];
      expect(await answered(owner, setUp)).toEqual(asExpected(setUp));
      const anEvent = { type: THE_WORD, actor: K(1), company: null, client: null, payload: "{}", alert: false };
      const [writtenOver, removed] = [await told(owner, anEvent), await told(owner, anEvent)];
      const acts: Act[] = [
        ["events_kept switched off", "alter table os.events disable trigger events_kept", ACCEPTED],
        ["an event's look_failed written over", ["update os.events set look_failed = 'ZZZZZ' where id = $1", [writtenOver]], ACCEPTED],
        ["another event removed", ["delete from os.events where id = $1", [removed]], ACCEPTED],
        ["events_kept switched on again, always", "alter table os.events enable always trigger events_kept", ACCEPTED],
        ["an UPDATE again", ["update os.events set look_failed = null where id = $1", [writtenOver]], THE_KEEPER.refused("os.events", "UPDATE")],
      ];
      expect(await answered(owner, acts)).toEqual(asExpected(acts));
      expect((await theEvent(owner, writtenOver)).map((event) => event.look_failed)).toEqual(["ZZZZZ"]);
      expect(await theEvent(owner, removed)).toEqual([]);
      expect(await valueOf(owner, ITS_LETTER)).toBe("A");
    }),
  );

  aCase("T4 §7, said as its limit — a table made to inherit from the log: the owner makes os.t4_heir inherit from os.events and writes a row into it, under a number of its own; the row reads as the log's — os.events holds it; a DELETE of it through os.events is refused 23001 by os.fn_keep, a trigger of the statement not handed down; through the heir it is free — written over and removed, each taken; the heir does not stand after", LOOK_MS, async () => {
    const K = keysOf(11, 2);
    const itsNumber = 9_000_000_001;
    await asTheOwner(async (owner) => {
      const acts: Act[] = [
        ["set-up: the word, in the case's transaction", aWord(THE_WORD), ACCEPTED],
        ["set-up: an actor", theActorWritten(K(1)), ACCEPTED],
        ["a table made to inherit from the log", "create table os.t4_heir () inherits (os.events)", ACCEPTED],
        ["a row written into it, under a number of its own", ["insert into os.t4_heir (id, type, actor_id, payload) overriding system value values ($1, $2, $3, '{}')", [itsNumber, THE_WORD, K(1)]], ACCEPTED, 1],
      ];
      expect(await answered(owner, acts)).toEqual(asExpected(acts));
      expect((await theEvent(owner, itsNumber)).map((event) => event.actor_id), "read through os.events").toEqual([K(1)]);
      const free: Act[] = [
        ["its DELETE through the log", ["delete from os.events where id = $1", [itsNumber]], THE_KEEPER.refused("os.events", "DELETE")],
        ["written over through the heir", ["update os.t4_heir set look_failed = 'ZZZZZ' where id = $1", [itsNumber]], ACCEPTED],
        ["removed through the heir", ["delete from os.t4_heir where id = $1", [itsNumber]], ACCEPTED],
      ];
      expect(await answered(owner, free)).toEqual(asExpected(free));
      expect(await theEvent(owner, itsNumber)).toEqual([]);
    });
    expect(await stands("os.t4_heir")).toBe(false);
  });

  aCase("T4 §7 TRUNCATE CASCADE of tools reaches book_tools, tool_calls and program_cases. Principals reach events and job_births. Without the three tool paths the tool and its RESTRICT grant both go", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const K = keysOf(11, 3);
      const { slug, toolSlug } = slugsOf(4, 11);
      const acts: Act[] = [
        ["set-up: a walled seat role", aRowOfWhoWorks("seat_roles", seatRole(K(1), slug("walled"), "walled")), ACCEPTED],
        ["set-up: a door's tool", aRowOfWhoWorks("tools", tool(K(2), toolSlug("desk_read"), "door")), ACCEPTED],
        ["set-up: the seat role given it", aRowOfWhoWorks("seat_role_tools", grant(K(1), "walled", K(2), "door")), ACCEPTED],
        ["truncate os.tools cascade", "truncate os.tools cascade", THE_KEEPER.refused("os.book_tools", "TRUNCATE")],
        // Principals also reach os.job_births, os.memory_proposals and os.memory_decisions directly,
        // then os.memory_entries and os.memory_reads. The earlier events guard speaks first.
        ["truncate os.principals cascade", "truncate os.principals cascade", THE_KEEPER.refused("os.events", "TRUNCATE")],
      ];
      expect(await answered(owner, acts)).toEqual(asExpected(acts));
      expect(await byKeys(owner, "os.tools", [K(2)])).toEqual([tool(K(2), toolSlug("desk_read"), "door")]);
      expect(await rowsOf(owner, "os.seat_role_tools", "t.seat_role_id = $1", [K(1)])).toEqual([grant(K(1), "walled", K(2), "door")]);

      // Remove the paths one at a time. The original RESTRICT grant and tools_fixed
      // still stand. This transaction rolls back the DDL with the planted rows.
      await owner.query("alter table os.book_tools drop constraint book_tools_tool_id_fkey");
      const next: Act[] = [
        ["tools still reach tool_calls", "truncate os.tools cascade", THE_KEEPER.refused("os.tool_calls", "TRUNCATE")],
      ];
      expect(await answered(owner, next)).toEqual(asExpected(next));
      await owner.query("alter table os.tool_calls drop constraint tool_calls_tool_id_fkey");
      const last: Act[] = [
        ["tools still reach program_cases", "truncate os.tools cascade", THE_KEEPER.refused("os.program_cases", "TRUNCATE")],
      ];
      expect(await answered(owner, last)).toEqual(asExpected(last));
      await owner.query("alter table os.program_cases drop constraint program_cases_tool_id_fkey");
      await owner.query("truncate os.tools cascade");
      expect(await byKeys(owner, "os.tools", [K(2)])).toEqual([]);
      expect(await rowsOf(owner, "os.seat_role_tools", "t.seat_role_id = $1", [K(1)])).toEqual([]);
    }),
  );
}
