import { randomBytes } from "node:crypto";
import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { rolledBack } from "../fixtures/attempts-forms.ts";
import { type Outside, asOutside, roleOf } from "../fixtures/attempts-outside.ts";

// Piece 7b's SPEC §5 T2.6 (§3 fact 6): the old system still works after the chain's third file. Its runtime's three
// roles come in as they really do — through authenticator, over TCP — and are answered by the two definer functions
// that are no trigger functions exactly as before the file; and a write of service_role's still fires the definer
// trigger functions the file closed to PUBLIC. What that write leaves in the old system's tables, and the broadcast in
// the platform's, the case removes and sees gone.

const SERVICE_ROLE: Outside = { login: "authenticator", as: "service_role" };
const THE_OLD_RUNTIME: readonly Outside[] = [{ login: "authenticator", as: "anon" }, { login: "authenticator", as: "authenticated" }, SERVICE_ROLE];

// As measured before the file and after it (`m6b-before.out`, `m6b-after.out` — the same lines): no actor for a role
// that carries no token, `system` for service_role; a key no setting has answers the default it was called with.
const AS_MEASURED = ["anon: actor=null setting=42", "authenticated: actor=null setting=42", "service_role: actor=system setting=42"];

/** What the two answer each role of the old runtime, in a read-only transaction: `<role>: actor=<…> setting=<…>`. A refused call fails the case by the server's own error. */
async function theTwoAnswered(): Promise<string[]> {
  const said: string[] = [];
  for (const who of THE_OLD_RUNTIME) {
    said.push(
      await asOutside(who, (client) =>
        rolledBack(
          client,
          async () => `${roleOf(who)}: actor=${String(await valueOf(client, "select public.fn_org_actor()"))} setting=${String(await valueOf(client, "select public.fn_setting_numeric('no.such.key', 42)"))}`,
          "begin transaction read only",
        ),
      ),
    );
  }
  return said;
}

/** Asked twice by the module — before the chain's third file and after it, `when` saying which — and held to the same answers both times. */
export function theTwoAnswerTheOldRuntime(step: Step, when: string): void {
  step(`${when}: fn_org_actor() and fn_setting_numeric('no.such.key', 42) answer anon (no actor, 42), authenticated (no actor, 42) and service_role (system, 42), each through authenticator`, LOOK_MS, async () => {
    expect(await theTwoAnswered()).toEqual(AS_MEASURED);
  });
}

// The write `m6a.mts` measured: a violation of a policy the old chain seeds, at the gate that needs no run.
const A_VIOLATION = "insert into public.hook_violations (policy_id, gate, detail, action_taken) values ('const.halal_screen', 'pre', $1, 'escalated')";

// What the write leaves, by the detail the test gave it: its own row; the alert fn_hook_violation_alert() made of it,
// whose probable cause is the detail; and the broadcast fn_alerts_broadcast() sent of that alert, which carries the
// alert's id and nothing of the detail — so it is asked for by the ids read while the alert stood.
const ITS_ROW = "select gate || ' ' || action_taken from public.hook_violations where detail = $1";
const ITS_ALERT = "select level || ' ' || source from public.alerts where probable_cause = $1";
const ITS_ALERTS_IDS = "select id::text from public.alerts where probable_cause = $1";
const THEIR_BROADCASTS = "select topic || ' ' || event from realtime.messages where payload->'entity'->>'id' = any($1::text[])";

const leftBy = async (installer: Client, detail: string, alertIds: readonly string[]): Promise<string[][]> => [
  await columnOf(installer, ITS_ROW, [detail]),
  await columnOf(installer, ITS_ALERT, [detail]),
  await columnOf(installer, THEIR_BROADCASTS, [[...alertIds]]),
];

/**
 * The broadcast first, while its alert still says whose it is; then the alert; the violation last, so that its own
 * delete trigger finds no alert left to resolve and sends nothing more.
 */
async function removeWhatWasLeft(installer: Client, detail: string): Promise<void> {
  await installer.query("delete from realtime.messages where payload->'entity'->>'id' in (select id::text from public.alerts where probable_cause = $1)", [detail]);
  await installer.query("delete from public.alerts where probable_cause = $1", [detail]);
  await installer.query("delete from public.hook_violations where detail = $1", [detail]);
}

export function aWriteStillFiresTheClosedTriggers(step: Step): void {
  step("T2.6 as service_role, through authenticator: an INSERT into public.hook_violations leaves its row, its alert — high, from the hook — and the alert's broadcast on dxb:alerts, by two definer trigger functions the chain closed to PUBLIC; the installer removes the three and sees them gone", 2 * LOOK_MS, async () => {
    const detail = `sep 7b ${randomBytes(8).toString("hex")}`;
    let alertIds: string[] = [];
    try {
      await asOutside(SERVICE_ROLE, async (service) => {
        await service.query(A_VIOLATION, [detail]);
      });
      alertIds = await onTheInstance((installer) => columnOf(installer, ITS_ALERTS_IDS, [detail]));
      expect(await onTheInstance((installer) => leftBy(installer, detail, alertIds))).toEqual([["pre escalated"], ["high hook"], ["dxb:alerts alert.raised"]]);
    } finally {
      await onTheInstance((installer) => removeWhatWasLeft(installer, detail));
    }
    expect(await onTheInstance((installer) => leftBy(installer, detail, alertIds))).toEqual([[], [], []]);
  });
}
