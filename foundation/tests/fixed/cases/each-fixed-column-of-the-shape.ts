import type { Client } from "pg";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { byKeys } from "../../shape/fixtures/the-owners-acts.ts";
import { FEB, authority, channel, clientsRow, company, contact, inserted, party, relationship, use } from "../../shape/fixtures/the-shape.ts";
import {
  ACCEPTED,
  THE_GUARD,
  actedOut,
  asTheOwnerTheReplicationRoleSetAside,
  changed,
  everyColumnAsItself,
  keysOf,
  refusedEach,
  theSameValuesAgain,
  type Act,
} from "../fixtures/the-guards-road.ts";

// Piece 19's SPEC §5 T1.1 and T1.2 on the three tables of piece 17 the guard holds (§2 decision 6): one case per table,
// over a list the case spells by hand from decision 6 — each fixed column changed alone to a value the table's own rules
// accept, each refused 23001 by os.fn_fixed in its own words, naming that column and that table; a column dropped from
// the trigger's arguments turns its own line red. Beside them: every column written again with the value it holds,
// every column written as itself, and a start written as the same instant under another offset — accepted, the row read
// back whole. An end is T1.3's. Of these tables' fixed columns two have no change alone their rules accept (SPEC §3): an
// authority's party, which both its keys bind — held with the replication role set aside, where no key speaks first and
// the guard names the column itself; and a use's serves, which a check binds to its client — changed together with it,
// on the owner's road and again with the replication role set aside. Each is the owner's act in a transaction rolled
// back: nothing of it stays.

/** A start, the same instant as JAN (shape/fixtures/the-shape.ts) written under another offset. */
const JAN_AT_PLUS_THREE = "2026-01-01T03:00:00+03:00";

export function eachFixedColumnOfTheShape(aCase: Step): void {
  aCase("T1.1 and T1.2 os.relationships — decision 6's list, each changed alone to a value the table's rules accept: id (another key), company_id (another brand), party_id (another party), kind (supplier, a word of the vocabulary), starts_at (February) — each refused 23001 by os.fn_fixed, naming that column of os.relationships; beside them, every column written again with its value, every column written as itself, and its start as the same instant at +03:00 — accepted, read back whole; the partnership read back as written, nothing under the key it was not given", LOOK_MS, async () => {
    const K = keysOf(1, 1);
    const partnership = relationship(K(5), K(1), K(3), "partner", null);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: another brand", inserted("companies", company(K(2), "brand")), ACCEPTED],
      ["set-up: a store", inserted("parties", party(K(3), "organisation", "A store")), ACCEPTED],
      ["set-up: a person", inserted("parties", party(K(4), "person", "A person")), ACCEPTED],
      ["set-up: the store, a partner of the brand", inserted("relationships", partnership), ACCEPTED],
      ...refusedEach("relationships", [
        ["id", "update os.relationships set id = $2 where id = $1", [K(5), K(9)]],
        ["company_id", "update os.relationships set company_id = $2 where id = $1", [K(5), K(2)]],
        ["party_id", "update os.relationships set party_id = $2 where id = $1", [K(5), K(4)]],
        ["kind", "update os.relationships set kind = 'supplier' where id = $1", [K(5)]],
        ["starts_at", "update os.relationships set starts_at = $2 where id = $1", [K(5), FEB]],
      ]),
      ["every column written again with its value", theSameValuesAgain("relationships", partnership), ACCEPTED],
      ["every column written as itself", everyColumnAsItself("relationships", partnership), ACCEPTED],
      ["its start, the same instant at +03:00", changed("relationships", "update os.relationships set starts_at = $2 where id = $1", [K(5), JAN_AT_PLUS_THREE], partnership), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(5), K(9)])).toEqual([partnership]);
    });
  });

  aCase("T1.1 and T1.2 os.contact_authorities — decision 6's list, each changed alone to a value the table's rules accept: id (another key), contact_id (the store's other contact), relationship_id (the store's other relationship with the brand), starts_at (February) — each refused 23001 by os.fn_fixed, naming that column of os.contact_authorities; its party_id, which both its keys bind, changed alone with the replication role set aside — no key speaking first — refused 23001 naming party_id; beside them, every column written again with its value, every column written as itself, its start as the same instant at +03:00 — accepted, read back whole; the authority read back as written, on both roads", LOOK_MS, async () => {
    const K = keysOf(1, 2);
    const theAuthority = authority(K(8), K(6), K(4), K(2));
    const setUp: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: a store", inserted("parties", party(K(2), "organisation", "A store")), ACCEPTED],
      ["set-up: a person", inserted("parties", party(K(3), "person", "A person")), ACCEPTED],
      ["set-up: the store, a partner of the brand", inserted("relationships", relationship(K(4), K(1), K(2), "partner", null)), ACCEPTED],
      ["set-up: the store, a supplier of the brand", inserted("relationships", relationship(K(5), K(1), K(2), "supplier", null)), ACCEPTED],
      ["set-up: the store's contact", inserted("contacts", contact(K(6), K(2), "Ali", "ali@t1-1-2.example")), ACCEPTED],
      ["set-up: the store's other contact", inserted("contacts", contact(K(7), K(2), "Veli", "veli@t1-1-2.example")), ACCEPTED],
      ["set-up: the contact's authority for the partnership", inserted("contact_authorities", theAuthority), ACCEPTED],
    ];
    const asTheAuthorityWasWritten = async (owner: Client): Promise<void> => {
      expect(await byKeys(owner, "os.contact_authorities", [K(8), K(9)])).toEqual([theAuthority]);
    };
    const onTheOwnersRoad: Act[] = [
      ...setUp,
      ...refusedEach("contact_authorities", [
        ["id", "update os.contact_authorities set id = $2 where id = $1", [K(8), K(9)]],
        ["contact_id", "update os.contact_authorities set contact_id = $2 where id = $1", [K(8), K(7)]],
        ["relationship_id", "update os.contact_authorities set relationship_id = $2 where id = $1", [K(8), K(5)]],
        ["starts_at", "update os.contact_authorities set starts_at = $2 where id = $1", [K(8), FEB]],
      ]),
      ["every column written again with its value", theSameValuesAgain("contact_authorities", theAuthority), ACCEPTED],
      ["every column written as itself", everyColumnAsItself("contact_authorities", theAuthority), ACCEPTED],
      ["its start, the same instant at +03:00", changed("contact_authorities", "update os.contact_authorities set starts_at = $2 where id = $1", [K(8), JAN_AT_PLUS_THREE], theAuthority), ACCEPTED],
    ];
    await actedOut(onTheOwnersRoad, asTheAuthorityWasWritten);
    const theReplicationRoleSetAside: Act[] = [
      ...setUp,
      ...refusedEach("contact_authorities", [["party_id", "update os.contact_authorities set party_id = $2 where id = $1", [K(8), K(3)]]]),
    ];
    await actedOut(theReplicationRoleSetAside, asTheAuthorityWasWritten, asTheOwnerTheReplicationRoleSetAside);
  });

  aCase("T1.1 and T1.2 os.channel_uses — decision 6's list, each changed alone to a value the table's rules accept: id (another key), channel_id (another site of the legal company), company_id (a brand, for the legal company's own use), client_id (the legal company's other client, for its use for a client), role (staff), starts_at (February) — each refused 23001 by os.fn_fixed, naming that column of os.channel_uses; its serves, which a check binds to its client, changed together with it — the use for a client turned the company's own, its client emptied — refused 23001 naming serves, on the owner's road and again with the replication role set aside; beside them, every column written again with its value, every column written as itself, a start as the same instant at +03:00 — accepted, read back whole; the two uses read back as written, on both roads", LOOK_MS, async () => {
    const K = keysOf(1, 3);
    const own = use(K(10), K(7), K(1), "own", null, "manager");
    const forTheClient = use(K(11), K(9), K(1), "client", K(5), "manager");
    const setUp: Act[] = [
      ["set-up: a legal company", inserted("companies", company(K(1), "legal", "EUR", "DE")), ACCEPTED],
      ["set-up: a brand", inserted("companies", company(K(2), "brand")), ACCEPTED],
      ["set-up: a client", inserted("parties", party(K(3), "person", "A client")), ACCEPTED],
      ["set-up: another client", inserted("parties", party(K(4), "organisation", "Another client")), ACCEPTED],
      ["set-up: the first client relationship", inserted("relationships", relationship(K(5), K(1), K(3), "client", K(5))), ACCEPTED],
      ["set-up: its clients row", inserted("clients", clientsRow(K(5), K(1), K(3))), ACCEPTED],
      ["set-up: the second client relationship", inserted("relationships", relationship(K(6), K(1), K(4), "client", K(6))), ACCEPTED],
      ["set-up: its clients row", inserted("clients", clientsRow(K(6), K(1), K(4))), ACCEPTED],
      ["set-up: the legal company's site", inserted("channels", channel(K(7), "web", "site.t1-1-3-a.example", "site", { company: K(1) })), ACCEPTED],
      ["set-up: its second site", inserted("channels", channel(K(8), "web", "site.t1-1-3-b.example", "site", { company: K(1) })), ACCEPTED],
      ["set-up: its third site", inserted("channels", channel(K(9), "web", "site.t1-1-3-c.example", "site", { company: K(1) })), ACCEPTED],
      ["set-up: its own use of the first site", inserted("channel_uses", own), ACCEPTED],
      ["set-up: its use of the third site for the first client", inserted("channel_uses", forTheClient), ACCEPTED],
    ];
    const servesWithItsClient: Act = [
      "its serves changed together with its client — the use for a client turned the company's own, its client emptied",
      ["update os.channel_uses set serves = 'own', client_id = null where id = $1", [K(11)]],
      THE_GUARD.fixed("channel_uses", "serves"),
    ];
    const asTheUsesWereWritten = async (owner: Client): Promise<void> => {
      expect(await byKeys(owner, "os.channel_uses", [K(10), K(11), K(19)])).toEqual([own, forTheClient]);
    };
    const onTheOwnersRoad: Act[] = [
      ...setUp,
      ...refusedEach("channel_uses", [
        ["id", "update os.channel_uses set id = $2 where id = $1", [K(10), K(19)]],
        ["channel_id", "update os.channel_uses set channel_id = $2 where id = $1", [K(10), K(8)]],
        ["company_id", "update os.channel_uses set company_id = $2 where id = $1", [K(10), K(2)]],
        ["client_id", "update os.channel_uses set client_id = $2 where id = $1", [K(11), K(6)]],
        ["role", "update os.channel_uses set role = 'staff' where id = $1", [K(10)]],
        ["starts_at", "update os.channel_uses set starts_at = $2 where id = $1", [K(10), FEB]],
      ]),
      servesWithItsClient,
      ["every column written again with its value", theSameValuesAgain("channel_uses", own), ACCEPTED],
      ["every column written as itself", everyColumnAsItself("channel_uses", forTheClient), ACCEPTED],
      ["a start, the same instant at +03:00", changed("channel_uses", "update os.channel_uses set starts_at = $2 where id = $1", [K(10), JAN_AT_PLUS_THREE], own), ACCEPTED],
    ];
    await actedOut(onTheOwnersRoad, asTheUsesWereWritten);
    await actedOut([...setUp, servesWithItsClient], asTheUsesWereWritten, asTheOwnerTheReplicationRoleSetAside);
  });
}
