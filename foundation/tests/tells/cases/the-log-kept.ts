import type { Client } from "pg";
import { expect } from "vitest";
import { qualifiedLinesOf } from "../../fixed/fixtures/reading-the-catalogue.ts";
import { ACCEPTED, THE_GUARD, answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asExpected, asTheOwner, byKeys, rowsOf, stands, type Statement } from "../../shape/fixtures/the-owners-acts.ts";
import { clientsRow, company, inserted as aRowOfTheShape, party, relationship } from "../../shape/fixtures/the-shape.ts";
import { agent, department, inserted as aRowOfWhoWorks, principal, seatRole, slugsOf, type Row } from "../../workers/fixtures/the-workers.ts";
import { THE_KEEPER, saidWhole } from "../fixtures/the-keeper.ts";
import { THE_WORD, aWord, keysOf, theActorWritten } from "../fixtures/the-rows.ts";
import { itsAlerts, theEvent, told } from "../fixtures/the-writer.ts";

// Piece 19's SPEC §5 T4.1 — the log is kept (§2 decisions 3, 4, 15 and 22; §3). os.fn_keep(), hung on os.events by a
// trigger of the statement, refuses for everyone — the owner here — every statement that would change or remove a row
// of the log, before a row is touched and where none would have matched: an UPDATE, a DELETE, an INSERT that would turn
// into an UPDATE, MERGE's update and delete, and a TRUNCATE — also one that arrives through another table's CASCADE,
// from each table that reaches the log. Each refusal is 23001 in the guard's own words, and the rows are read back as they
// were. A TRUNCATE of the log alone, without CASCADE, never reaches the guard: the alerts' key stops it first (0A000),
// said as that. An alert never leaves and what it names is fixed: its DELETE and TRUNCATE refused by os.fn_keep, its id
// and its event refused by os.fn_fixed — an UPDATE that changes nothing is not refused as such (decision 15). And the
// guard hung wrongly, on a table of the case's own, speaks when it is touched (39P01). Each case is the owner's acts in
// a transaction rolled back, its word written inside it: nothing of it stays, and nothing enters the catalogue.

/** Every path into os.events, through the keys of 0016 and 0017 as well. Each starting table and the first kept
 * table reached, by distance and then creation order on a fresh instance. */
const REACHING_THE_LOG = [
  ["agents", "parts"],
  ["books", "book_tools"],
  ["clients", "events"],
  ["companies", "events"],
  ["contacts", "events"],
  ["departments", "parts"],
  ["engines", "engines"],
  ["event_types", "events"],
  ["job_types", "jobs"],
  ["jobs", "jobs"],
  ["parties", "message_sources"],
  ["parts", "parts"],
  ["principals", "events"],
  ["relationship_kinds", "events"],
  ["relationships", "events"],
  ["runs", "runs"],
  ["seat_roles", "book_tools"],
] as const;

// Walk child to parent. UNION stops at a cycle, including the ones between jobs, parts and events.
const ANCESTORS = `with recursive reaches(id) as (
  select 'os.events'::pg_catalog.regclass::pg_catalog.oid
  union
  select c.confrelid from pg_catalog.pg_constraint c join reaches r on c.conrelid = r.id where c.contype = 'f'
)
select id::pg_catalog.regclass::pg_catalog.text from reaches where id <> 'os.events'::pg_catalog.regclass`;

const refusedOnTheLog = (statement: "UPDATE" | "DELETE" | "TRUNCATE"): string => THE_KEEPER.refused("os.events", statement);

/** A row the event rests on: what it is, its table, the row as it reads back, and the statement that writes it. */
type UnderTheEvent = readonly [what: string, table: string, row: Row, written: Statement];

/**
 * An event that rests on a row of each of the ten tables: its word; for its actor an agent's principal — the agent, its
 * seat role, its department; a legal company's client — the company, the party, the client relationship of the
 * vocabulary's own kind `client`, its clients row. The rows under the case's keys, and what the writer is told.
 */
function anEventOnEachOfTheTen(K: (n: number) => string, slug: (what: string) => string) {
  const [home, seat, itsAgent, actor] = [department(K(1), slug("studio")), seatRole(K(2), slug("walled"), "walled"), agent(K(3), slug("a3"), K(2), K(1), "active"), principal(K(4), "agent", K(3))];
  const [legal, theParty, clientOf, ofTheClient] = [company(K(5), "legal", "EUR", "DE"), party(K(6), "person", "A client"), relationship(K(7), K(5), K(6), "client", K(7)), clientsRow(K(7), K(5), K(6))];
  const under: readonly UnderTheEvent[] = [
    ["its actor's department", "departments", home, aRowOfWhoWorks("departments", home)],
    ["its actor's seat role", "seat_roles", seat, aRowOfWhoWorks("seat_roles", seat)],
    ["its actor's agent", "agents", itsAgent, aRowOfWhoWorks("agents", itsAgent)],
    ["its actor, the agent's principal", "principals", actor, aRowOfWhoWorks("principals", actor)],
    ["its company, a legal one", "companies", legal, aRowOfTheShape("companies", legal)],
    ["its client's party", "parties", theParty, aRowOfTheShape("parties", theParty)],
    ["its client's relationship", "relationships", clientOf, aRowOfTheShape("relationships", clientOf)],
    ["its client's clients row", "clients", { ...ofTheClient, kind: "client" }, aRowOfTheShape("clients", ofTheClient)],
  ];
  const acts: Act[] = [
    ["set-up: the word, in the case's transaction", aWord(THE_WORD), ACCEPTED],
    ...under.map(([what, , , written]): Act => [`set-up: ${what}`, written, ACCEPTED]),
    // The client relationship's own key onto its clients row is deferred: until it is asked, a trigger event stands
    // pending on os.relationships, and a TRUNCATE that reaches that table is refused for it (55006) before any guard.
    ["set-up: every constraint asked", "set constraints all immediate", ACCEPTED],
  ];
  const ofTheEvent = { type: THE_WORD, actor: K(4), company: K(5), client: K(7), payload: '{"state": "kept"}', alert: true };
  return { under, acts, ofTheEvent };
}

/** Each row the event rests on, read back by its key — the vocabulary's own `client` and the word among them. */
async function expectEachStanding(owner: Client, under: readonly UnderTheEvent[]): Promise<void> {
  for (const [what, table, row] of under) expect(await byKeys(owner, `os.${table}`, [String(row.id)]), what).toEqual([row]);
  expect(await rowsOf(owner, "os.relationship_kinds", "t.slug = $1", ["client"])).toEqual([{ slug: "client" }]);
  expect(await rowsOf(owner, "os.event_types", "t.slug = $1", [THE_WORD])).toEqual([{ slug: THE_WORD }]);
}

export function theLogKept(aCase: Step): void {
  aCase(`T4.1 the log is kept, as the owner — an event the writer wrote, with its alert, resting on a row of each of the ten tables SPEC §3 lists: an UPDATE of it and a DELETE of it, each also where no row matches; an INSERT that would turn into an UPDATE (its own number, on conflict do update); MERGE's update and MERGE's delete; truncate os.events cascade; os.events and os.alerts truncated together with cascade, and with every referencing table, including memory proposals, decisions, entries, reads, job_births, screenings, screening_rulings and screening_answers, without cascade; and truncate … cascade of each table whose cascade reaches the log — ${REACHING_THE_LOG.map(([table, first]) => table + " → " + first).join(", ")} — each refused 23001 by os.fn_keep naming the first kept table and the statement; and truncate os.events alone, without cascade, refused before the guard is asked, by the alerts' key: 0A000, Table "alerts" references "events"; the pair alone stopped by the key from jobs; the event and its alert, and every row it rests on, read back as they were`, LOOK_MS, () =>
    asTheOwner(async (owner) => {
      expect(await qualifiedLinesOf(owner, ANCESTORS)).toEqual(REACHING_THE_LOG.map(([table]) => `os.${table}`));
      const K = keysOf(1, 1);
      const { under, acts: setUp, ofTheEvent } = anEventOnEachOfTheTen(K, slugsOf(4, 1).slug);
      expect(await answered(owner, setUp)).toEqual(asExpected(setUp));
      const made = await told(owner, ofTheEvent);
      const [event, alerts] = [await theEvent(owner, made), await itsAlerts(owner, made)];
      expect([event.length, alerts.length], "the event and its alert, as the writer wrote them").toEqual([1, 1]);
      const acts: Act[] = [
        ["an UPDATE of the event", ["update os.events set look_failed = '42501' where id = $1", [made]], refusedOnTheLog("UPDATE")],
        ["an UPDATE where no row matches", "update os.events set look_failed = '42501' where false", refusedOnTheLog("UPDATE")],
        ["a DELETE of the event", ["delete from os.events where id = $1", [made]], refusedOnTheLog("DELETE")],
        ["a DELETE where no row matches", "delete from os.events where false", refusedOnTheLog("DELETE")],
        [
          "an INSERT that would turn into an UPDATE: the event's own number, on conflict do update",
          ["insert into os.events (id, type, actor_id, payload) overriding system value values ($1, $2, $3, '{}') on conflict (id) do update set look_failed = '42501'", [made, THE_WORD, K(4)]],
          refusedOnTheLog("UPDATE"),
        ],
        ["MERGE's update", ["merge into os.events e using (select $1::pg_catalog.int8 as id) s on e.id = s.id when matched then update set look_failed = '42501'", [made]], refusedOnTheLog("UPDATE")],
        ["MERGE's delete", ["merge into os.events e using (select $1::pg_catalog.int8 as id) s on e.id = s.id when matched then delete", [made]], refusedOnTheLog("DELETE")],
        ["truncate os.events cascade", "truncate os.events cascade", refusedOnTheLog("TRUNCATE")],
        ["os.events and os.alerts truncated together, cascade", "truncate os.events, os.alerts cascade", refusedOnTheLog("TRUNCATE")],
        ["the log and every referencing table together", "truncate os.events, os.alerts, os.jobs, os.parts, os.part_dependencies, os.runs, os.run_attempts, os.tool_calls, os.desk_entries, os.desk_inputs, os.desk_reads, os.memory_proposals, os.memory_decisions, os.memory_entries, os.memory_reads, os.job_births, os.screenings, os.screening_rulings, os.screening_answers, os.approvals, os.artifact_checks, os.artifacts, os.ask_versions, os.asks, os.choices, os.verdicts", refusedOnTheLog("TRUNCATE")],
        // These cascades reach kept leaves without reaching the event log.
        ["memory kinds", "truncate os.memory_kinds cascade", THE_KEEPER.refused("os.memory_proposals", "TRUNCATE")],
        ["model makers", "truncate os.model_makers cascade", THE_KEEPER.refused("os.run_attempts", "TRUNCATE")],
        ["models", "truncate os.models cascade", THE_KEEPER.refused("os.run_attempts", "TRUNCATE")],
        ["tools", "truncate os.tools cascade", THE_KEEPER.refused("os.book_tools", "TRUNCATE")],
        ["deals", "truncate os.deals cascade", THE_KEEPER.refused("os.deals", "TRUNCATE")],
        ["authorities", "truncate os.contact_authorities cascade", THE_KEEPER.refused("os.job_births", "TRUNCATE")],
        ["uses", "truncate os.channel_uses cascade", THE_KEEPER.refused("os.job_births", "TRUNCATE")],
        ["channels", "truncate os.channels cascade", THE_KEEPER.refused("os.message_sources", "TRUNCATE")],
        ["platforms", "truncate os.platforms cascade", THE_KEEPER.refused("os.message_sources", "TRUNCATE")],
        ["channel kinds", "truncate os.channel_kinds cascade", THE_KEEPER.refused("os.message_sources", "TRUNCATE")],
        ...REACHING_THE_LOG.map(([table, first]): Act => [`truncate os.${table} cascade — its cascade reaches the log`, `truncate os.${table} cascade`, THE_KEEPER.refused(`os.${first}`, "TRUNCATE")]),
      ];
      expect(await answered(owner, acts)).toEqual(asExpected(acts));
      expect(await saidWhole(owner, "truncate os.events"), "the alerts' key, before the guard").toBe('0A000 cannot truncate a table referenced in a foreign key constraint (Table "alerts" references "events".)');
      expect(await saidWhole(owner, "truncate os.events, os.alerts"), "the job's key, before the guard").toBe('0A000 cannot truncate a table referenced in a foreign key constraint (Table "jobs" references "events".)');
      expect(await theEvent(owner, made)).toEqual(event);
      expect(await itsAlerts(owner, made)).toEqual(alerts);
      await expectEachStanding(owner, under);
    }),
  );

  aCase("T4.1 an alert never leaves and what it names is fixed, as the owner — two events the writer wrote, the first with its alert: the alert removed, and a DELETE of the alerts where no row matches, refused 23001 by os.fn_keep, os.alerts keeps what is written: DELETE; truncate os.alerts, with cascade and without, refused: TRUNCATE; its id changed, refused 23001 by os.fn_fixed naming id of os.alerts; the event it names changed to the second, which has none, refused naming event_id; beside them, every column written as itself — an UPDATE is not refused as such (decision 15): accepted, touching its one row; the alert read back as it was written, and none names the second event", LOOK_MS, () =>
    asTheOwner(async (owner) => {
      const K = keysOf(1, 2);
      const setUp: Act[] = [
        ["set-up: the word, in the case's transaction", aWord(THE_WORD), ACCEPTED],
        ["set-up: an actor", theActorWritten(K(1)), ACCEPTED],
      ];
      expect(await answered(owner, setUp)).toEqual(asExpected(setUp));
      const anEvent = { type: THE_WORD, actor: K(1), company: null, client: null, payload: "{}" };
      const alerted = await told(owner, { ...anEvent, alert: true });
      const other = await told(owner, { ...anEvent, alert: false });
      const theAlert = await itsAlerts(owner, alerted);
      expect(theAlert).toEqual([{ id: expect.stringMatching(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/), event_id: alerted }]);
      const acts: Act[] = [
        ["the alert removed", ["delete from os.alerts where event_id = $1", [alerted]], THE_KEEPER.refused("os.alerts", "DELETE")],
        ["a DELETE of the alerts where no row matches", "delete from os.alerts where false", THE_KEEPER.refused("os.alerts", "DELETE")],
        ["truncate os.alerts", "truncate os.alerts", THE_KEEPER.refused("os.alerts", "TRUNCATE")],
        ["truncate os.alerts cascade", "truncate os.alerts cascade", THE_KEEPER.refused("os.alerts", "TRUNCATE")],
        ["its id changed", ["update os.alerts set id = $2 where event_id = $1", [alerted, K(9)]], THE_GUARD.fixed("alerts", "id")],
        ["the event it names changed to the second, which has no alert", ["update os.alerts set event_id = $2 where event_id = $1", [alerted, other]], THE_GUARD.fixed("alerts", "event_id")],
        ["every column written as itself", ["update os.alerts set id = id, event_id = event_id where event_id = $1", [alerted]], ACCEPTED],
      ];
      expect(await answered(owner, acts)).toEqual(asExpected(acts));
      expect(await itsAlerts(owner, alerted)).toEqual(theAlert);
      expect(await itsAlerts(owner, other)).toEqual([]);
    }),
  );

  const HUNG = "os.t4_1_hung";
  const update: readonly [string, readonly unknown[]] = [`update ${HUNG} set slug = 'b' where id = $1`, [keysOf(1, 3)(1)]];
  /** The guard hung as `how` says under the trigger's name, a row of the table touched by `touch`, the answer expected of the touch — and the trigger dropped again. */
  const hungAndTouched = (trigger: string, how: string, touch: readonly [string, readonly unknown[]], answer: string): Act[] => [
    [`the guard hung: ${trigger}`, `create trigger ${trigger} ${how}`, ACCEPTED],
    [`a row touched under ${trigger}`, touch, answer],
    [`${trigger} dropped`, `drop trigger ${trigger} on ${HUNG}`, ACCEPTED],
  ];

  aCase(`T4.1 os.fn_keep hung wrongly, on a table of the case's own (${HUNG}, made and rolled back): each trigger taken by create trigger, and a row touched under it refused 39P01 in the guard's words naming the trigger and the table — AFTER the statement, BEFORE each row, BEFORE the statement on INSERT; a direct call of os.fn_keep() refused by the server, 0A000; the instrument — hung rightly, BEFORE the statement on UPDATE, DELETE and TRUNCATE, the table is kept: an UPDATE, a DELETE and a TRUNCATE each refused 23001 naming ${HUNG}; its row read back as written, and the table does not stand after`, LOOK_MS, async () => {
    const K = keysOf(1, 3);
    const hung = (trigger: string): string => THE_KEEPER.hungWrongly(trigger, HUNG);
    const acts: Act[] = [
      [`set-up: the table ${HUNG}`, `create table ${HUNG} (id pg_catalog.uuid primary key, slug pg_catalog.text not null)`, ACCEPTED],
      ["set-up: its row", [`insert into ${HUNG} (id, slug) values ($1, 'a')`, [K(1)]], ACCEPTED, 1],
      ...hungAndTouched("t4_1_after_the_statement", `after update on ${HUNG} for each statement execute function os.fn_keep()`, update, hung("t4_1_after_the_statement")),
      ...hungAndTouched("t4_1_of_each_row", `before update on ${HUNG} for each row execute function os.fn_keep()`, update, hung("t4_1_of_each_row")),
      ...hungAndTouched("t4_1_on_insert", `before insert on ${HUNG} for each statement execute function os.fn_keep()`, [`insert into ${HUNG} (id, slug) values ($1, 'b')`, [K(2)]], hung("t4_1_on_insert")),
      ["a direct call of the guard", "select os.fn_keep()", "0A000 trigger functions can only be called as triggers"],
      ["the guard hung rightly: t4_1_rightly", `create trigger t4_1_rightly before update or delete or truncate on ${HUNG} for each statement execute function os.fn_keep()`, ACCEPTED],
      ["an UPDATE under it", update, THE_KEEPER.refused(HUNG, "UPDATE")],
      ["a DELETE under it", [`delete from ${HUNG} where id = $1`, [K(1)]], THE_KEEPER.refused(HUNG, "DELETE")],
      ["a TRUNCATE under it", `truncate ${HUNG}`, THE_KEEPER.refused(HUNG, "TRUNCATE")],
    ];
    await asTheOwner(async (owner) => {
      expect(await answered(owner, acts)).toEqual(asExpected(acts));
      expect((await owner.query(`select t.id, t.slug from ${HUNG} t where t.id = any($1::pg_catalog.uuid[]) order by t.id`, [[K(1), K(2)]])).rows).toEqual([{ id: K(1), slug: "a" }]);
    });
    expect(await stands(HUNG)).toBe(false);
  });
}
