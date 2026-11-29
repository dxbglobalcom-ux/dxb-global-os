import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { THE_FOUR_POLICIES, VIEW, aPrivateBroadcast, aRowInto, answerKeepingWhatItDid, become, messagesOn, theMessages, thePoliciesByName, writtenBetween } from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.6, the restrictive policy's own case (§9, B2): os_broadcast_send lets a private os: broadcast
// in; os_broadcast_send_only lets nothing else in, whatever policy is added beside them later. All of it is the
// installer's session, in one transaction that is rolled back: another session would not see the policies changed.

const TOPIC = "dxb:t1-restrictive";

/** A row of the old system's kind: every policy of os refuses it, and a policy that lets anything in would take it. */
const A_DXB_ROW = aRowInto(VIEW, `'${TOPIC}', 'broadcast', true, 'look', '{"mark":"t1.6 restrictive"}'`);

/** The policy a later hand might add beside the three: any role may insert any row. */
const A_WIDE_POLICY_ADDED = "create policy t1_wide on realtime.messages for insert to public with check (true)";

/** The server's refusal by a restrictive policy, word for word: it names the policy that refused. */
const REFUSED_BY_THE_RESTRICTIVE_POLICY = '42501 new row violates row-level security policy "os_broadcast_send_only" for table "messages"';

export function doorTheRestrictivePolicy(aCase: Step): void {
  aCase("T1.6 the restrictive policy is what holds: with a policy `for insert to public with check (true)` added beside the three, a dxb: row is still refused to os_owner — 42501, by os_broadcast_send_only, nothing written; with os_broadcast_send_only dropped as well, the same row goes in; the transaction rolled back, the four policies stand and no row stays", LOOK_MS, async () => {
    const before = await theMessages();
    const inside = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        await installer.query(A_WIDE_POLICY_ADDED);
        await become(installer, "os_owner");
        expect(await answerKeepingWhatItDid(installer, A_DXB_ROW)).toBe(REFUSED_BY_THE_RESTRICTIVE_POLICY);
        await installer.query("reset role");
        expect(writtenBetween(before, await messagesOn(installer), TOPIC)).toEqual([]);

        // The instrument is seen to say yes: the wide policy does let the row in, once nothing restricts.
        await installer.query("drop policy os_broadcast_send_only on realtime.messages");
        await become(installer, "os_owner");
        expect(await answerKeepingWhatItDid(installer, A_DXB_ROW)).toBe(ALLOWED);
        await installer.query("reset role");
        return messagesOn(installer);
      }),
    );
    expect(writtenBetween(before, inside, TOPIC)).toEqual([aPrivateBroadcast(TOPIC, "look", { mark: "t1.6 restrictive" })]);
    expect(await thePoliciesByName()).toEqual(THE_FOUR_POLICIES);
    expect(writtenBetween(before, await theMessages(), TOPIC)).toEqual([]);
  });
}
