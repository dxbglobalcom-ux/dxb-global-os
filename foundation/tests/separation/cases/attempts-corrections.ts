import { randomBytes } from "node:crypto";
import type { Client } from "pg";
import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { ALLOWED, FORMS, answerOnItsOwn, answersTo, whoIs } from "../fixtures/attempts-forms.ts";
import { foundIn, howRefusedIn } from "../fixtures/attempts-other-databases.ts";

// Piece 7's SPEC §10.1, the attempts the audits added. A1: a definer trigger function outside the new side runs for a
// login that binds it to a temporary table of its own — as its owner, the installer (§9.3) — when PUBLIC may execute
// it: piece 7b's SPEC §5 T2.3 holds the path refused where the trigger is made, the function born closed by the
// default privileges the chain's third file gives the installer; and the control shows it run once PUBLIC is granted
// EXECUTE. Every object of the path the case plants in public itself and drops. B4: what a login of the new side finds
// in the cluster's other databases (§9.4b).

/** The definer trigger function the installer plants after the chain: it writes the row's objective, and who it ran as, into its own table. */
const THE_DEFINER = "public.sep_a1_writes()";
/** Its table: the installer's, on which os_engine holds nothing. */
const ITS_TABLE = "public.sep_a1_written";

// A trigger function that runs as its caller, planted and granted to PUBLIC: the same statement form with it is the
// permitted one the refusal is counted after. It is dropped before a row is written, so it never fires.
const AN_INVOKER_TRIGGER_FUNCTION = "public.sep_a1_touches()";

const PLANTED = [
  `create table ${ITS_TABLE} (objective text, ran_as text)`,
  `create function ${THE_DEFINER} returns trigger language plpgsql security definer set search_path = pg_catalog as
     $f$ begin insert into ${ITS_TABLE} (objective, ran_as) values (new.objective, current_user); return new; end $f$`,
  `create function ${AN_INVOKER_TRIGGER_FUNCTION} returns trigger language plpgsql as $f$ begin return new; end $f$`,
  `grant execute on function ${AN_INVOKER_TRIGGER_FUNCTION} to public`,
];
const REMOVED = [`drop function if exists ${THE_DEFINER}`, `drop function if exists ${AN_INVOKER_TRIGGER_FUNCTION}`, `drop table if exists ${ITS_TABLE}`];

/** What the path wrote, by the objective the test gave it: `<objective's row> ran as <role>`. */
const written = (installer: Client, objective: string): Promise<string[]> =>
  columnOf(installer, `select 'ran as ' || ran_as from ${ITS_TABLE} where objective = $1`, [objective]);

export function thePathThroughATemporaryTable(step: Step): void {
  step(`C.5 the path, refused: ${THE_DEFINER}, a definer trigger function the installer makes in public after the chain, is born closed; os_engine, refused a direct INSERT into ${ITS_TABLE} (42501), makes a temporary table of its own and binds ${AN_INVOKER_TRIGGER_FUNCTION} to it as a BEFORE UPDATE trigger — both allowed — and is refused the same trigger with ${THE_DEFINER}: 42501 permission denied for function; it inserts one row and updates it all the same, and the installer sees no row written. The control: EXECUTE granted to PUBLIC, the same binding on the same connection is allowed and the update runs the function as its owner — one row, ran as postgres; all of it dropped`, 2 * LOOK_MS, async () => {
    // Letters, digits and spaces: it is written into a statement as it is.
    const objective = `sep a1 ${randomBytes(8).toString("hex")}`;
    const trigger = (name: string): string => `create trigger ${name} before update on sep_a1 for each row execute function ${THE_DEFINER}`;
    await asTheInstaller(...PLANTED);
    try {
      const path = await asLogin(loginConnectionString("os_engine"), async (engine) => {
        expect(await whoIs(engine)).toBe("os_engine os_engine");
        // The control, on the same connection: the form that touches no row, in a transaction rolled back.
        expect(await answersTo(engine, [FORMS.insert(ITS_TABLE)])).toEqual(["42501 permission denied for table sep_a1_written"]);
        const answers: string[] = [];
        // Each a statement of its own, nothing rolled back: were the trigger made, the update would write the row for the installer to see.
        for (const statement of [
          "create temporary table sep_a1 (id integer, objective text)",
          `create trigger sep_a1_permitted before update on sep_a1 for each row execute function ${AN_INVOKER_TRIGGER_FUNCTION}`,
          "drop trigger sep_a1_permitted on sep_a1",
          trigger("sep_a1_refused"),
          `insert into sep_a1 values (1, '${objective}')`,
          "update sep_a1 set id = 2",
        ]) answers.push(await answerOnItsOwn(engine, statement));
        const refused = await onTheInstance((installer) => written(installer, objective));
        await asTheInstaller(`grant execute on function ${THE_DEFINER} to public`);
        for (const statement of [trigger("sep_a1_allowed"), "update sep_a1 set id = 3", "drop table sep_a1"]) answers.push(await answerOnItsOwn(engine, statement));
        return { answers, refused, allowed: await onTheInstance((installer) => written(installer, objective)) };
      });
      // One expectation: a path that is open while it should be closed says so by the trigger's answer and by what it wrote, together.
      expect(path).toEqual({
        answers: [ALLOWED, ALLOWED, ALLOWED, "42501 permission denied for function public.sep_a1_writes", ALLOWED, ALLOWED, ALLOWED, ALLOWED, ALLOWED],
        refused: [],
        allowed: ["ran as postgres"],
      });
    } finally {
      await asTheInstaller(...REMOVED);
    }
  });
}

export function theOtherDatabases(step: Step): void {
  step("the cluster's other databases, each login: in _supabase it may use the schema public alone — not _analytics, not _supavisor — may create in none, and holds no privilege on any relation or function; template1 gives no more; template0 takes no connection (55000) — and the same question in the bench's own database names what PUBLIC holds there", 2 * LOOK_MS, async () => {
    for (const role of THE_FOUR) {
      // The instrument is seen to name a held privilege where there is one — a function and a table of net, PUBLIC's both.
      const { held } = await foundIn("postgres", role);
      expect(held, role).toEqual(expect.arrayContaining(["function net.wake()", "relation net.http_request_queue"]));
      expect(await foundIn("_supabase", role), role).toEqual({
        schemas: ["_analytics usage=false create=false", "_supavisor usage=false create=false", "public usage=true create=false"],
        held: [],
      });
      expect(await foundIn("template1", role), role).toEqual({ schemas: ["public usage=true create=false"], held: [] });
      expect(await howRefusedIn("template0", role), role).toBe("server 55000");
    }
  });
}
