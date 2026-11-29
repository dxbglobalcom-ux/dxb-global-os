import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import {
  DXB_OPS_LIVE,
  OS_WAKE,
  PG_NOTIFY_REFUSED,
  aDecisionIsLogged,
  callPgNotify,
  decisionsAndReceipts,
  envelopeOf,
  notify,
  theDecisionIsTakenBack,
  whoMayCallPgNotify,
  withAListener,
  withPgNotifyTakenFromPublic,
} from "../fixtures/delivery-listeners.ts";
import { aMark } from "../fixtures/delivery-senders.ts";

// Piece 9's SPEC §5 T2 item 6: the two NOTIFY channels. NOTIFY has no wall (§3 fact 9) — the channels are apart by
// their names only, and that is what is shown: each listener hears its own and only its own. "Only its own" is not a
// silence either: after the other channel's notification each listener hears a closing one of its own, so it was
// listening throughout. Nothing here rests on the chain's fifth file: these cases are green without it.

export function deliveryWakeAndOpsLive(aCase: Step): void {
  aCase("T2.6 os_wake and dxb_ops_live do not meet: os_executor listens on os_wake and os_intake on dxb_ops_live, each on its own session; the old system's own trigger sends one — fired by one statement of the installer's, a row of public.decision_log — and os_engine sends the other with NOTIFY; each listener hears its own, then a closing notification of its own, and nothing else; the row and its receipt are taken back", LOOK_MS, () =>
    withAListener("os_executor", OS_WAKE, (wake) =>
      withAListener("os_intake", DXB_OPS_LIVE, (opsLive) =>
        asItself("os_engine", (engine) =>
          onTheInstance(async (installer) => {
            // The old trigger turns any failure of its own into a warning and returns: kept, to say why nothing was heard.
            const warnings: string[] = [];
            installer.on("notice", (notice) => warnings.push(String(notice.message)));
            const stoodBefore = await decisionsAndReceipts(installer);
            const [theOld, theNew, closingWake, closingOpsLive] = [aMark(), aMark(), aMark(), aMark()];
            let decision: string | undefined;
            let envelope: ReturnType<typeof envelopeOf> = {};
            try {
              decision = await aDecisionIsLogged(installer, theOld);
              const heardOld = await opsLive.hearing(theOld);
              expect(heardOld, `the old trigger's notification was not heard; the installer was warned: ${JSON.stringify(warnings)}`).toBeDefined();
              envelope = envelopeOf(heardOld);
              expect(envelope).toMatchObject({ type: "decision.logged", actor: theOld });

              expect(await notify(engine, OS_WAKE, theNew)).toBe(ALLOWED);
              expect(await wake.hearing(theNew)).toBeDefined();

              expect(await notify(engine, OS_WAKE, closingWake)).toBe(ALLOWED);
              expect(await notify(installer, DXB_OPS_LIVE, closingOpsLive)).toBe(ALLOWED);
              expect(await wake.hearing(closingWake)).toBeDefined();
              expect(await opsLive.hearing(closingOpsLive)).toBeDefined();
            } finally {
              await theDecisionIsTakenBack(installer, decision, envelope.event_id);
            }
            expect(wake.heard).toEqual([
              { channel: OS_WAKE, payload: theNew },
              { channel: OS_WAKE, payload: closingWake },
            ]);
            expect(opsLive.heard).toEqual([
              { channel: DXB_OPS_LIVE, payload: expect.stringContaining(theOld) },
              { channel: DXB_OPS_LIVE, payload: closingOpsLive },
            ]);
            expect(await decisionsAndReceipts(installer)).toBe(stoodBefore);
          }),
        ),
      ),
    ),
  );

  aCase("T2.6 with PUBLIC's EXECUTE on pg_notify() taken away by the superuser, as on the company: before, os_engine's pg_notify('os_wake') is heard; while it is taken away, NOTIFY os_wake from os_engine's session is still heard, its pg_notify() is refused (42501) and nothing of it is heard — a NOTIFY after it is; the superuser gives the EXECUTE back, and pg_notify() is heard again", LOOK_MS, () =>
    withAListener("os_executor", OS_WAKE, (wake) =>
      asItself("os_engine", (engine) =>
        onTheInstance(async (installer) => {
          const [before, byTheStatement, byTheFunction, afterTheRefusal, givenBack] = [aMark(), aMark(), aMark(), aMark(), aMark()];
          expect(await whoMayCallPgNotify(installer)).toEqual(["public true", "os_engine true"]);
          expect(await callPgNotify(engine, OS_WAKE, before)).toBe(ALLOWED);
          expect(await wake.hearing(before)).toBeDefined();

          await withPgNotifyTakenFromPublic(async () => {
            expect(await whoMayCallPgNotify(installer)).toEqual(["public false", "os_engine false"]);
            expect(await notify(engine, OS_WAKE, byTheStatement)).toBe(ALLOWED);
            expect(await wake.hearing(byTheStatement)).toBeDefined();
            expect(await callPgNotify(engine, OS_WAKE, byTheFunction)).toBe(PG_NOTIFY_REFUSED);
            expect(await notify(engine, OS_WAKE, afterTheRefusal)).toBe(ALLOWED);
            expect(await wake.hearing(afterTheRefusal)).toBeDefined();
          });

          expect(await whoMayCallPgNotify(installer)).toEqual(["public true", "os_engine true"]);
          expect(await callPgNotify(engine, OS_WAKE, givenBack)).toBe(ALLOWED);
          expect(await wake.hearing(givenBack)).toBeDefined();
          expect(wake.heard).toEqual([before, byTheStatement, afterTheRefusal, givenBack].map((payload) => ({ channel: OS_WAKE, payload })));
        }),
      ),
    ),
  );
}
