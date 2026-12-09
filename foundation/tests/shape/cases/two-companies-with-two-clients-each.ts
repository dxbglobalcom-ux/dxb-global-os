import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, stands, type Act } from "../fixtures/the-owners-acts.ts";
import { clientsRow, company, inserted, keysOf, party, relationship } from "../fixtures/the-shape.ts";
import { aClientTable } from "./what-later-tables-will-point-at.ts";

// Piece 17's BUILD row: "two example companies with two clients each, made by the test for itself" — the shape a
// later piece's two-company cases stand on (SPEC §5 T1.4 and T1.5). Two brands, four parties, four client
// relationships each with its os.clients row, all written by the case under keys of its own in its transaction,
// which is rolled back; then a table of the case's own, whole as T1.5's client table (`aClientTable`), takes each
// client with its own company and refuses it with the other. One party is then made a client of the second brand
// too: one party, two client relationships, two clients rows under two keys — each key bound to its one company.

const OF_TWO = "os.t1_5_of_two";

export function twoCompaniesWithTwoClientsEach(aCase: Step): void {
  aCase("T1.5 two companies with two clients each, made by the case for itself: two brands, four parties, four client relationships each with its clients row — accepted, every constraint asked, each of the four read back; on a table of the case's own under the key onto os.clients (company_id, id), each client is taken with its own company and refused with the other — all four cross pairs (23503 t1_5_of_two_fkey); one of the four parties made a client of the other brand too is two clients rows under two keys, one per company — its new key taken with the other brand and refused with the first, its first key still refused with the other brand; the table does not stand after", LOOK_MS, async () => {
    const K = keysOf(5, 4);
    const [brandA, brandB] = [company(K(1), "brand"), company(K(2), "brand")];
    // The four clients: key, brand, party — the client relationship's key being its clients row's.
    const four = [
      { key: K(11), brand: K(1), party: K(3) },
      { key: K(12), brand: K(1), party: K(4) },
      { key: K(13), brand: K(2), party: K(5) },
      { key: K(14), brand: K(2), party: K(6) },
    ] as const;
    const otherThan = (brand: string): string => (brand === K(1) ? K(2) : K(1));
    // The first party, a client of the first brand, made a client of the second brand too, under a key of its own.
    const again = { key: K(15), brand: K(2), party: K(3) };
    const relationshipOf = (c: { key: string; brand: string; party: string }) => relationship(c.key, c.brand, c.party, "client", c.key);
    const clientsRowOf = (c: { key: string; brand: string; party: string }) => clientsRow(c.key, c.brand, c.party);
    const pair = (company_id: string, client_id: string) => [`insert into ${OF_TWO} (company_id, client_id) values ($1, $2)`, [company_id, client_id]] as const;
    const acts: Act[] = [
      ["set-up: brand A", inserted("companies", brandA), ACCEPTED],
      ["set-up: brand B", inserted("companies", brandB), ACCEPTED],
      ...[3, 4, 5, 6].map((n): Act => [`set-up: party ${n - 2}`, inserted("parties", party(K(n), "organisation", `Client ${n - 2}`)), ACCEPTED]),
      ...four.flatMap((c, at): Act[] => [
        [`client ${at + 1}: the client relationship`, inserted("relationships", relationshipOf(c)), ACCEPTED],
        [`client ${at + 1}: its clients row`, inserted("clients", clientsRowOf(c)), ACCEPTED],
      ]),
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
      ["the client relationship's key onto its clients row deferred again, as a transaction begins it", "set constraints os.relationships_client_fkey deferred", ACCEPTED],
      [`the table ${OF_TWO}, whole`, aClientTable(OF_TWO), ACCEPTED],
      ...four.map((c, at): Act => [`client ${at + 1} with its own brand`, pair(c.brand, c.key), ACCEPTED, 1]),
      ...four.map((c, at): Act => [`client ${at + 1} with the other brand`, pair(otherThan(c.brand), c.key), "23503 t1_5_of_two_fkey"]),
      ["party 1 made a client of brand B too: the client relationship", inserted("relationships", relationshipOf(again)), ACCEPTED],
      ["party 1 made a client of brand B too: its clients row", inserted("clients", clientsRowOf(again)), ACCEPTED],
      ["every constraint asked again", "set constraints all immediate", ACCEPTED],
      ["party 1's key with brand B, with brand B", pair(again.brand, again.key), ACCEPTED, 1],
      ["party 1's key with brand B, with brand A", pair(K(1), again.key), "23503 t1_5_of_two_fkey"],
      ["party 1's key with brand A, with brand B — party 1 now a client of brand B too", pair(K(2), K(11)), "23503 t1_5_of_two_fkey"],
    ];
    await actedOut(acts, async (owner) => {
      const keys = [...four.map((c) => c.key), again.key];
      expect(await byKeys(owner, "os.relationships", keys)).toEqual([...four, again].map(relationshipOf));
      expect(await byKeys(owner, "os.clients", keys)).toEqual([...four, again].map((c) => ({ ...clientsRowOf(c), kind: "client" })));
      expect(await rowsOf(owner, "os.clients", "t.party_id = $1 order by t.company_id", [K(3)])).toEqual([
        { id: K(11), company_id: K(1), party_id: K(3), kind: "client" },
        { id: K(15), company_id: K(2), party_id: K(3), kind: "client" },
      ]);
      expect(await rowsOf(owner, OF_TWO, "true order by t.client_id")).toEqual([...four, again].map((c) => ({ company_id: c.brand, client_id: c.key })));
    });
    expect(await stands(OF_TWO)).toBe(false);
  });
}
