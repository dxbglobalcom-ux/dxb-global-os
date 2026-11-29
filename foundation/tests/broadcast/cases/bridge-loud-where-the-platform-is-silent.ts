import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerTo, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { DOOR, REFUSED_BY_ROW_SECURITY, become, messagesOn, sending, sendingByThePlatform, theMessages, writtenBetween } from "../fixtures/the-bridge.ts";

// Piece 9's SPEC §5 T1.8: a row that is refused is a failure of the bridge, and a warning of the platform's sender
// (§3.4, §4.2). All of it is the installer's session, in one transaction that is rolled back: another session would
// not see the policy gone. The door is called as os_owner, whose door it is; realtime.send as os_broadcaster — the one
// role of ours that reaches it — so both meet the same refusal of the same row.

const [TOPIC, EVENT, PAYLOAD] = ["os:t1-loud", "look", '{"mark":"t1.8"}'] as const;

const THE_POLICY_STANDS = "select policyname::text from pg_catalog.pg_policies where schemaname = 'realtime' and tablename = 'messages' and policyname = 'os_broadcast_send'";

export function bridgeLoudWhereThePlatformIsSilent(aCase: Step): void {
  aCase("T1.8 the bridge is loud where the platform is silent: while os_broadcast_send stands the door and realtime.send each write their row; with the policy dropped, in a transaction rolled back, the door fails with 42501 by row security, and realtime.send for the same row returns without error, says a warning and writes nothing", LOOK_MS, async () => {
    const before = await theMessages();
    await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        const warnings: string[] = [];
        installer.on("notice", (notice) => warnings.push(`${notice.severity} ${notice.message}`));
        // The control: with the policy standing neither of the two is refused, and each row is seen.
        await become(installer, "os_owner");
        await installer.query(sending(DOOR, TOPIC, EVENT, PAYLOAD));
        await become(installer, "os_broadcaster");
        await installer.query(sendingByThePlatform(TOPIC, EVENT, PAYLOAD));
        await installer.query("reset role");
        const whileItStood = await messagesOn(installer);
        expect(writtenBetween(before, whileItStood).map((message) => message.topic)).toEqual([TOPIC, TOPIC]);
        expect(warnings).toEqual([]);

        await installer.query("drop policy os_broadcast_send on realtime.messages");
        await become(installer, "os_owner");
        expect(await answerTo(installer, sending(DOOR, TOPIC, EVENT, PAYLOAD))).toBe(REFUSED_BY_ROW_SECURITY);
        await become(installer, "os_broadcaster");
        // Not in a savepoint: what it wrote, if anything, would stay to be counted.
        await installer.query(sendingByThePlatform(TOPIC, EVENT, PAYLOAD));
        await installer.query("reset role");
        expect(await messagesOn(installer)).toEqual(whileItStood);
        expect(warnings).toEqual([expect.stringMatching(/^WARNING .*new row violates row-level security policy for table "messages"/)]);
      }),
    );
    expect(await onTheInstance((installer) => columnOf(installer, THE_POLICY_STANDS))).toEqual(["os_broadcast_send"]);
    expect(await theMessages()).toEqual(before);
  });
}
