import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, type Act } from "../fixtures/the-owners-acts.ts";
import { APR, FEB, JAN, MAR, authority, contact, inserted, keysOf, party, theStore } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.6: the contacts — a party's people, whose name and e-mail an erasure blanks (§2 decision 10)
// — and their authority to speak for their party in one relationship (§2 decision 9). The expected answers are
// written here by hand from the contract and settled at evidence/TRIAL-2.md; each accepted row is read back whole.

export function theContactsAndWhoMaySpeak(aCase: Step): void {
  aCase("T1.6 the e-mail's forms: a capital of A to Z in its name or in its domain, no @, a second @, nothing before or after the @, a space, a tab, a line end at its end, or none at all — each refused (23514 contacts_email_check); an address in small letters, and one with a letter outside A to Z kept as written, accepted and read back", LOOK_MS, async () => {
    const K = keysOf(6, 1);
    const plain = contact(K(1), K(9), "Ali", "ali@t1-6-1.example");
    const beyond = contact(K(2), K(9), "Jörg", "ärzte@t1-6-1.example");
    const addressed = (n: number, email: string) => inserted("contacts", contact(K(n), K(9), "Ali", email));
    const acts: Act[] = [
      ["set-up: a store", inserted("parties", party(K(9), "organisation", "A store")), ACCEPTED],
      ["an address in small letters", inserted("contacts", plain), ACCEPTED],
      ["an address with a letter outside A to Z", inserted("contacts", beyond), ACCEPTED],
      ["a capital in its name: Ali@…", addressed(3, "Ali@t1-6-1.example"), "23514 contacts_email_check"],
      ["a capital in its domain", addressed(4, "ali@T1-6-1.example"), "23514 contacts_email_check"],
      ["no @", addressed(5, "ali.t1-6-1.example"), "23514 contacts_email_check"],
      ["a second @", addressed(6, "ali@t1-6@1.example"), "23514 contacts_email_check"],
      ["nothing before the @", addressed(7, "@t1-6-1.example"), "23514 contacts_email_check"],
      ["nothing after the @", addressed(8, "ali@"), "23514 contacts_email_check"],
      ["a space", addressed(10, "ali @t1-6-1.example"), "23514 contacts_email_check"],
      ["a tab", addressed(11, "ali\t@t1-6-1.example"), "23514 contacts_email_check"],
      ["a line end at its end", addressed(12, "ali@t1-6-1.example\n"), "23514 contacts_email_check"],
      ["an empty address", addressed(13, ""), "23514 contacts_email_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.contacts", [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13].map(K))).toEqual([plain, beyond]);
    });
  });

  aCase("T1.6 a contact's name and the erased shapes: a name with an address, a name with none, and an erasure with neither, accepted and read back; no erasure and no name — with or without an address — and an erasure that keeps the name or the address refused (23514 contacts_erased_check); a name empty, opening with a space or ending with a line end refused (23514 contacts_name_check)", LOOK_MS, async () => {
    const K = keysOf(6, 2);
    const both = contact(K(1), K(9), "Ali", "ali@t1-6-2.example");
    const nameAlone = contact(K(2), K(9), "Veli", null);
    const erased = contact(K(3), K(9), null, null, JAN);
    const acts: Act[] = [
      ["set-up: a store", inserted("parties", party(K(9), "organisation", "A store")), ACCEPTED],
      ["a name and an address", inserted("contacts", both), ACCEPTED],
      ["a name and no address", inserted("contacts", nameAlone), ACCEPTED],
      ["an erasure with neither", inserted("contacts", erased), ACCEPTED],
      ["no erasure, no name, no address", inserted("contacts", contact(K(4), K(9), null, null)), "23514 contacts_erased_check"],
      ["no erasure, no name, an address", inserted("contacts", contact(K(5), K(9), null, "x@t1-6-2.example")), "23514 contacts_erased_check"],
      ["an erasure that keeps the name", inserted("contacts", contact(K(6), K(9), "Ali", null, JAN)), "23514 contacts_erased_check"],
      ["an erasure that keeps the address", inserted("contacts", contact(K(7), K(9), null, "y@t1-6-2.example", JAN)), "23514 contacts_erased_check"],
      ["an empty name", inserted("contacts", contact(K(8), K(9), "", null)), "23514 contacts_name_check"],
      ["a name that opens with a space", inserted("contacts", contact(K(10), K(9), " Ali", null)), "23514 contacts_name_check"],
      ["a name that ends with a line end", inserted("contacts", contact(K(11), K(9), "Ali\n", null)), "23514 contacts_name_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.contacts", [1, 2, 3, 4, 5, 6, 7, 8, 10, 11].map(K))).toEqual([both, nameAlone, erased]);
    });
  });

  aCase("T1.6 one e-mail under two parties accepted, and twice under one refused (23505 contacts_party_email_key); two contacts of one party with no e-mail accepted — each read back", LOOK_MS, async () => {
    const K = keysOf(6, 3);
    const ofTheStore = contact(K(1), K(8), "Ali", "same@t1-6-3.example");
    const ofAnother = contact(K(2), K(9), "Ali", "same@t1-6-3.example");
    const silentOne = contact(K(4), K(8), "Veli", null);
    const silentTwo = contact(K(5), K(8), "Can", null);
    const acts: Act[] = [
      ["set-up: a store", inserted("parties", party(K(8), "organisation", "A store")), ACCEPTED],
      ["set-up: another party", inserted("parties", party(K(9), "organisation", "Another store")), ACCEPTED],
      ["a contact of the store with an address", inserted("contacts", ofTheStore), ACCEPTED],
      ["a contact of the other party with the same address", inserted("contacts", ofAnother), ACCEPTED],
      ["the same address twice under the store", inserted("contacts", contact(K(3), K(8), "Ayşe", "same@t1-6-3.example")), "23505 contacts_party_email_key"],
      ["a contact of the store with no address", inserted("contacts", silentOne), ACCEPTED],
      ["a second contact of the store with no address", inserted("contacts", silentTwo), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.contacts", [K(1), K(2), K(3), K(4), K(5)])).toEqual([ofTheStore, ofAnother, silentOne, silentTwo]);
    });
  });

  aCase("T1.6 who may speak: an authority for a relationship of the contact's own party accepted; a contact of another party refused whichever party the row claims (23503 contact_authorities_contact_fkey, 23503 contact_authorities_relationship_fkey); a second open authority refused (23505 contact_authorities_one_open) and accepted once the first has ended; an end at its start or before it (23514 contact_authorities_ends_check); an end of infinity or a start of -infinity (23514 contact_authorities_finite_check) — each accepted row read back", LOOK_MS, async () => {
    const K = keysOf(6, 4);
    const S = theStore(K);
    const first = authority(K(20), K(6), K(4), K(3));
    const ended = { ...first, ends_at: MAR };
    const second = authority(K(22), K(6), K(4), K(3), APR);
    const forTheClient = authority(K(23), K(6), K(5), K(3));
    const ofTheThird = (n: number, starts: string, ends: string | null) => inserted("contact_authorities", authority(K(n), K(8), K(4), K(3), starts, ends));
    const acts: Act[] = [
      ...S.acts,
      ["set-up: the store's contact", inserted("contacts", contact(K(6), K(3), "Ali", "ali@t1-6-4.example")), ACCEPTED],
      ["set-up: another party", inserted("parties", party(K(7), "person", "A person")), ACCEPTED],
      ["set-up: a second contact of the store", inserted("contacts", contact(K(8), K(3), "Veli", null)), ACCEPTED],
      ["set-up: the other party's contact", inserted("contacts", contact(K(9), K(7), "Can", null)), ACCEPTED],
      ["the store's contact, for the store's partner relationship", inserted("contact_authorities", first), ACCEPTED],
      ["the other party's contact, the row claiming the store", inserted("contact_authorities", authority(K(21), K(9), K(4), K(3))), "23503 contact_authorities_contact_fkey"],
      ["the other party's contact, the row claiming its own party", inserted("contact_authorities", authority(K(21), K(9), K(4), K(7))), "23503 contact_authorities_relationship_fkey"],
      ["a second open authority of the contact for the same relationship", inserted("contact_authorities", authority(K(22), K(6), K(4), K(3), FEB)), "23505 contact_authorities_one_open"],
      ["the first authority ended", ["update os.contact_authorities set ends_at = $2 where id = $1", [K(20), MAR]], ACCEPTED],
      ["the second, once the first has ended", inserted("contact_authorities", second), ACCEPTED],
      ["the store's contact, for the store's client relationship", inserted("contact_authorities", forTheClient), ACCEPTED],
      ["an end at its start", ofTheThird(24, JAN, JAN), "23514 contact_authorities_ends_check"],
      ["an end before its start", ofTheThird(25, FEB, JAN), "23514 contact_authorities_ends_check"],
      ["an end of infinity", ofTheThird(26, JAN, "infinity"), "23514 contact_authorities_finite_check"],
      ["a start of -infinity", ofTheThird(27, "-infinity", null), "23514 contact_authorities_finite_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.contact_authorities", [20, 21, 22, 23, 24, 25, 26, 27].map(K))).toEqual([ended, second, forTheClient]);
    });
  });
}
