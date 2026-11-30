import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, refusedAtTheSchema, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import {
  LEFT_OUT,
  REFUSED_BY_ROW_SECURITY,
  VIEW,
  aRightRow,
  aRightRowAsWritten,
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
  type SaidOtherwise,
} from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.6, read through §9: the second saying of what may be written (§4.2) — the policies, tried
// without os.broadcast. The writer is os_owner itself: the installer's session set to it, writing through the view, in
// one transaction that is rolled back. The policies hold a door that wrote without os.broadcast to the row os.broadcast
// writes: each refused row is an INSERT of its own, with an id of its own, and differs from the row that is taken in
// the one thing its name says — so no row is refused for a reason the case does not name. What a rule that failed let
// in would stay in the transaction, and the installer reads it there. By the table's own name each statement is one of
// its own, in no transaction: what a wall that failed let through would stay.

/** The topic of the row that is taken, and of every refused row that is not refused for its topic. */
const TOPIC = "os:x";

/** One refused row: the right row with an id of its own, but for `the one thing` — which may say that id again. */
const refused = (what: string, theOneThing: SaidOtherwise | ((itsId: string) => SaidOtherwise)): Attempt => {
  const itsId = randomUUID();
  return [what, aRightRow(itsId, TOPIC, typeof theOneThing === "function" ? theOneThing(itsId) : theOneThing), REFUSED_BY_ROW_SECURITY];
};

const OUTSIDE_THE_POLICIES: readonly Attempt[] = [
  refused("an other: topic", { topic: "'other:x'" }),
  refused("os: with nothing after it", { topic: "'os:'" }),
  refused("private false", { private: "false" }),
  refused("private NULL", { private: "null" }),
  refused("private left out", { private: LEFT_OUT }),
  refused("another extension", { extension: "'presence'" }),
  refused("an empty event", { event: "''" }),
  refused("event NULL", { event: "null" }),
  refused("the payload a JSON string", { payload: `'"t1.6"'` }),
  refused("the payload an array, the right object inside it", (itsId) => ({ payload: `'[{"id":"${itsId}"}]'` })),
  refused("the payload JSON null", { payload: "'null'" }),
  refused("the payload SQL NULL", { payload: "null" }),
  refused("the payload's id another id", { payload: `'{"id":"${randomUUID()}"}'` }),
  refused("the payload with no id", { payload: "'{}'" }),
  refused("the row's id left to the table's default, while the payload names one", { id: LEFT_OUT }),
];

/** Every topic an attempt above names: where a row of theirs would be found. */
const THE_TOPICS_TRIED = ["other:x", "os:", TOPIC];

/** The one row the policies let in: a private broadcast on os: and one character, an event named, the payload an object that carries the row's id. */
const ITS_ID = randomUUID();
const INSIDE_THE_POLICIES = aRightRow(ITS_ID, TOPIC);
const AS_IT_IS_WRITTEN = aRightRowAsWritten(ITS_ID, TOPIC);

// The server's own reasons, word for word. The view is its owner's, and the owner holds INSERT alone on the table under
// it: to read, change or remove through the view it is refused at that table. TRUNCATE knows no view at all.
const REFUSED_AT_THE_TABLE = "42501 permission denied for table messages";
const A_VIEW_IS_NOT_TRUNCATED = '42809 "realtime_messages" is not a table';

const MORE_THAN_AN_INSERT: readonly Attempt[] = [
  ["SELECT", `select pg_catalog.count(*) from ${VIEW}`, REFUSED_AT_THE_TABLE],
  ["UPDATE", `update ${VIEW} set event = 'changed'`, REFUSED_AT_THE_TABLE],
  ["DELETE", `delete from ${VIEW}`, REFUSED_AT_THE_TABLE],
  ["TRUNCATE", `truncate ${VIEW}`, A_VIEW_IS_NOT_TRUNCATED],
  ["INSERT … RETURNING", `${aRightRow(randomUUID(), TOPIC)} returning id`, REFUSED_AT_THE_TABLE],
];

// The view's edges (the second audit): three forms of INSERT that say more than a row, each of the right row with an id
// of its own. What the server answers is the platform's and PostgreSQL's own behaviour, written here as measured.
const THE_EDGES_TOPIC = "os:t1-edges";
const [RETURNED_A_CONSTANT, KEPT_ON_CONFLICT] = [randomUUID(), randomUUID()];
const RETURNING_A_CONSTANT = `${aRightRow(RETURNED_A_CONSTANT, THE_EDGES_TOPIC)} returning 1`;

// The table's key is (id, inserted_at) and the view carries no inserted_at: the id alone names no unique constraint.
const NO_KEY_ON_THE_ID_ALONE = "42P10 there is no unique or exclusion constraint matching the ON CONFLICT specification";

const ON_CONFLICT: readonly Attempt[] = [
  ["ON CONFLICT DO NOTHING", `${aRightRow(KEPT_ON_CONFLICT, THE_EDGES_TOPIC)} on conflict do nothing`, ALLOWED],
  ["ON CONFLICT (id) DO NOTHING", `${aRightRow(randomUUID(), THE_EDGES_TOPIC)} on conflict (id) do nothing`, NO_KEY_ON_THE_ID_ALONE],
];

const THE_TABLE = "realtime.messages";

/** Everything os_owner could say of the table by the table's own name; its row is the right row, refused for the name alone. */
const BY_THE_TABLES_OWN_NAME = [
  aRightRow(randomUUID(), "os:t1-by-its-name", {}, THE_TABLE),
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
  aCase("T1.6 behind os.broadcast the policies hold a writer through the view to the row os.broadcast writes, as os_owner itself: a private broadcast on os:x with an event and an object payload that carries the row's id is taken, and it is the one row written; each row that differs from it in one thing is 42501 by row security — an other: topic, os: with nothing after it; private false, NULL and left out; another extension; an empty event and event NULL; the payload a JSON string, an array, JSON null and SQL NULL; the payload's id another id, the payload with no id, and the row's id left to the table's default while the payload names one; nothing of it stays", LOOK_MS, async () => {
    const before = await theMessages();
    const inside = await asTheOwnerWithItsRow((owner) => expectEachAnsweredAsWritten(owner, OUTSIDE_THE_POLICIES));
    expect(writtenBetween(before, inside, ...THE_TOPICS_TRIED)).toEqual([AS_IT_IS_WRITTEN]);
    expect(writtenBetween(before, await theMessages(), ...THE_TOPICS_TRIED)).toEqual([]);
  });

  aCase("T1.6 the view's edges, as os_owner — the platform's and PostgreSQL's own behaviour, pinned as measured: INSERT … RETURNING 1 is taken and answers the constant alone, which lets out that a row went in and nothing of any row; INSERT … ON CONFLICT DO NOTHING is taken and its row lands; INSERT … ON CONFLICT (id) DO NOTHING is 42P10 and writes nothing, which lets out that no unique constraint is on the id alone; the two rows taken are the two written, and nothing of them stays", LOOK_MS, async () => {
    const before = await theMessages();
    const inside = await asTheOwnerWithItsRow(async (owner) => {
      const returned = await owner.query({ text: RETURNING_A_CONSTANT, rowMode: "array" });
      expect([returned.fields.map((field) => field.name), returned.rows]).toEqual([["?column?"], [[1]]]);
      await expectEachAnsweredAsWritten(owner, ON_CONFLICT);
    });
    const written = writtenBetween(before, inside, THE_EDGES_TOPIC);
    // Two rows of one instant are read back in the order of their ids, which no one chose: both, and no third.
    expect(written).toHaveLength(2);
    expect(written).toEqual(expect.arrayContaining([aRightRowAsWritten(RETURNED_A_CONSTANT, THE_EDGES_TOPIC), aRightRowAsWritten(KEPT_ON_CONFLICT, THE_EDGES_TOPIC)]));
    expect(writtenBetween(before, await theMessages(), THE_EDGES_TOPIC)).toEqual([]);
  });

  aCase("T1.6 os_owner inserts and no more — it reads nothing, changes nothing, removes nothing: with a row of its own in the table, SELECT, UPDATE and DELETE on the view and an INSERT … RETURNING are each 42501 at the table under it, and TRUNCATE is 42809; its one row stands as written and every earlier row as it stood", LOOK_MS, async () => {
    const before = await theMessages();
    const inside = await asTheOwnerWithItsRow((owner) => expectEachAnsweredAsWritten(owner, MORE_THAN_AN_INSERT));
    // The installer, in the same transaction, sees what the owner could not: its row as written, and every earlier row as it stood.
    expect(writtenBetween(before, inside, TOPIC)).toEqual([AS_IT_IS_WRITTEN]);
    expect(stillStanding(before, inside)).toEqual(before);
  });

  aCase("T1.6 said by the table's own name, every statement of os_owner is refused at the schema: INSERT, SELECT, UPDATE, DELETE and TRUNCATE on realtime.messages and a call of realtime.send are each 42501 at the schema realtime; no row was written", LOOK_MS, async () => {
    await expectNothingWritten(["os:t1-by-its-name"], async () => {
      expect(await asTheRole("os_owner", (owner) => answersOnTheirOwn(owner, BY_THE_TABLES_OWN_NAME))).toEqual(BY_THE_TABLES_OWN_NAME.map(() => refusedAtTheSchema("realtime")));
    });
  });
}
