import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, answered, asExpected, asTheOwner, byKeys, committed, type Act } from "../fixtures/the-owners-acts.ts";
import { clientsRow, company, inserted, keysOf, party, relationship, removalOf, theStore } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.4, its second half — neither without the other (§2 decision 7): a client relationship is a row
// of os.relationships of kind client and a row of os.clients under the same key. The clients row is held to its
// relationship by a four-column key, at once; the relationship to its clients row by a deferred key, at commit. The
// first case is the deferred key's, and the one case of the directory that commits: keys of its own, every row it
// wrote removed by key, nothing left. The expected answers are written here by hand from the contract and settled at
// evidence/TRIAL-2.md; each accepted row is read back whole.

const theirsStanding = (keys: readonly string[]) =>
  asTheOwner(async (owner) => ({
    companies: await byKeys(owner, "os.companies", keys),
    parties: await byKeys(owner, "os.parties", keys),
    relationships: await byKeys(owner, "os.relationships", keys),
    clients: await byKeys(owner, "os.clients", keys),
  }));

const NOTHING = { companies: [], parties: [], relationships: [], clients: [] };

export function neitherWithoutTheOther(aCase: Step): void {
  aCase("T1.4 neither without the other — the client relationship needs its clients row (23503 relationships_client_fkey, deferred): written alone it is taken at the statement and refused when the constraints are asked; its clients row written in the same transaction, the pair is accepted; the clients row of a standing client relationship removed is refused when the constraints are asked; at a real commit the relationship alone is refused and nothing of that transaction stands — the removal by its keys takes no row — while the pair is taken, stands, and is removed by key, exactly its four rows", 4 * LOOK_MS, async () => {
    // Each of its four halves is judged by itself (expect.soft): a key gone is seen red at the constraints asked and at
    // a real commit alike, and what a commit left is removed whatever the halves before it said.
    const K = keysOf(4, 5);
    const S = theStore(K);
    const askedAlone: Act[] = [
      ...S.acts.slice(0, 5),
      ["the constraints asked, the clients row not written", "set constraints all immediate", "23503 relationships_client_fkey"],
      ["its clients row, in the same transaction", inserted("clients", S.ofTheClient), ACCEPTED],
      ["the constraints asked again", "set constraints all immediate", ACCEPTED],
    ];
    await asTheOwner(async (owner) => {
      expect.soft(await answered(owner, askedAlone), "asked: alone, then with its clients row").toEqual(asExpected(askedAlone));
      expect.soft(await byKeys(owner, "os.relationships", [K(5)]), "the client relationship read back").toEqual([S.clientOf]);
      expect.soft(await byKeys(owner, "os.clients", [K(5)]), "its clients row read back").toEqual([{ ...S.ofTheClient, kind: "client" }]);
    });
    const itsRowRemoved: Act[] = [
      ...S.acts,
      ["the clients row of the standing client relationship removed", ["delete from os.clients where id = $1", [K(5)]], ACCEPTED],
      ["the constraints asked", "set constraints all immediate", "23503 relationships_client_fkey"],
    ];
    await asTheOwner(async (owner) => {
      expect.soft(await answered(owner, itsRowRemoved), "asked: the clients row removed").toEqual(asExpected(itsRowRemoved));
    });

    // At a real commit, under keys of its own: the relationship alone.
    const alone = [K(11), K(12), K(13)];
    const writtenAlone: Act[] = [
      ["a legal company", inserted("companies", company(K(11), "legal", "EUR", "DE")), ACCEPTED],
      ["a store", inserted("parties", party(K(12), "organisation", "A store")), ACCEPTED],
      ["the store, a client of the legal company, its clients row not written", inserted("relationships", relationship(K(13), K(11), K(12), "client", K(13))), ACCEPTED],
    ];
    // The refused commit left nothing: the removal by its keys must take no row of any table.
    const removingAlone = removalOf(alone, { clients: 0, relationships: 0, parties: 0, companies: 0 });
    let removedAlone: string[] = [];
    try {
      expect.soft(await committed(writtenAlone), "at a real commit: the relationship alone").toEqual([...asExpected(writtenAlone), "commit: 23503 relationships_client_fkey"]);
      expect.soft(await theirsStanding(alone), "after that commit, nothing of it stands").toEqual(NOTHING);
    } finally {
      removedAlone = await committed(removingAlone);
    }
    expect.soft(removedAlone, "the removal by key took no row: nothing of the refused commit stood").toEqual([...asExpected(removingAlone), `commit: ${ACCEPTED}`]);

    // At a real commit: the pair, then removed by key.
    const pair = [K(21), K(22), K(23)];
    const theLegal = company(K(21), "legal", "EUR", "DE");
    const aStore = party(K(22), "organisation", "A store");
    const theClient = relationship(K(23), K(21), K(22), "client", K(23));
    const itsRow = clientsRow(K(23), K(21), K(22));
    const writtenAsAPair: Act[] = [
      ["a legal company", inserted("companies", theLegal), ACCEPTED],
      ["a store", inserted("parties", aStore), ACCEPTED],
      ["the store, a client of the legal company", inserted("relationships", theClient), ACCEPTED],
      ["its clients row, in the same transaction", inserted("clients", itsRow), ACCEPTED],
    ];
    const removingThePair = removalOf(pair, { clients: 1, relationships: 1, parties: 1, companies: 1 });
    let removedThePair: string[] = [];
    try {
      expect.soft(await committed(writtenAsAPair), "at a real commit: the pair").toEqual([...asExpected(writtenAsAPair), `commit: ${ACCEPTED}`]);
      expect.soft(await theirsStanding(pair), "the pair stands, read back").toEqual({ companies: [theLegal], parties: [aStore], relationships: [theClient], clients: [{ ...itsRow, kind: "client" }] });
    } finally {
      removedThePair = await committed(removingThePair);
    }
    expect.soft(removedThePair, "the removal by key took the pair's four rows").toEqual([...asExpected(removingThePair), `commit: ${ACCEPTED}`]);
    expect(await theirsStanding([...alone, ...pair])).toEqual(NOTHING);
  });

  aCase("T1.4 neither without the other — the clients row needs its client relationship: a client relationship with no client_id or another's key in it, and a partner relationship carrying its own, refused (23514 relationships_client_id_check); a clients row with no relationship, under a partner relationship's key, or with another company or another party than its relationship's, refused (23503 clients_relationship_fkey), with another kind written by hand (23514 clients_kind_check), and twice (23505 clients_pkey); with its row the client relationship can be neither removed (23503 clients_relationship_fkey) nor turned partner — its client_id kept (23514 relationships_client_id_check) or emptied (23503 clients_relationship_fkey); the pair reads back as written", LOOK_MS, async () => {
    const K = keysOf(4, 6);
    const S = theStore(K);
    const acts: Act[] = [
      ...S.acts.slice(0, 5),
      ["set-up: another party", inserted("parties", party(K(6), "person", "A person")), ACCEPTED],
      ["a client relationship with no client_id", inserted("relationships", relationship(K(10), K(2), K(6), "client", null)), "23514 relationships_client_id_check"],
      ["a client relationship with another's key in client_id", inserted("relationships", relationship(K(10), K(2), K(6), "client", K(5))), "23514 relationships_client_id_check"],
      ["a partner relationship carrying its own key in client_id", inserted("relationships", relationship(K(11), K(1), K(6), "partner", K(11))), "23514 relationships_client_id_check"],
      ["a clients row with no relationship", inserted("clients", clientsRow(K(12), K(2), K(3))), "23503 clients_relationship_fkey"],
      ["a clients row under the partner relationship's key", inserted("clients", clientsRow(K(4), K(1), K(3))), "23503 clients_relationship_fkey"],
      ["a clients row of the client relationship with another company", inserted("clients", clientsRow(K(5), K(1), K(3))), "23503 clients_relationship_fkey"],
      ["a clients row of the client relationship with another party", inserted("clients", clientsRow(K(5), K(2), K(6))), "23503 clients_relationship_fkey"],
      ["a clients row under the partner relationship's key, its kind written partner by hand", inserted("clients", { ...clientsRow(K(4), K(1), K(3)), kind: "partner" }), "23514 clients_kind_check"],
      ["the clients row of the client relationship", inserted("clients", S.ofTheClient), ACCEPTED],
      ["the same clients row twice", inserted("clients", S.ofTheClient), "23505 clients_pkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
      ["the client relationship removed", ["delete from os.relationships where id = $1", [K(5)]], "23503 clients_relationship_fkey"],
      ["the client relationship turned partner", ["update os.relationships set kind = 'partner' where id = $1", [K(5)]], "23514 relationships_client_id_check"],
      ["the client relationship turned partner, its client_id emptied", ["update os.relationships set kind = 'partner', client_id = null where id = $1", [K(5)]], "23503 clients_relationship_fkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(4), K(5), K(10), K(11)])).toEqual([S.partnerOf, S.clientOf]);
      expect(await byKeys(owner, "os.clients", [K(4), K(5), K(12)])).toEqual([{ ...S.ofTheClient, kind: "client" }]);
    });
  });
}
