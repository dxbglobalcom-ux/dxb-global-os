import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { OS_WAKE, PG_NOTIFY_REFUSED, callPgNotify, notify, whoMayCallPgNotify, withAListener, withPgNotifyTakenFromPublic } from "../fixtures/delivery-listeners.ts";
import { aMark } from "../fixtures/delivery-senders.ts";

// Piece 9's SPEC §5 T2 item 6: the wake. A wake is the statement NOTIFY on os_wake (SPEC §8), not the function
// pg_notify(): PUBLIC holds EXECUTE on that function on a fresh instance, and a platform may take it from PUBLIC. What
// is shown is that the statement is heard either way, and the function only while PUBLIC holds it. Nothing here rests
// on the chain's fifth file: the case is green without it.

export function deliveryWakeByNotify(aCase: Step): void {
  aCase("T2.6 with PUBLIC's EXECUTE on pg_notify() taken away by the superuser, as on a platform closed to PUBLIC: before, os_engine's pg_notify('os_wake') is heard; while it is taken away, NOTIFY os_wake from os_engine's session is still heard, its pg_notify() is refused (42501) and nothing of it is heard — a NOTIFY after it is; the superuser gives the EXECUTE back, and pg_notify() is heard again", LOOK_MS, () =>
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
