import { randomBytes } from "node:crypto";
import type { Client } from "pg";
import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { CLOSED_DEFINERS } from "../fixtures/attempts-cells.ts";
import { ALLOWED, FORMS, answerOnItsOwn, answersTo, whoIs } from "../fixtures/attempts-forms.ts";
import { foundIn, howRefusedIn } from "../fixtures/attempts-other-databases.ts";

// Piece 7's SPEC §10.1, the attempts the audits added. A1: the twenty definer trigger functions ran for a login that
// bound one to a temporary table of its own — as its owner, the installer (§9.3) — until the chain's third file took
// PUBLIC's EXECUTE on them: piece 7b's SPEC §5 T2.3 holds the same path refused, where the trigger is made. B4: what a
// login of the new side finds in the cluster's other databases (§9.4b).

/** The trigger function the path went through: it writes a row of the old system's approvals. */
const THE_BRIDGE = "public.fn_task_awaiting_approval_bridge()";

// A trigger function of the old application that runs as its caller and that PUBLIC may execute: the same statement
// form with it is the permitted one the refusal is counted after. It is dropped before a row is written, so it never fires.
const AN_INVOKER_TRIGGER_FUNCTION = "public.fn_chat_touch_session()";

// What the path wrote while it was open, by the objective the test gave it: the row in the old system's table, and the
// broadcast the old system's own trigger on that table sent of it — a row of the platform's realtime.messages.
const THE_ROW = "select status || ' ' || risk_class || ' ' || action_type from public.approvals where payload->>'objective' = $1";
const ITS_BROADCAST = "select topic || ' ' || event from realtime.messages where payload->'record'->'payload'->>'objective' = $1";
const written = (installer: Client, objective: string): Promise<string[][]> =>
  Promise.all([columnOf(installer, THE_ROW, [objective]), columnOf(installer, ITS_BROADCAST, [objective])]);

async function removeWhatWasWritten(installer: Client, objective: string): Promise<void> {
  await installer.query("delete from public.approvals where payload->>'objective' = $1", [objective]);
  await installer.query("delete from realtime.messages where payload->'record'->'payload'->>'objective' = $1", [objective]);
}

export function thePathThroughATemporaryTable(step: Step): void {
  step(`C.5 the path, refused: os_engine, refused a direct INSERT into public.approvals (42501), makes a temporary table of its own and binds ${AN_INVOKER_TRIGGER_FUNCTION} to it as a BEFORE UPDATE trigger — both allowed — and is refused the same trigger with ${THE_BRIDGE}: 42501 permission denied for function; it inserts one row and updates it all the same, and the installer sees no row with the objective the test wrote in public.approvals and none in realtime.messages`, 2 * LOOK_MS, async () => {
    // Letters, digits and spaces: it is written into a statement as it is.
    const objective = `sep a1 ${randomBytes(8).toString("hex")}`;
    const trigger = (name: string, executing: string): string => `create trigger ${name} before update on sep_a1 for each row execute function ${executing}`;
    try {
      const path = await asLogin(loginConnectionString("os_engine"), async (engine) => {
        expect(await whoIs(engine)).toBe("os_engine os_engine");
        // The control, on the same connection: the form that touches no row, in a transaction rolled back.
        expect(await answersTo(engine, [FORMS.insert("public.approvals")])).toEqual(["42501 permission denied for table approvals"]);
        const answers: string[] = [];
        // Each a statement of its own, nothing rolled back: were the trigger made, the update would write the old system's row for the installer to see.
        for (const statement of [
          "create temporary table sep_a1 (id uuid, status text, objective text, result jsonb, approval_class text, department text)",
          trigger("sep_a1_permitted", AN_INVOKER_TRIGGER_FUNCTION),
          "drop trigger sep_a1_permitted on sep_a1",
          trigger("sep_a1_bridge", THE_BRIDGE),
          `insert into sep_a1 values (null, 'new', '${objective}', '{}', 'money_out', 'none')`,
          "update sep_a1 set status = 'awaiting_approval'",
          "drop table sep_a1",
        ]) answers.push(await answerOnItsOwn(engine, statement));
        return answers;
      });
      const seen = await onTheInstance((installer) => written(installer, objective));
      // One expectation: a path that is open again says so by the trigger's answer and by what it wrote, together.
      expect({ path, seen }).toEqual({
        path: [ALLOWED, ALLOWED, ALLOWED, "42501 permission denied for function public.fn_task_awaiting_approval_bridge", ALLOWED, ALLOWED, ALLOWED],
        seen: [[], []],
      });
    } finally {
      // Nothing to remove while the path is refused; a run in which it is not must leave the old system's tables as it found them.
      await onTheInstance((installer) => removeWhatWasWritten(installer, objective));
    }
    expect(await onTheInstance((installer) => written(installer, objective))).toEqual([[], []]);
  });
}

export function theOtherDatabases(step: Step): void {
  step("the cluster's other databases, each login: in _supabase it may use the schema public alone — not _analytics, not _supavisor — may create in none, and holds no privilege on any relation or function; template1 gives no more; template0 takes no connection (55000) — and the same question in the bench's own database names what PUBLIC holds there, no definer function of the old application among it", 2 * LOOK_MS, async () => {
    for (const role of THE_FOUR) {
      // The instrument is seen to name a held privilege where there is one — an invoker function of the old application
      // and a table of net, PUBLIC's both — and no definer function of the old application: the chain closed them (piece 7b).
      const { held } = await foundIn("postgres", role);
      expect(held, role).toEqual(expect.arrayContaining(["function public.fn_risk_rank(text)", "relation net.http_request_queue"]));
      expect(held.filter((one) => CLOSED_DEFINERS.some((closed) => one === `function ${closed}`)), role).toEqual([]);
      expect(await foundIn("_supabase", role), role).toEqual({
        schemas: ["_analytics usage=false create=false", "_supavisor usage=false create=false", "public usage=true create=false"],
        held: [],
      });
      expect(await foundIn("template1", role), role).toEqual({ schemas: ["public usage=true create=false"], held: [] });
      expect(await howRefusedIn("template0", role), role).toBe("server 55000");
    }
  });
}
