import type { Client } from "pg";
import { expect } from "vitest";
import { qualifiedLinesOf } from "../../fixed/fixtures/reading-the-catalogue.ts";
import { ACCEPTED, THE_GUARD, actedOut, asTheOwnerTheReplicationRoleSetAside, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheOwner, rowsOf } from "../../shape/fixtures/the-owners-acts.ts";
import { THE_KEEPER } from "../fixtures/the-keeper.ts";
import { keysOf } from "../fixtures/the-rows.ts";

// Piece 19's SPEC §5 T4.2 — the triggers (§2 decisions 4, 14 and 15; SPEC §3, "Always"). Every trigger a user made on
// the three tables 0015 makes, read from the catalogue whole — pg_get_triggerdef, so that a `when` clause would be seen
// — with its enabled letter, against a list spelled here by hand from 0015: events_kept and alerts_kept, BEFORE, of the
// statement, os.fn_keep(); alerts_fixed, AFTER, of each row, os.fn_fixed('id', 'event_id'); each enabled A — always. And
// kept under a session whose replication role is set aside — a restore's setting, which the installer may say and the
// owner may not (SPEC §3): there no key is checked, and still every statement the guards name is refused. Each is the
// owner's, in a transaction rolled back.

/** The three triggers, each as pg_get_triggerdef prints it, with its enabled letter — spelled by hand from 0015, in code-unit order. */
const THE_THREE_TRIGGERS = [
  "CREATE TRIGGER alerts_fixed AFTER UPDATE ON os.alerts FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'event_id') enabled A",
  "CREATE TRIGGER alerts_kept BEFORE DELETE OR TRUNCATE ON os.alerts FOR EACH STATEMENT EXECUTE FUNCTION os.fn_keep() enabled A",
  "CREATE TRIGGER events_kept BEFORE DELETE OR UPDATE OR TRUNCATE ON os.events FOR EACH STATEMENT EXECUTE FUNCTION os.fn_keep() enabled A",
];

/** Every trigger a user made on the three tables 0015 makes, whole, with its enabled letter. */
const THE_TRIGGERS = `
select pg_catalog.pg_get_triggerdef(t.oid) || ' enabled ' || t.tgenabled::pg_catalog.text
  from pg_catalog.pg_trigger t
 where t.tgrelid = any($1::pg_catalog.regclass[]) and not t.tgisinternal`;

const theTriggersOn = (client: Client): Promise<string[]> => qualifiedLinesOf(client, THE_TRIGGERS, [["os.event_types", "os.events", "os.alerts"]]);

/** events_kept said again with create or replace, as 0015 says it, and a `when` clause — what comes back of it. */
const SAID_AGAIN_WITH_A_WHEN = "create or replace trigger events_kept before update or delete or truncate on os.events for each statement when (false) execute function os.fn_keep()";

export function theTriggers(aCase: Step): void {
  aCase("T4.2 the triggers, read from the catalogue whole — every trigger not the server's own on os.event_types, os.events and os.alerts — against the list spelled from 0015: alerts_fixed AFTER UPDATE FOR EACH ROW os.fn_fixed('id', 'event_id'); alerts_kept BEFORE DELETE OR TRUNCATE FOR EACH STATEMENT os.fn_keep(); events_kept BEFORE DELETE OR UPDATE OR TRUNCATE FOR EACH STATEMENT os.fn_keep(); no when clause, each enabled A, and none on the catalogue. The instrument: in a transaction rolled back, events_kept said again with create or replace and a when clause — the reading shows the clause, and the letter O, at that line alone", LOOK_MS, async () => {
    expect(await asTheOwner(theTriggersOn)).toEqual(THE_THREE_TRIGGERS);
    const saidAgain = await asTheOwner(async (owner) => {
      await owner.query(SAID_AGAIN_WITH_A_WHEN);
      return theTriggersOn(owner);
    });
    expect(saidAgain).toEqual(
      THE_THREE_TRIGGERS.map((line) =>
        line.startsWith("CREATE TRIGGER events_kept ") ? "CREATE TRIGGER events_kept BEFORE DELETE OR UPDATE OR TRUNCATE ON os.events FOR EACH STATEMENT WHEN (false) EXECUTE FUNCTION os.fn_keep() enabled O" : line,
      ),
    );
  });

  aCase("T4.2 kept under a replication role set aside — the owner may not set it aside (42501); the installer sets it and then acts as the owner — no key is checked: an event naming a word and an actor no row holds is taken, and an alert for it; and still its UPDATE and its DELETE refused 23001 by os.fn_keep, truncate os.events cascade refused, the alert's DELETE and its TRUNCATE refused, and its id changed refused 23001 by os.fn_fixed; the event and the alert read back as written. The instrument: events_kept said again with create or replace comes back enabled O, and under it, in the same session, the event's UPDATE is taken", LOOK_MS, async () => {
    await actedOut([["the owner sets its replication role aside", "set local session_replication_role = replica", '42501 permission denied to set parameter "session_replication_role"']]);
    const K = keysOf(2, 2);
    const [nobody, theAlert, anotherKey] = [K(99), K(1), K(2)];
    const acts: Act[] = [
      ["an event naming a word and an actor no row holds — no key is checked", ["insert into os.events (type, actor_id, payload) values ('t4.no_such_word', $1, '{}')", [nobody]], ACCEPTED, 1],
      ["an alert for it", ["insert into os.alerts (id, event_id) select $1, e.id from os.events e where e.actor_id = $2", [theAlert, nobody]], ACCEPTED, 1],
      ["the event's UPDATE", ["update os.events set look_failed = '42501' where actor_id = $1", [nobody]], THE_KEEPER.refused("os.events", "UPDATE")],
      ["the event's DELETE", ["delete from os.events where actor_id = $1", [nobody]], THE_KEEPER.refused("os.events", "DELETE")],
      // The path through jobs and runs to os.memory_proposals, os.memory_decisions,
      // os.memory_entries and os.memory_reads still exists under the replica setting,
      // as do the paths from jobs to os.job_births and through parts and runs to os.screenings,
      // then through os.screenings to os.screening_answers and os.screening_rulings.
      // Runs also reach artifacts, checks and asks, then offered versions, choices, approvals and verdicts.
      ["truncate os.events cascade", "truncate os.events cascade", THE_KEEPER.refused("os.events", "TRUNCATE")],
      ["the alert's DELETE", ["delete from os.alerts where id = $1", [theAlert]], THE_KEEPER.refused("os.alerts", "DELETE")],
      ["truncate os.alerts", "truncate os.alerts", THE_KEEPER.refused("os.alerts", "TRUNCATE")],
      ["the alert's id changed", ["update os.alerts set id = $2 where id = $1", [theAlert, anotherKey]], THE_GUARD.fixed("alerts", "id")],
    ];
    await actedOut(
      acts,
      async (owner) => {
        const events = await rowsOf(owner, "os.events", "t.actor_id = $1", [nobody]);
        expect(events).toEqual([{ id: expect.any(Number), happened_at: expect.any(String), type: "t4.no_such_word", actor_id: nobody, company_id: null, client_id: null, payload: {}, look_failed: null, job_id: null, part_id: null, run_id: null, own: true }]);
        expect(await rowsOf(owner, "os.alerts", "t.id = any($1::pg_catalog.uuid[])", [[theAlert, anotherKey]])).toEqual([{ id: theAlert, event_id: events[0]?.id }]);
        // The instrument: what `enable always` holds is seen to go with it.
        await owner.query(SAID_AGAIN_WITH_A_WHEN.replace(" when (false)", ""));
        expect(await theTriggersOn(owner)).toContain("CREATE TRIGGER events_kept BEFORE DELETE OR UPDATE OR TRUNCATE ON os.events FOR EACH STATEMENT EXECUTE FUNCTION os.fn_keep() enabled O");
        expect((await owner.query("update os.events set look_failed = '42501' where actor_id = $1", [nobody])).rowCount, "the event's UPDATE under the letter O").toBe(1);
      },
      asTheOwnerTheReplicationRoleSetAside,
    );
  });
}
