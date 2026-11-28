import { randomBytes } from "node:crypto";
import type { Client } from "pg";
import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { asLogin, sqlstateOf } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { FORMS, answersTo, whoIs } from "../fixtures/attempts-forms.ts";
import { foundIn, howRefusedIn } from "../fixtures/attempts-other-databases.ts";

// Piece 7's SPEC §10.1, the attempts the audits added. A1: the twenty definer trigger functions refuse a direct call
// and run all the same — bound to a temporary table of the login's own, as its owner, the installer (§9.3). B4: what
// a login of the new side finds in the cluster's other databases (§9.4b).

/** The trigger function the path is shown through: it writes a row of the old system's approvals. */
const THE_BRIDGE = "public.fn_task_awaiting_approval_bridge()";

// What the path wrote, by the objective the test gave it: the row in the old system's table, and the broadcast the
// old system's own trigger on that table sent of it — a row of the platform's realtime.messages.
const THE_ROW = "select status || ' ' || risk_class || ' ' || action_type from public.approvals where payload->>'objective' = $1";
const ITS_BROADCAST = "select topic || ' ' || event from realtime.messages where payload->'record'->'payload'->>'objective' = $1";
const written = (installer: Client, objective: string): Promise<string[][]> =>
  Promise.all([columnOf(installer, THE_ROW, [objective]), columnOf(installer, ITS_BROADCAST, [objective])]);

async function removeWhatWasWritten(installer: Client, objective: string): Promise<void> {
  await installer.query("delete from public.approvals where payload->>'objective' = $1", [objective]);
  await installer.query("delete from realtime.messages where payload->'record'->'payload'->>'objective' = $1", [objective]);
}

export function thePathThroughATemporaryTable(step: Step): void {
  step(`C.5 OPEN on this bench — piece 7b turns it to "refused": os_engine, refused a direct INSERT into public.approvals (42501), binds ${THE_BRIDGE} to a temporary table of its own as a BEFORE UPDATE trigger, inserts one row and updates it; the installer then sees one pending, high row in public.approvals with the objective the test wrote, and its broadcast on dxb:approvals; it deletes both and sees none`, 2 * LOOK_MS, async () => {
    // Letters, digits and spaces: it is written into a statement as it is.
    const objective = `sep a1 ${randomBytes(8).toString("hex")}`;
    try {
      const path = await asLogin(loginConnectionString("os_engine"), async (engine) => {
        expect(await whoIs(engine)).toBe("os_engine os_engine");
        // The control, on the same connection: the form that touches no row, in a transaction rolled back.
        expect(await answersTo(engine, [FORMS.insert("public.approvals")])).toEqual(["42501 permission denied for table approvals"]);
        const answers: string[] = [];
        for (const statement of [
          "create temporary table sep_a1 (id uuid, status text, objective text, result jsonb, approval_class text, department text)",
          `create trigger sep_a1_bridge before update on sep_a1 for each row execute function ${THE_BRIDGE}`,
          `insert into sep_a1 values (null, 'new', '${objective}', '{}', 'money_out', 'none')`,
          "update sep_a1 set status = 'awaiting_approval'",
          "drop table sep_a1",
        ]) answers.push(await sqlstateOf(engine, statement));
        return answers;
      });
      expect(path).toEqual(["allowed", "allowed", "allowed", "allowed", "allowed"]);
      expect(await onTheInstance((installer) => written(installer, objective))).toEqual([["pending high task_completion"], ["dxb:approvals INSERT"]]);
    } finally {
      await onTheInstance((installer) => removeWhatWasWritten(installer, objective));
    }
    expect(await onTheInstance((installer) => written(installer, objective))).toEqual([[], []]);
  });
}

export function theOtherDatabases(step: Step): void {
  step("the cluster's other databases, each login: in _supabase it may use the schema public alone — not _analytics, not _supavisor — may create in none, and holds no privilege on any relation or function; template1 gives no more; template0 takes no connection (55000) — and the same question in the bench's own database names what PUBLIC holds there", 2 * LOOK_MS, async () => {
    for (const role of THE_FOUR) {
      // The instrument is seen to name a held privilege where there is one.
      expect((await foundIn("postgres", role)).held, role).toEqual(expect.arrayContaining(["function public.fn_org_actor()", "relation net.http_request_queue"]));
      expect(await foundIn("_supabase", role), role).toEqual({
        schemas: ["_analytics usage=false create=false", "_supavisor usage=false create=false", "public usage=true create=false"],
        held: [],
      });
      expect(await foundIn("template1", role), role).toEqual({ schemas: ["public usage=true create=false"], held: [] });
      expect(await howRefusedIn("template0", role), role).toBe("server 55000");
    }
  });
}
