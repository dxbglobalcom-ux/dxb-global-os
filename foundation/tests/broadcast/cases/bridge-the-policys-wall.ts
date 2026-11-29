import type { Client } from "pg";
import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerTo, refusedAtTheSchema, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { REFUSED_BY_ROW_SECURITY, aPrivateBroadcast, become, expectAnsweredAsWritten, messagesOn, theMessages, writtenBetween, type Attempt, type Message } from "../fixtures/the-bridge.ts";

// Piece 9's SPEC §5 T1.6: the second saying of what may be written (§4.2) — the policy, tried without the bridge. The
// writer is os_broadcaster itself: the installer's session set to it, in one transaction that is rolled back. Each
// refused row is an INSERT of its own in a savepoint and breaks one of the policy's rules and no other.

const row = (columns: string, values: string): string => `insert into realtime.messages (${columns}) values (${values})`;

const WHAT_A_SENDER_GIVES = "topic, extension, private, event, payload";

const OUTSIDE_THE_POLICY: readonly Attempt[] = [
  ["a dxb: topic", row(WHAT_A_SENDER_GIVES, "'dxb:x', 'broadcast', true, 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
  ["os: with nothing after it", row(WHAT_A_SENDER_GIVES, "'os:', 'broadcast', true, 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
  ["private false", row(WHAT_A_SENDER_GIVES, "'os:x', 'broadcast', false, 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
  ["private NULL", row(WHAT_A_SENDER_GIVES, "'os:x', 'broadcast', null, 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
  ["private left out", row("topic, extension, event, payload", "'os:x', 'broadcast', 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
  ["another extension", row(WHAT_A_SENDER_GIVES, "'os:x', 'presence', true, 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
];

/** The one shape the policy lets in: a private broadcast on os: and one character. */
const INSIDE_THE_POLICY = row(WHAT_A_SENDER_GIVES, `'os:x', 'broadcast', true, 'look', '{"mark":"t1.6"}'`);
const AS_IT_IS_WRITTEN = aPrivateBroadcast("os:x", "look", { mark: "t1.6" });

/** The server's refusal at the table itself, word for word: what a role with no DELETE on it meets. */
const REFUSED_AT_THE_TABLE = "42501 permission denied for table messages";

const MAKING_IN_THE_BRIDGES_SCHEMA = ["create table os_broadcast.t1_made (n integer)", "create function os_broadcast.t1_made() returns integer language sql as $f$ select 1 $f$"];

/**
 * `work` as os_broadcaster on the installer's session, in a transaction rolled back, once the role has written the
 * one row the policy lets in. Answers the table's rows as the installer reads them inside that transaction, after
 * the work: the role's own row is among them, and gone with the transaction.
 */
const asTheBroadcasterWithItsRow = (work: (broadcaster: Client) => Promise<void>): Promise<Message[]> =>
  onTheInstance((installer) =>
    rolledBack(installer, async () => {
      await become(installer, "os_broadcaster");
      await installer.query(INSIDE_THE_POLICY);
      await work(installer);
      await installer.query("reset role");
      return messagesOn(installer);
    }),
  );

export function bridgeThePolicysWall(aCase: Step): void {
  aCase("T1.6 behind the bridge the policy holds, as os_broadcaster itself: an insert of a dxb: topic, of os: with nothing after it, of private false, NULL and left out, and of another extension is each 42501 by row security; a private broadcast on os:x is taken; nothing of it stays", LOOK_MS, async () => {
    const before = await theMessages();
    const inside = await asTheBroadcasterWithItsRow(async (broadcaster) => {
      const answers: string[] = [];
      for (const [, statement] of OUTSIDE_THE_POLICY) answers.push(await answerTo(broadcaster, statement));
      expectAnsweredAsWritten(OUTSIDE_THE_POLICY, answers);
    });
    expect(writtenBetween(before, inside)).toEqual([AS_IT_IS_WRITTEN]);
    expect(await theMessages()).toEqual(before);
  });

  aCase("T1.6 os_broadcaster inserts and no more: of a table that holds its own row it sees no row, its UPDATE changes none, its DELETE is 42501 at the table, and create table and create function in os_broadcast are each 42501 at the schema", LOOK_MS, async () => {
    const before = await theMessages();
    const inside = await asTheBroadcasterWithItsRow(async (broadcaster) => {
      expect(await valueOf(broadcaster, "select count(*)::int from realtime.messages")).toBe(0);
      expect((await broadcaster.query("update realtime.messages set event = 'changed'")).rowCount).toBe(0);
      expect(await answerTo(broadcaster, "delete from realtime.messages")).toBe(REFUSED_AT_THE_TABLE);
      for (const statement of MAKING_IN_THE_BRIDGES_SCHEMA) expect(await answerTo(broadcaster, statement), statement).toBe(refusedAtTheSchema("os_broadcast"));
    });
    // The installer, in the same transaction, sees what the role could not: its row as written, and every earlier row as it stood.
    expect(writtenBetween(before, inside)).toEqual([AS_IT_IS_WRITTEN]);
    expect(inside.filter((message) => before.some((earlier) => earlier.id === message.id))).toEqual(before);
    expect(await theMessages()).toEqual(before);
  });
}
