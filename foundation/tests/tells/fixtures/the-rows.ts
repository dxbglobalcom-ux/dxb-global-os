// The rows piece 19's T4 writes beside the writer's (its SPEC §5 T4), by hand from the contract: the keys a case writes
// under, the words of the test's own, a principal to act, and the owner's transaction a case commits. The catalogue
// starts empty (§2 decision 11), so a word is the test's to write: inside a case's transaction on the first instance,
// where nothing is committed into the catalogue; committed once, first and said as that, on the second (T4's frame).
import type { Client } from "pg";
import { expect } from "vitest";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { ACCEPTED, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { whoIs } from "../../separation/fixtures/attempts-forms.ts";
import type { Statement } from "../../shape/fixtures/the-owners-acts.ts";
import { clientsRow, company, inserted as aRowOfTheShape, party, relationship } from "../../shape/fixtures/the-shape.ts";
import { inserted, principal, type Row } from "../../workers/fixtures/the-workers.ts";

const digits = (n: number, width: number): string => String(n).padStart(width, "0");

/** The keys of the case `nth` of T4.`item`: keysOf(5, 2)(3) is 00050002-0019-4004-8000-000000000003 — T4's mark, 4004, where T1's keys of this piece say 4000; none is a seeded row's. */
export const keysOf =
  (item: number, nth: number) =>
  (n: number): string =>
    `${digits(item, 4)}${digits(nth, 4)}-0019-4004-8000-${digits(n, 12)}`;

/** The word of the test's own, in decision 11's form `family.what`: what every event a case writes says has happened. */
export const THE_WORD = "t4.happened";

/** A second word of the test's own, committed beside the first on the second instance and named by no event. */
export const THE_UNNAMED_WORD = "t4.never_named";

/** A word written into the catalogue, read back by its key. */
export const aWord = (slug: string): Statement => ["insert into os.event_types (slug) values ($1)", [slug], { relation: "os.event_types", key: { slug }, row: { slug } }];

/** A principal for a case's events to name as their actor: a human that is nobody's sign-in — a row the stands-for rule takes. */
export const anActor = (id: string): Row => principal(id, "human", null);

/** The actor of every event the cases of the second instance commit, written there once with the words. */
export const THE_TESTS_ACTOR = keysOf(0, 0)(1);

/** The insert of the actor, read back whole. */
export const theActorWritten = (id: string): Statement => inserted("principals", anActor(id));

/** Where an event can say it happened: a brand, and a legal company with one client — under the case's keys 2 to 5 — and the acts that write them, each read back. */
export function aBrandAndALegalCompanysClient(K: (n: number) => string) {
  const [brand, legal, theClientsParty, client] = [K(2), K(3), K(4), K(5)];
  const acts: Act[] = [
    ["set-up: a brand", aRowOfTheShape("companies", company(brand, "brand")), ACCEPTED],
    ["set-up: a legal company", aRowOfTheShape("companies", company(legal, "legal", "EUR", "DE")), ACCEPTED],
    ["set-up: a client", aRowOfTheShape("parties", party(theClientsParty, "organisation", "A client")), ACCEPTED],
    ["set-up: the legal company's client relationship", aRowOfTheShape("relationships", relationship(client, legal, theClientsParty, "client", client)), ACCEPTED],
    ["set-up: its clients row", aRowOfTheShape("clients", clientsRow(client, legal, theClientsParty)), ACCEPTED],
  ];
  return { brand, legal, theClientsParty, client, acts };
}

/**
 * `work` as the owner on a session of the installer's, in UTC, in a transaction of its own that is committed when the
 * work ends — and rolled back, nothing kept, where the work throws. Answers what the work answered.
 */
export function committedByTheOwner<T>(work: (owner: Client) => Promise<T>): Promise<T> {
  return onTheInstance(async (session) => {
    await session.query("begin");
    let open = true;
    try {
      await session.query("set local role os_owner");
      expect(await whoIs(session)).toBe(`os_owner ${INSTALLER}`);
      await session.query("set local timezone = 'UTC'");
      const done = await work(session);
      open = false;
      await session.query("commit");
      return done;
    } finally {
      if (open) await session.query("rollback");
    }
  });
}
