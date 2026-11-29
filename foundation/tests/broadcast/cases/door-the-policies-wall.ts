import type { Client } from "pg";
import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { refusedAtTheSchema, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import {
  REFUSED_BY_ROW_SECURITY,
  VIEW,
  aPrivateBroadcast,
  aRowInto,
  answerKeepingWhatItDid,
  answersOnTheirOwn,
  asTheRole,
  become,
  expectAnsweredAsWritten,
  expectNothingWritten,
  messagesOn,
  sendingByThePlatform,
  stillStanding,
  theMessages,
  writtenBetween,
  type Attempt,
  type Message,
} from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.6, read through §9: the second saying of what may be written (§4.2) — the policies, tried
// without os.broadcast. The writer is os_owner itself: the installer's session set to it, writing through the view, in
// one transaction that is rolled back. Each refused row is an INSERT of its own and breaks one of the policies' rules
// and no other; what a rule that failed let in would stay in the transaction, and the installer reads it there. By the
// table's own name each statement is one of its own, in no transaction: what a wall that failed let through would stay.

const OUTSIDE_THE_POLICIES: readonly Attempt[] = [
  ["a dxb: topic", aRowInto(VIEW, "'dxb:x', 'broadcast', true, 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
  ["os: with nothing after it", aRowInto(VIEW, "'os:', 'broadcast', true, 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
  ["private false", aRowInto(VIEW, "'os:x', 'broadcast', false, 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
  ["private NULL", aRowInto(VIEW, "'os:x', 'broadcast', null, 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
  ["private left out", aRowInto(VIEW, "'os:x', 'broadcast', 'look', '{}'", "topic, extension, event, payload"), REFUSED_BY_ROW_SECURITY],
  ["another extension", aRowInto(VIEW, "'os:x', 'presence', true, 'look', '{}'"), REFUSED_BY_ROW_SECURITY],
];

/** Every topic an attempt above names: where a row of theirs would be found. */
const THE_TOPICS_TRIED = ["dxb:x", "os:", "os:x"];

/** The one shape the policies let in: a private broadcast on os: and one character. */
const INSIDE_THE_POLICIES = aRowInto(VIEW, `'os:x', 'broadcast', true, 'look', '{"mark":"t1.6"}'`);
const AS_IT_IS_WRITTEN = aPrivateBroadcast("os:x", "look", { mark: "t1.6" });

// The server's own reasons, word for word. The view is its owner's, and the owner holds INSERT alone on the table under
// it: to read, change or remove through the view it is refused at that table. TRUNCATE knows no view at all.
const REFUSED_AT_THE_TABLE = "42501 permission denied for table messages";
const A_VIEW_IS_NOT_TRUNCATED = '42809 "realtime_messages" is not a table';

const MORE_THAN_AN_INSERT: readonly Attempt[] = [
  ["SELECT", `select pg_catalog.count(*) from ${VIEW}`, REFUSED_AT_THE_TABLE],
  ["UPDATE", `update ${VIEW} set event = 'changed'`, REFUSED_AT_THE_TABLE],
  ["DELETE", `delete from ${VIEW}`, REFUSED_AT_THE_TABLE],
  ["TRUNCATE", `truncate ${VIEW}`, A_VIEW_IS_NOT_TRUNCATED],
  ["INSERT … RETURNING", `${aRowInto(VIEW, `'os:x', 'broadcast', true, 'look', '{"mark":"t1.6 returning"}'`)} returning id`, REFUSED_AT_THE_TABLE],
];

const THE_TABLE = "realtime.messages";

/** Everything os_owner could say of the table by the table's own name. */
const BY_THE_TABLES_OWN_NAME = [
  aRowInto(THE_TABLE, "'os:t1-by-its-name', 'broadcast', true, 'look', '{}'"),
  `select pg_catalog.count(*) from ${THE_TABLE}`,
  `update ${THE_TABLE} set event = 'changed'`,
  `delete from ${THE_TABLE}`,
  `truncate ${THE_TABLE}`,
  sendingByThePlatform("os:t1-by-its-name", "look", "{}"),
];

/**
 * `attempts` as os_owner on the installer's session, in a transaction rolled back, after the one row the policies let
 * in. Answers the table's rows as the installer reads them inside that transaction once the attempts were made: what
 * the owner wrote is among them, and gone with the transaction.
 */
const asTheOwnerWithItsRow = (attempts: (owner: Client) => Promise<void>): Promise<Message[]> =>
  onTheInstance((installer) =>
    rolledBack(installer, async () => {
      await become(installer, "os_owner");
      await installer.query(INSIDE_THE_POLICIES);
      await attempts(installer);
      await installer.query("reset role");
      return messagesOn(installer);
    }),
  );

/** Each attempt's answer in order, what an allowed one did kept, against the answers written. */
async function expectEachAnsweredAsWritten(owner: Client, attempts: readonly Attempt[]): Promise<void> {
  const answers: string[] = [];
  for (const [, statement] of attempts) answers.push(await answerKeepingWhatItDid(owner, statement));
  expectAnsweredAsWritten(attempts, answers);
}

export function doorThePoliciesWall(aCase: Step): void {
  aCase("T1.6 behind os.broadcast the policies hold, as os_owner itself writing through the view: a dxb: topic, os: with nothing after it, private false, NULL and left out, and another extension are each 42501 by row security; a private broadcast on os:x is taken, and it is the one row written; nothing of it stays", LOOK_MS, async () => {
    const before = await theMessages();
    const inside = await asTheOwnerWithItsRow((owner) => expectEachAnsweredAsWritten(owner, OUTSIDE_THE_POLICIES));
    expect(writtenBetween(before, inside, ...THE_TOPICS_TRIED)).toEqual([AS_IT_IS_WRITTEN]);
    expect(writtenBetween(before, await theMessages(), ...THE_TOPICS_TRIED)).toEqual([]);
  });

  aCase("T1.6 os_owner inserts and no more — it reads nothing, changes nothing, removes nothing: with a row of its own in the table, SELECT, UPDATE and DELETE on the view and an INSERT … RETURNING are each 42501 at the table under it, and TRUNCATE is 42809; its one row stands as written and every earlier row as it stood", LOOK_MS, async () => {
    const before = await theMessages();
    const inside = await asTheOwnerWithItsRow((owner) => expectEachAnsweredAsWritten(owner, MORE_THAN_AN_INSERT));
    // The installer, in the same transaction, sees what the owner could not: its row as written, and every earlier row as it stood.
    expect(writtenBetween(before, inside, "os:x")).toEqual([AS_IT_IS_WRITTEN]);
    expect(stillStanding(before, inside)).toEqual(before);
  });

  aCase("T1.6 said by the table's own name, every statement of os_owner is refused at the schema: INSERT, SELECT, UPDATE, DELETE and TRUNCATE on realtime.messages and a call of realtime.send are each 42501 at the schema realtime; no row was written", LOOK_MS, async () => {
    await expectNothingWritten(["os:t1-by-its-name"], async () => {
      expect(await asTheRole("os_owner", (owner) => answersOnTheirOwn(owner, BY_THE_TABLES_OWN_NAME))).toEqual(BY_THE_TABLES_OWN_NAME.map(() => refusedAtTheSchema("realtime")));
    });
  });
}
