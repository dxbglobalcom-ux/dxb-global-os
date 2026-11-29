import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { DOOR, aPrivateBroadcast, sending, theMessages, writtenBy } from "../fixtures/the-bridge.ts";

// Piece 9's SPEC §5 T1.9: the bridge names every relation and function with its schema and runs on an empty search
// path, so nothing of the caller's is in its way. The caller is os_engine on its own session over TCP: it makes a
// table `messages` with the columns the bridge writes and a function `send` of the bridge's signature in its
// temporary schema, lets every role write that table — a bridge that found it could — and puts that schema first on
// its path.

const THE_TRAP = [
  "create temporary table messages (id uuid, payload jsonb, event text, topic text, private boolean, extension text)",
  "grant insert on pg_temp.messages to public",
  "create function pg_temp.send(topic text, event text, payload jsonb) returns void language sql as $trap$ insert into pg_temp.messages (topic, event, payload) values ($1, $2, $3) $trap$",
  "set search_path = pg_temp, os_broadcast, realtime",
];

/** The trap's rows, read by the bare name as a statement that named no schema would find the table. */
const THE_TRAPS_ROWS = "select topic || ' ' || event from messages order by 1";

/** A row by the bare name of the table, and one by the caller's own function. */
const WRITTEN_INTO_THE_TRAP = ["insert into messages (topic, event) values ('trap', 'by the bare name')", "select pg_temp.send('trap', 'by the function of the same name', '{}'::jsonb)"];

export function bridgeTemporaryNames(aCase: Step): void {
  aCase("T1.9 a table messages and a function send of the caller's own in its temporary schema, with pg_temp first on its search_path, change nothing of what is written: the door called by os_engine lands its row in realtime.messages and none in the temporary table — which a statement by the bare name, and the function called by its name, do write", LOOK_MS, async () => {
    await asItself("os_engine", async (engine) => {
      for (const statement of THE_TRAP) await engine.query(statement);
      const written = await writtenBy(() => engine.query(sending(DOOR, "os:t1-temporary", "look", '{"mark":"t1.9"}')));
      const after = await theMessages();
      expect(written).toEqual([aPrivateBroadcast("os:t1-temporary", "look", { mark: "t1.9", id: written[0]?.id })]);
      expect(await columnOf(engine, THE_TRAPS_ROWS)).toEqual([]);
      // The instrument is seen to work: the trap stood where a name without its schema is looked for.
      for (const statement of WRITTEN_INTO_THE_TRAP) await engine.query(statement);
      expect(await columnOf(engine, THE_TRAPS_ROWS)).toEqual(["trap by the bare name", "trap by the function of the same name"]);
      expect(await theMessages()).toEqual(after);
    });
  });
}
