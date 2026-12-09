import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, asExpected, asTheOwner, byKeys, committed, type Act } from "../fixtures/the-owners-acts.ts";
import { clientsRow, company, inserted, keysOf, party, relationship, removalOf } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.4 and §10 ("the clients row of a standing relationship … refused when the constraints are
// asked or at commit"): one half of a client pair that a real commit left standing, taken away by a transaction that
// is really committed — not asked with `set constraints all immediate` alone. The pair is committed under keys of its
// own; each later transaction is committed and refused at its commit; the pair is read back standing after each; its
// rows are removed by key at the end, whatever happened. The answers are the server's, measured 2026-12-09 on a fresh
// instance and written here by hand.

export function oneHalfOfAStandingPair(aCase: Step): void {
  aCase("T1.4 one half of a standing pair, at a real commit: a committed client pair's clients row deleted — taken at the statement — and the transaction committed: refused at commit (23503 relationships_client_fkey), the pair still standing; in one transaction its clients row deleted and a new client relationship with its clients row written for the same company and party: the new relationship refused (23505 relationships_one_open — the old one still stands, open), its clients row refused (23503 clients_relationship_fkey), the commit refused (23503 relationships_client_fkey), the pair still standing; then its rows removed by key, exactly the pair's four", 4 * LOOK_MS, async () => {
    const K = keysOf(4, 7);
    const keys = [K(1), K(2), K(3), K(4)];
    const theLegal = company(K(1), "legal", "EUR", "DE");
    const aStore = party(K(2), "organisation", "A store");
    const theClient = relationship(K(3), K(1), K(2), "client", K(3));
    const itsRow = clientsRow(K(3), K(1), K(2));
    const written: Act[] = [
      ["a legal company", inserted("companies", theLegal), ACCEPTED],
      ["a store", inserted("parties", aStore), ACCEPTED],
      ["the store, a client of the legal company", inserted("relationships", theClient), ACCEPTED],
      ["its clients row", inserted("clients", itsRow), ACCEPTED],
    ];
    const itsRowDeleted: Act = ["the clients row of the standing pair deleted", ["delete from os.clients where id = $1", [K(3)]], ACCEPTED];
    const deletedAndWrittenAgain: Act[] = [
      itsRowDeleted,
      ["a new client relationship of the same company and party", inserted("relationships", relationship(K(4), K(1), K(2), "client", K(4))), "23505 relationships_one_open"],
      ["its clients row", inserted("clients", clientsRow(K(4), K(1), K(2))), "23503 clients_relationship_fkey"],
    ];
    const standing = () =>
      asTheOwner(async (owner) => ({
        companies: await byKeys(owner, "os.companies", keys),
        parties: await byKeys(owner, "os.parties", keys),
        relationships: await byKeys(owner, "os.relationships", keys),
        clients: await byKeys(owner, "os.clients", keys),
      }));
    const thePair = { companies: [theLegal], parties: [aStore], relationships: [theClient], clients: [{ ...itsRow, kind: "client" }] };
    const removing = removalOf(keys, { clients: 1, relationships: 1, parties: 1, companies: 1 });
    let removed: string[] = [];
    try {
      expect(await committed(written), "the pair, committed").toEqual([...asExpected(written), `commit: ${ACCEPTED}`]);
      expect.soft(await committed([itsRowDeleted]), "its clients row deleted, committed").toEqual([...asExpected([itsRowDeleted]), "commit: 23503 relationships_client_fkey"]);
      expect.soft(await standing(), "the pair after that commit").toEqual(thePair);
      expect.soft(await committed(deletedAndWrittenAgain), "its clients row deleted and a new pair written, committed").toEqual([...asExpected(deletedAndWrittenAgain), "commit: 23503 relationships_client_fkey"]);
      expect.soft(await standing(), "the pair after that commit").toEqual(thePair);
    } finally {
      removed = await committed(removing);
    }
    expect(removed, "the removal by key took the pair's four rows").toEqual([...asExpected(removing), `commit: ${ACCEPTED}`]);
    expect(await standing()).toEqual({ companies: [], parties: [], relationships: [], clients: [] });
  });
}
