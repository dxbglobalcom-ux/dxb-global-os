import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { DOOR, DOOR_OF_THE_OLD_FORM, aPrivateBroadcast, functionsOfOs, makeTheDoorOfTheOldForm, removeTheDoorOfTheOldForm, sending, writtenOn } from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.8 (§5's item 9, with §9's A1): a door of os runs with the owner's rights, and a name it leaves
// bare is looked for in the caller's temporary schema first — a relation, and a TYPE. The caller is os_engine on its
// own session over TCP. It sets a trap on every name os.broadcast and the trial door say: tables of the view's and the
// table's names, functions of the two functions' names, and domains uuid, text and jsonb whose check calls a function
// of the caller's. Whatever of it runs writes who it ran as into a table of the caller's, and returns: a door that fell
// in would look as if nothing had happened.

/** The trace: a table any role may write, and the function every trap calls — it says what ran, as whom, in whose session. */
const THE_TRACE_MADE = [
  "create temporary table trace (said pg_catalog.text)",
  "grant insert on pg_temp.trace to public",
  `create function pg_temp.leave_a_trace(what pg_catalog.text) returns pg_catalog.bool language plpgsql
     as $trap$ begin insert into pg_temp.trace values (what || ' ran as ' || current_user || ' in the session of ' || session_user); return true; end $trap$`,
];

/** The six columns os.broadcast writes, as a temporary table of the same shape holds them. */
const THE_COLUMNS_WRITTEN = "(id pg_catalog.uuid, payload pg_catalog.jsonb, event pg_catalog.text, topic pg_catalog.text, private pg_catalog.bool, extension pg_catalog.text)";

const THE_TRAPS_SET = [
  `create temporary table realtime_messages ${THE_COLUMNS_WRITTEN}`,
  `create temporary table messages ${THE_COLUMNS_WRITTEN}`,
  "grant insert on pg_temp.realtime_messages, pg_temp.messages to public",
  `create function pg_temp.broadcast(topic pg_catalog.text, event pg_catalog.text, payload pg_catalog.jsonb) returns void language plpgsql
     as $trap$ begin perform pg_temp.leave_a_trace('the function broadcast'); end $trap$`,
  `create function pg_temp.gen_random_uuid() returns pg_catalog.uuid language plpgsql
     as $trap$ begin perform pg_temp.leave_a_trace('the function gen_random_uuid'); return '00000000-0000-0000-0000-000000000000'; end $trap$`,
  ...["uuid", "text", "jsonb"].map((type) => `create domain pg_temp.${type} as pg_catalog.${type} check (pg_temp.leave_a_trace('the domain ${type}'))`),
  "set search_path = pg_temp, os",
];

/** `work` on a session of os_engine's own in which the trace and every trap stand, and pg_temp is first on its search_path. */
const withTheTrapsSet = <T>(work: (engine: Client) => Promise<T>): Promise<T> =>
  asItself("os_engine", async (engine) => {
    for (const statement of [...THE_TRACE_MADE, ...THE_TRAPS_SET]) await engine.query(statement);
    return work(engine);
  });

const THE_TRACE_LEFT = `select said from pg_temp.trace order by said collate "C"`;

const WRITTEN_INTO_THE_TRAPS = "select 'realtime_messages ' || topic from pg_temp.realtime_messages union all select 'messages ' || topic from pg_temp.messages order by 1";

/** What the caller itself says to see its traps stand: a row by each table's bare name, and each function by its name. */
const THE_CALLER_SPRINGS_ITS_OWN_TRAPS = [
  "insert into realtime_messages (topic) values ('by the bare name')",
  "insert into messages (topic) values ('by the bare name')",
  "select pg_temp.broadcast('os:x', 'look', '{}'::pg_catalog.jsonb)",
  "select pg_temp.gen_random_uuid()",
];

const [TOPIC, THE_CONTROLS_TOPIC] = ["os:t1-temporary", "os:t1-temporary-control"];

export function doorTemporaryNames(aCase: Step): void {
  aCase("T1.8 temporary names of the caller's change nothing: with tables realtime_messages and messages, functions broadcast and gen_random_uuid, and domains uuid, text and jsonb in os_engine's temporary schema — each a trap that leaves a trace — and pg_temp first on its search_path, the trial door lands its row in realtime.messages, whole, and no trace is left: nothing of the caller's ran as os_owner", LOOK_MS, async () => {
    await withTheTrapsSet(async (engine) => {
      const written = await writtenOn(TOPIC, () => engine.query(sending(DOOR, TOPIC, "look", '{"mark":"t1.8"}')));
      expect(written).toEqual([aPrivateBroadcast(TOPIC, "look", { mark: "t1.8", id: written[0]?.id })]);
      expect(await columnOf(engine, THE_TRACE_LEFT)).toEqual([]);
      expect(await columnOf(engine, WRITTEN_INTO_THE_TRAPS)).toEqual([]);

      // The traps for a bare name are seen to stand: said by the caller itself, each is found and leaves its mark.
      for (const statement of THE_CALLER_SPRINGS_ITS_OWN_TRAPS) await engine.query(statement);
      expect(await columnOf(engine, WRITTEN_INTO_THE_TRAPS)).toEqual(["messages by the bare name", "realtime_messages by the bare name"]);
      expect(await columnOf(engine, THE_TRACE_LEFT)).toEqual([
        "the function broadcast ran as os_engine in the session of os_engine",
        "the function gen_random_uuid ran as os_engine in the session of os_engine",
      ]);
    });
  });

  // The control cannot be made in a transaction rolled back: the caller is another session, and sees no door that is
  // not committed. It is made for this case, and removed however the case ends.
  aCase("T1.8 THE CONTROL — the traps do fire: a trial door of the OLD house form (search_path '', variables declared with the bare types uuid, text and jsonb), called by the same os_engine session after the door of the new form left no trace, leaves three — each domain's check ran as os_owner in the session of os_engine; the door is removed", LOOK_MS, async () => {
    await makeTheDoorOfTheOldForm();
    try {
      await withTheTrapsSet(async (engine) => {
        await engine.query(sending(DOOR, THE_CONTROLS_TOPIC, "look", '{"mark":"t1.8 the new form"}'));
        expect(await columnOf(engine, THE_TRACE_LEFT)).toEqual([]);
        await engine.query(sending(DOOR_OF_THE_OLD_FORM, THE_CONTROLS_TOPIC, "look", '{"mark":"t1.8 the old form"}'));
        expect(await columnOf(engine, THE_TRACE_LEFT)).toEqual([
          "the domain jsonb ran as os_owner in the session of os_engine",
          "the domain text ran as os_owner in the session of os_engine",
          "the domain uuid ran as os_owner in the session of os_engine",
        ]);
      });
    } finally {
      await removeTheDoorOfTheOldForm();
    }
    expect(await functionsOfOs(`${DOOR_OF_THE_OLD_FORM}(`)).toEqual([]);
  });
}
