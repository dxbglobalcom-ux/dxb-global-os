import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import {
  DOOR,
  REFUSED_BY_ROW_SECURITY,
  THE_THREE_POLICIES,
  aPrivateBroadcast,
  answerKeepingWhatItDid,
  become,
  messagesOn,
  sending,
  sendingByThePlatform,
  theMessages,
  thePoliciesByName,
  writtenBetween,
} from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.7 (§5's item 8): a row that is refused is a failure of os.broadcast, and a warning of the
// platform's sender (§3.4, §4.2). All of it is the installer's session, in one transaction that is rolled back:
// another session would not see the policies gone. The trial door is called as os_owner, whose door it is;
// realtime.send as authenticated — a role that reaches it, holds INSERT on the table and has no policy to insert by.

const [TOPIC, EVENT, PAYLOAD] = ["os:t1-loud", "look", '{"mark":"t1.7"}'] as const;

const THE_TWO_SEND_POLICIES_DROPPED = "drop policy os_broadcast_send on realtime.messages; drop policy os_broadcast_send_only on realtime.messages";

export function doorLoudWhereThePlatformIsSilent(aCase: Step): void {
  aCase("T1.7 the door is loud where the platform is silent: while the two send policies stand the trial door writes its row; with both dropped, in a transaction rolled back, the door fails with 42501 by row security and writes nothing, while realtime.send for a row the policies refuse — said as authenticated — returns without error, says a warning and writes nothing", LOOK_MS, async () => {
    const before = await theMessages();
    const inside = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        const warnings: string[] = [];
        installer.on("notice", (notice) => warnings.push(`${notice.severity} ${notice.message}`));
        // The control: with the policies standing the door is not refused, and its row is seen below.
        await become(installer, "os_owner");
        await installer.query(sending(DOOR, TOPIC, EVENT, PAYLOAD));
        await installer.query("reset role");
        expect(warnings).toEqual([]);

        await installer.query(THE_TWO_SEND_POLICIES_DROPPED);
        await become(installer, "os_owner");
        expect(await answerKeepingWhatItDid(installer, sending(DOOR, TOPIC, EVENT, PAYLOAD))).toBe(REFUSED_BY_ROW_SECURITY);
        await become(installer, "authenticated");
        expect(await answerKeepingWhatItDid(installer, sendingByThePlatform(TOPIC, EVENT, PAYLOAD))).toBe(ALLOWED);
        await installer.query("reset role");
        expect(warnings).toEqual([expect.stringMatching(/^WARNING .*new row violates row-level security policy for table "messages"/)]);
        return messagesOn(installer);
      }),
    );
    // What stands in the transaction is the control's one row: neither the door that failed nor the sender that returned wrote.
    const written = writtenBetween(before, inside, TOPIC);
    expect(written).toEqual([aPrivateBroadcast(TOPIC, EVENT, { mark: "t1.7", id: written[0]?.id })]);
    expect(await thePoliciesByName()).toEqual(THE_THREE_POLICIES);
    expect(writtenBetween(before, await theMessages(), TOPIC)).toEqual([]);
  });
}
