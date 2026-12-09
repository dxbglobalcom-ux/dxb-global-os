import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, type Act } from "../fixtures/the-owners-acts.ts";
import { APR, FEB, JAN, MAR, clientsRow, company, inserted, keysOf, party, relationship, theStore } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.4, its first half: the relationships — what a company has with a party, dated, by kind, one
// open at a time for a company, a party and a kind (§2 decisions 7 and 8) — and the client relationship that never
// ends. The second half, neither without the other, is cases/neither-without-the-other.ts. The expected answers are
// written here by hand from the contract and settled at evidence/TRIAL-2.md; each accepted row is read back whole.

export function theRelationships(aCase: Step): void {
  aCase("T1.4 one store that is a partner of one company and a client of another is one party with two relationships and one clients row: the brand, the legal company, the store, its partner relationship with the brand, its client relationship with the legal company and that relationship's clients row accepted, every constraint asked and accepted — read back by the store's key: one party, two relationships, one clients row of kind client", LOOK_MS, async () => {
    const S = theStore(keysOf(4, 1));
    const acts: Act[] = [...S.acts, ["every constraint asked", "set constraints all immediate", ACCEPTED]];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.parties", [String(S.store.id)])).toEqual([S.store]);
      expect(await rowsOf(owner, "os.relationships", "t.party_id = $1 order by t.id", [S.store.id])).toEqual([S.partnerOf, S.clientOf]);
      expect(await rowsOf(owner, "os.clients", "t.party_id = $1 order by t.id", [S.store.id])).toEqual([{ ...S.ofTheClient, kind: "client" }]);
      expect(await byKeys(owner, "os.companies", [String(S.brand.id), String(S.legal.id)])).toEqual([S.brand, S.legal]);
    });
  });

  aCase("T1.4 one open at a time: a second open client relationship of one company and party refused, and a second open partner relationship refused (23505 relationships_one_open); the first partner relationship ended, the second is accepted; a client relationship of the same store with another company is no second — accepted with its clients row; every constraint asked and accepted; each read back", LOOK_MS, async () => {
    const K = keysOf(4, 2);
    const S = theStore(K);
    const ended = { ...S.partnerOf, ends_at: MAR };
    const again = relationship(K(11), K(1), K(3), "partner", null, APR);
    const ofTheBrand = relationship(K(12), K(1), K(3), "client", K(12));
    const acts: Act[] = [
      ...S.acts,
      ["a second open client relationship of the legal company with the store", inserted("relationships", relationship(K(10), K(2), K(3), "client", K(10), FEB)), "23505 relationships_one_open"],
      ["a second open partner relationship of the brand with the store", inserted("relationships", relationship(K(11), K(1), K(3), "partner", null, FEB)), "23505 relationships_one_open"],
      ["the first partner relationship ended", ["update os.relationships set ends_at = $2 where id = $1", [K(4), MAR]], ACCEPTED],
      ["the second partner relationship, once the first has ended", inserted("relationships", again), ACCEPTED],
      ["a client relationship of the brand with the store: another company", inserted("relationships", ofTheBrand), ACCEPTED],
      ["its clients row", inserted("clients", clientsRow(K(12), K(1), K(3))), ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(4), K(5), K(10), K(11), K(12)])).toEqual([ended, S.clientOf, again, ofTheBrand]);
    });
  });

  aCase("T1.4 a client relationship never ends: one given an end at its making refused, and the standing one given an end afterwards — a date, or its start and a day — refused (23514 relationships_client_check); it reads back open", LOOK_MS, async () => {
    const K = keysOf(4, 3);
    const S = theStore(K);
    const acts: Act[] = [
      ...S.acts,
      ["set-up: another party", inserted("parties", party(K(6), "person", "A person")), ACCEPTED],
      ["a client relationship made with an end", inserted("relationships", relationship(K(10), K(2), K(6), "client", K(10), JAN, FEB)), "23514 relationships_client_check"],
      ["the standing client relationship given an end", ["update os.relationships set ends_at = $2 where id = $1", [K(5), FEB]], "23514 relationships_client_check"],
      ["the standing client relationship given its start and a day as its end", ["update os.relationships set ends_at = starts_at + interval '1 day' where id = $1", [K(5)]], "23514 relationships_client_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(5), K(10)])).toEqual([S.clientOf]);
    });
  });

  aCase("T1.4 an end and a start: an end after its start accepted and read back; an end at its start or before it refused (23514 relationships_ends_check); an end of infinity, a start of -infinity or of infinity refused (23514 relationships_finite_check); a kind the vocabulary does not hold — friend, Partner — refused (23503 relationships_kind_fkey)", LOOK_MS, async () => {
    const K = keysOf(4, 4);
    const closed = relationship(K(3), K(1), K(2), "partner", null, JAN, FEB);
    const partnerFrom = (n: number, starts: string, ends: string | null) => inserted("relationships", relationship(K(n), K(1), K(2), "partner", null, starts, ends));
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: a person", inserted("parties", party(K(2), "person", "A person")), ACCEPTED],
      ["a partner relationship with an end after its start", inserted("relationships", closed), ACCEPTED],
      ["an end at its start", partnerFrom(4, JAN, JAN), "23514 relationships_ends_check"],
      ["an end before its start", partnerFrom(5, FEB, JAN), "23514 relationships_ends_check"],
      ["an end of infinity", partnerFrom(6, JAN, "infinity"), "23514 relationships_finite_check"],
      ["a start of -infinity", partnerFrom(7, "-infinity", null), "23514 relationships_finite_check"],
      ["a start of infinity", partnerFrom(8, "infinity", null), "23514 relationships_finite_check"],
      ["a kind the vocabulary does not hold: friend", inserted("relationships", relationship(K(9), K(1), K(2), "friend", null)), "23503 relationships_kind_fkey"],
      ["a kind spelled otherwise: Partner", inserted("relationships", relationship(K(10), K(1), K(2), "Partner", null)), "23503 relationships_kind_fkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(3), K(4), K(5), K(6), K(7), K(8), K(9), K(10)])).toEqual([closed]);
    });
  });
}
