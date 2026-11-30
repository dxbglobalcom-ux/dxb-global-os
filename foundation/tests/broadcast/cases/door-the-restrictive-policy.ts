import { randomUUID } from "node:crypto";
import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { THE_THREE_POLICIES, aRightRow, aRightRowAsWritten, answerKeepingWhatItDid, become, messagesOn, theMessages, thePoliciesByName, writtenBetween } from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.6, the restrictive policy's own case (§9, B2): os_broadcast_send lets the row os.broadcast
// writes in; os_broadcast_send_only lets nothing else in, whatever policy is added beside them later. All of it is the
// installer's session, in one transaction that is rolled back: another session would not see the policies changed.
// Each row tried is the right row but for one thing, so the one policy that refuses it refuses it for that thing.

const [A_TOPIC_OF_OS, A_FOREIGN_TOPIC] = ["os:t1-restrictive", "other:t1-restrictive"];

/** A row on a topic of another prefix, right in everything but its topic. */
const A_FOREIGN_ROWS_ID = randomUUID();
const A_FOREIGN_ROW = aRightRow(A_FOREIGN_ROWS_ID, A_TOPIC_OF_OS, { topic: `'${A_FOREIGN_TOPIC}'` });

/** A row on a topic of os, right in everything but its payload — a scalar: one of the terms the second audit added. */
const A_SCALAR_ROWS_ID = randomUUID();
const A_SCALAR_ROW = aRightRow(A_SCALAR_ROWS_ID, A_TOPIC_OF_OS, { payload: `'"t1.6 a scalar"'` });

/** The policy a later hand might add beside the three: any role may insert any row. */
const A_WIDE_POLICY_ADDED = "create policy t1_wide on realtime.messages for insert to public with check (true)";

/** The server's refusal by a restrictive policy, word for word: it names the policy that refused. */
const REFUSED_BY_THE_RESTRICTIVE_POLICY = '42501 new row violates row-level security policy "os_broadcast_send_only" for table "messages"';

/**
 * With the wide policy added beside the three, `row` is refused to os_owner by os_broadcast_send_only and nothing is
 * written on `topic`; with that policy dropped as well the same row goes in, and is the one row written there,
 * `asWritten`. The transaction rolled back, the three policies stand and no row stays.
 */
async function expectHeldByTheRestrictivePolicyAlone(row: string, topic: string, asWritten: unknown): Promise<void> {
  const before = await theMessages();
  const inside = await onTheInstance((installer) =>
    rolledBack(installer, async () => {
      await installer.query(A_WIDE_POLICY_ADDED);
      await become(installer, "os_owner");
      expect(await answerKeepingWhatItDid(installer, row)).toBe(REFUSED_BY_THE_RESTRICTIVE_POLICY);
      await installer.query("reset role");
      expect(writtenBetween(before, await messagesOn(installer), topic)).toEqual([]);

      // The instrument is seen to say yes: the wide policy does let the row in, once nothing restricts.
      await installer.query("drop policy os_broadcast_send_only on realtime.messages");
      await become(installer, "os_owner");
      expect(await answerKeepingWhatItDid(installer, row)).toBe(ALLOWED);
      await installer.query("reset role");
      return messagesOn(installer);
    }),
  );
  expect(writtenBetween(before, inside, topic)).toEqual([asWritten]);
  expect(await thePoliciesByName()).toEqual(THE_THREE_POLICIES);
  expect(writtenBetween(before, await theMessages(), topic)).toEqual([]);
}

export function doorTheRestrictivePolicy(aCase: Step): void {
  aCase("T1.6 the restrictive policy is what holds: with a policy `for insert to public with check (true)` added beside the three, an other: row — right in everything but its topic — is still refused to os_owner — 42501, by os_broadcast_send_only, nothing written; with os_broadcast_send_only dropped as well, the same row goes in; the transaction rolled back, the three policies stand and no row stays", LOOK_MS, async () => {
    await expectHeldByTheRestrictivePolicyAlone(A_FOREIGN_ROW, A_FOREIGN_TOPIC, aRightRowAsWritten(A_FOREIGN_ROWS_ID, A_FOREIGN_TOPIC));
  });

  aCase("T1.6 the restrictive policy holds the payload's kind too: beside the same wide policy, a row on an os: topic — right in everything but its payload, a scalar — is refused to os_owner — 42501, by os_broadcast_send_only, nothing written; with os_broadcast_send_only dropped as well, the same row goes in; the transaction rolled back, the three policies stand and no row stays", LOOK_MS, async () => {
    await expectHeldByTheRestrictivePolicyAlone(A_SCALAR_ROW, A_TOPIC_OF_OS, aRightRowAsWritten(A_SCALAR_ROWS_ID, A_TOPIC_OF_OS, "t1.6 a scalar"));
  });
}
