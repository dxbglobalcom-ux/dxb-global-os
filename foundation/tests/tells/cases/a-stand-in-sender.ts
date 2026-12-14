import type { Client } from "pg";
import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { ACCEPTED, answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asExpected, asTheOwner, rowsOf } from "../../shape/fixtures/the-owners-acts.ts";
import { company, inserted as aRowOfTheShape } from "../../shape/fixtures/the-shape.ts";
import { THE_TESTS_ACTOR, THE_WORD, keysOf } from "../fixtures/the-rows.ts";
import { asWritten, theEvent, theWriterCalled, told, type Told } from "../fixtures/the-writer.ts";

// Piece 19's SPEC §5 T4.6, its kin — a stand-in sender (§2 decision 16). What os.fn_look does around its send cannot
// be read off a send that works, nor off how long one that fails takes: a band of elapsed time holds a quarter second
// and a whole second alike, and no real failure of the platform's table is of class 40 or an assertion's. So the owner
// says os.broadcast again, inside one transaction that is rolled back, with a body of the case's own — the same
// signature, the house's form — and calls the writer through the one fixture. A body that writes what it sees: the
// bound of the send, 250ms, and the two settings os.fn_look fixes by name, read exactly from inside the send. A body
// that raises: a serialization failure (40001) is passed on and nothing of the event is written; an ordinary error
// (22012) is answered in look_failed and the event written — the control beside it; and an assertion's failure, which
// `when others` does not catch, is held as the server answers it. The stand-in never leaves its transaction: after each
// rollback the catalogue is read on a session of its own, and os.broadcast's real body stands. Keys of its own —
// keysOf(12, n): T4 has no item twelve.

/** os.broadcast said again by the owner with a body of the case's own: its three arguments and their types as db/functions/broadcast.sql has them, a definer with the house's search path, and the stand-in's mark in the body. */
const aStandIn = (body: string): string =>
  `create or replace function os.broadcast(topic pg_catalog.text, event pg_catalog.text, payload pg_catalog.jsonb) returns pg_catalog.void
     language plpgsql security definer set search_path = pg_catalog, pg_temp
   as $stand_in$ begin /* the stand-in */ ${body} end $stand_in$`;

/** Whose body os.broadcast holds, read from the catalogue: whether it holds the real body's own insert — its first line, spelled here by hand from db/functions/broadcast.sql — and whether it holds the stand-in's mark. */
const WHOSE_BODY = `
select 'the real insert ' || (pg_catalog.strpos(p.prosrc, 'insert into os.realtime_messages (id, payload, event, topic, private, extension)') > 0)::pg_catalog.text
       || ', the stand-in''s mark ' || (pg_catalog.strpos(p.prosrc, '/* the stand-in */') > 0)::pg_catalog.text
  from pg_catalog.pg_proc p
 where p.oid = 'os.broadcast(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb)'::pg_catalog.regprocedure`;
const THE_REAL_BODY = "the real insert true, the stand-in's mark false";
const THE_STAND_INS = "the real insert false, the stand-in's mark true";

/**
 * `work` in one transaction of the owner's that is rolled back: the door's earlier work first — a brand under the
 * case's key 1 — then os.broadcast said again with this body, seen in the catalogue to be the stand-in's; the work is
 * handed what the door tells the writer of that brand. After the rollback the catalogue is read on a session of its
 * own: the real body stands.
 */
async function withAStandIn(K: (n: number) => string, body: string, work: (owner: Client, said: Told) => Promise<void>): Promise<void> {
  await asTheOwner(async (owner) => {
    const acts: Act[] = [
      ["the door's earlier work: a brand", aRowOfTheShape("companies", company(K(1), "brand")), ACCEPTED],
      ["os.broadcast said again, a stand-in", aStandIn(body), ACCEPTED],
    ];
    expect(await answered(owner, acts)).toEqual(asExpected(acts));
    expect(await valueOf(owner, WHOSE_BODY), "inside the transaction").toBe(THE_STAND_INS);
    await work(owner, { type: THE_WORD, actor: THE_TESTS_ACTOR, company: K(1), client: null, payload: "{}", alert: false });
  });
  expect(await onTheInstance((installer) => valueOf(installer, WHOSE_BODY)), "after the rollback").toBe(THE_REAL_BODY);
}

/** The writer's call refused as the stand-in raised it — said by its SQLSTATE and the stand-in's own words — and no event of the brand written. */
async function expectPassedOn(owner: Client, said: Told, refusal: string): Promise<void> {
  const acts: Act[] = [["the writer called", theWriterCalled(said), refusal]];
  expect(await answered(owner, acts)).toEqual(asExpected(acts));
  expect(await rowsOf(owner, "os.events", "t.company_id = $1", [said.company])).toEqual([]);
}

export function aStandInSender(aCase: Step): void {
  aCase("T4.6 the send's bound read exactly, by a stand-in sender — os.broadcast said again by the owner, in a transaction rolled back, with a body that writes what it sees into a table of the case's own: a session at lock_timeout 3s, row security off and the zone Pacific/Kiritimati calls the writer, and the stand-in saw lock_timeout 250ms, row_security on, TimeZone UTC — the quarter second of decision 16, which the band of elapsed time on a locked table cannot tell from a whole second; the event is written, look_failed empty, and the session reads 3s, off and its own zone after the call; after the rollback os.broadcast's real body stands", LOOK_MS, () =>
    withAStandIn(
      keysOf(12, 1),
      "insert into os.t4_12_seen (lock_timeout, row_security, timezone) values (pg_catalog.current_setting('lock_timeout'), pg_catalog.current_setting('row_security'), pg_catalog.current_setting('TimeZone'));",
      async (owner, said) => {
        const theSessions = "select pg_catalog.current_setting('lock_timeout') || ' ' || pg_catalog.current_setting('row_security') || ' ' || pg_catalog.current_setting('TimeZone')";
        await owner.query("create table os.t4_12_seen (lock_timeout pg_catalog.text, row_security pg_catalog.text, timezone pg_catalog.text)");
        await owner.query("set local lock_timeout = '3s'");
        await owner.query("set local row_security = off");
        await owner.query("set local timezone = 'Pacific/Kiritimati'");
        const made = await told(owner, said);
        expect((await owner.query("select s.lock_timeout, s.row_security, s.timezone from os.t4_12_seen s")).rows, "what the stand-in saw").toEqual([{ lock_timeout: "250ms", row_security: "on", timezone: "UTC" }]);
        expect(await valueOf(owner, theSessions), "the session's own, after the call").toBe("3s off Pacific/Kiritimati");
        expect(await theEvent(owner, made)).toEqual([asWritten(made, said, null)]);
      },
    ),
  );

  aCase("T4.6 what is not caught — a stand-in sender that raises a serialization failure, 40001: the writer's call is refused 40001 in the stand-in's own words — passed on, not answered as look_failed — and no event of the brand is written; after the rollback os.broadcast's real body stands", LOOK_MS, () =>
    withAStandIn(keysOf(12, 2), "raise exception 'the stand-in fails to serialize' using errcode = '40001';", (owner, said) => expectPassedOn(owner, said, "40001 the stand-in fails to serialize")),
  );

  aCase("T4.6 what is not caught — a stand-in sender whose assertion fails, P0004 (PL/pgSQL's assert false): `when others` does not catch it, so the writer's call is refused P0004 in the stand-in's own words — passed on, not answered as look_failed — and no event of the brand is written; after the rollback os.broadcast's real body stands", LOOK_MS, () =>
    withAStandIn(keysOf(12, 3), "assert false, 'the stand-in fails an assertion';", (owner, said) => expectPassedOn(owner, said, "P0004 the stand-in fails an assertion")),
  );

  aCase("T4.6 a send that fails — a stand-in sender that raises an ordinary error, 22012: the control beside the two above — the writer answers its event's number, and the event is written with look_failed 22012; after the rollback os.broadcast's real body stands", LOOK_MS, () =>
    withAStandIn(keysOf(12, 4), "raise exception 'the stand-in divides by zero' using errcode = '22012';", async (owner, said) => {
      const made = await told(owner, said);
      expect(await theEvent(owner, made)).toEqual([asWritten(made, said, "22012")]);
    }),
  );
}
