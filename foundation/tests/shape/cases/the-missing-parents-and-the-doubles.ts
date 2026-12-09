import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, type Act } from "../fixtures/the-owners-acts.ts";
import { authority, channel, company, contact, inserted, keysOf, party, relationship, theStore, use } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1, the keys no other case of the directory tries: a parent no row holds, at each single-column
// key of the two files (the names as the catalogue holds them, read 2026-12-09), and one key twice in each table whose
// primary key has no case of its own. Each faulty row breaks the one rule it is named for and is otherwise whole —
// a second row under a key differs from the first wherever another key or index would meet it — so the server's
// refusal can come from that rule alone. The owner's acts, rolled back.

export function theMissingParentsAndTheDoubles(aCase: Step): void {
  aCase("T1.4, T1.6 to T1.8 a parent no row holds, refused at each single-column key that has no other case: a relationship of a company, and with a party, no row holds (23503 relationships_company_id_fkey, relationships_party_id_fkey); a contact of a party no row holds (23503 contacts_party_id_fkey); an account held by a company, and by a party, no row holds (23503 channels_holder_company_id_fkey, channels_holder_party_id_fkey); a use of an account, and by a company, no row holds (23503 channel_uses_channel_id_fkey, channel_uses_company_id_fkey) — none of them standing after", LOOK_MS, async () => {
    const K = keysOf(12, 1);
    /** A key no row of any table holds. */
    const NONE = K(99);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: a store", inserted("parties", party(K(2), "organisation", "A store")), ACCEPTED],
      ["set-up: the brand's site", inserted("channels", channel(K(3), "web", "site.t12-1.example", "site", { company: K(1) })), ACCEPTED],
      ["a relationship of a company no row holds", inserted("relationships", relationship(K(10), NONE, K(2), "partner", null)), "23503 relationships_company_id_fkey"],
      ["a relationship with a party no row holds", inserted("relationships", relationship(K(11), K(1), NONE, "partner", null)), "23503 relationships_party_id_fkey"],
      ["a contact of a party no row holds", inserted("contacts", contact(K(12), NONE, "Ali", null)), "23503 contacts_party_id_fkey"],
      ["an account held by a company no row holds", inserted("channels", channel(K(13), "web", "no-company.t12-1.example", "site", { company: NONE })), "23503 channels_holder_company_id_fkey"],
      ["an account held by a party no row holds", inserted("channels", channel(K(14), "web", "no-party.t12-1.example", "site", { party: NONE })), "23503 channels_holder_party_id_fkey"],
      ["a use of an account no row holds", inserted("channel_uses", use(K(15), NONE, K(1), "own", null, "owner")), "23503 channel_uses_channel_id_fkey"],
      ["a use by a company no row holds, of the brand's site", inserted("channel_uses", use(K(16), K(3), NONE, "own", null, "owner")), "23503 channel_uses_company_id_fkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(10), K(11)])).toEqual([]);
      expect(await byKeys(owner, "os.contacts", [K(12)])).toEqual([]);
      expect(await byKeys(owner, "os.channels", [K(13), K(14)])).toEqual([]);
      expect(await byKeys(owner, "os.channel_uses", [K(15), K(16)])).toEqual([]);
    });
  });

  aCase("T1.1, T1.3, T1.4, T1.6 to T1.8 one key twice: a second row under the key of a company, a party, a relationship, a contact, an authority, an account and a use — each differing from the first wherever another key or index would meet it — refused (23505 companies_pkey, parties_pkey, relationships_pkey, contacts_pkey, contact_authorities_pkey, channels_pkey, channel_uses_pkey); each first row read back alone under its key", LOOK_MS, async () => {
    const K = keysOf(12, 2);
    const S = theStore(K);
    const theContact = contact(K(6), K(3), "Ali", "ali@t12-2.example");
    const theAuthority = authority(K(7), K(6), K(4), K(3));
    const theSite = channel(K(8), "web", "site.t12-2.example", "site", { company: K(1) });
    const theUse = use(K(9), K(8), K(1), "own", null, "owner");
    const acts: Act[] = [
      ...S.acts,
      ["set-up: another party", inserted("parties", party(K(10), "person", "A person")), ACCEPTED],
      ["set-up: the store's contact", inserted("contacts", theContact), ACCEPTED],
      ["set-up: its authority for the partner relationship", inserted("contact_authorities", theAuthority), ACCEPTED],
      ["set-up: the brand's site", inserted("channels", theSite), ACCEPTED],
      ["set-up: the brand's own use of it", inserted("channel_uses", theUse), ACCEPTED],
      ["the brand's key again, under another slug", inserted("companies", { ...company(K(1), "brand"), slug: "u-t12-2-twice" }), "23505 companies_pkey"],
      ["the store's key again, another person", inserted("parties", party(K(3), "person", "Another person")), "23505 parties_pkey"],
      ["the partner relationship's key again, with another party", inserted("relationships", relationship(K(4), K(1), K(10), "partner", null)), "23505 relationships_pkey"],
      ["the contact's key again, of another party", inserted("contacts", contact(K(6), K(10), "Veli", null)), "23505 contacts_pkey"],
      ["the authority's key again, for the client relationship", inserted("contact_authorities", authority(K(7), K(6), K(5), K(3))), "23505 contact_authorities_pkey"],
      ["the account's key again, another account", inserted("channels", channel(K(8), "web", "other.t12-2.example", "site", { company: K(1) })), "23505 channels_pkey"],
      ["the use's key again, by the legal company", inserted("channel_uses", use(K(9), K(8), K(2), "own", null, "owner")), "23505 channel_uses_pkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.companies", [K(1)])).toEqual([S.brand]);
      expect(await byKeys(owner, "os.parties", [K(3)])).toEqual([S.store]);
      expect(await byKeys(owner, "os.relationships", [K(4)])).toEqual([S.partnerOf]);
      expect(await byKeys(owner, "os.contacts", [K(6)])).toEqual([theContact]);
      expect(await byKeys(owner, "os.contact_authorities", [K(7)])).toEqual([theAuthority]);
      expect(await byKeys(owner, "os.channels", [K(8)])).toEqual([theSite]);
      expect(await byKeys(owner, "os.channel_uses", [K(9)])).toEqual([theUse]);
    });
  });
}
