import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { THE_GUARD, actedOut as guarded } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, type Act } from "../fixtures/the-owners-acts.ts";
import { APR, FEB, JAN, MAR, THE_HOLDING, authority, channel, clientsRow, company, contact, inserted, keysOf, party, relationship, use } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.11 and §7: what the database does not hold, held as it is — each case named OPEN, with what
// closes it: stage 2's ending door (rows of one identity that overlap, an end written back in time), stage 2's
// company door (the holding's row, a company's kind), stage 2's client door (a client's lasting key); the
// identity of a use and of an authority and their ends are piece 19's (cases/what-stays-open-until-piece-19.ts). One
// case is no gap but §7's reading: an authority is not ended by its relationship's end. Each is the owner's act in a
// transaction rolled back: nothing of it stays. When its door lands, the case is turned, by that door's contract,
// into the refusal it then owes.

/** The seeded row of the holding, as the chain seeds it (SPEC §2 decision 2). */
const THE_SEEDED_HOLDING = { id: THE_HOLDING, slug: "dxb-global", name: "DxB Global", kind: "holding", currency: null, jurisdiction: null };

/** In force at $2, as §2 decision 8 reads a row: starts_at <= t and (ends_at is null or t < ends_at) — asked of an authority's row, of its relationship's, and of both. */
const IN_FORCE = `
select (a.starts_at <= $2 and (a.ends_at is null or $2 < a.ends_at)) as the_authoritys_row,
       (r.starts_at <= $2 and (r.ends_at is null or $2 < r.ends_at)) as the_relationships_row,
       (a.starts_at <= $2 and (a.ends_at is null or $2 < a.ends_at) and r.starts_at <= $2 and (r.ends_at is null or $2 < r.ends_at)) as both_rows
  from os.contact_authorities a join os.relationships r on r.id = a.relationship_id
 where a.id = $1`;

export function whatStaysOpen(aCase: Step): void {
  // With no authority or use yet, only the guards can refuse either move.
  aCase("T1.11 held since piece 24. A contact cannot move to another party and an account cannot move to another platform", LOOK_MS, async () => {
    const K = keysOf(11, 24);
    const person = contact(K(3), K(1), "Ali", null);
    const site = channel(K(4), "web", "site.t1-11-24.example", "site", { party: K(1) });
    await guarded([
      ["the party", inserted("parties", party(K(1), "organisation")), ACCEPTED],
      ["another party", inserted("parties", party(K(2), "organisation")), ACCEPTED],
      ["a contact", inserted("contacts", person), ACCEPTED],
      ["an account", inserted("channels", site), ACCEPTED],
      ["the contact moved", ["update os.contacts set party_id = $2 where id = $1", [K(3), K(2)]], THE_GUARD.fixed("contacts", "party_id")],
      ["the account moved", ["update os.channels set platform = 'mail' where id = $1", [K(4)]], THE_GUARD.fixed("channels", "platform")],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ], async (owner) => {
      expect(await byKeys(owner, "os.contacts", [K(3)])).toEqual([person]);
      expect(await byKeys(owner, "os.channels", [K(4)])).toEqual([site]);
    });
  });

  aCase("T1.11 OPEN until stage 2's ending door (§2 decision 8): two closed uses of one identity that overlap are accepted — the brand's own use of its site from January to March and again from February to April both stand, read back", LOOK_MS, async () => {
    const K = keysOf(11, 1);
    const early = use(K(10), K(3), K(1), "own", null, "manager", JAN, MAR);
    const overlapping = use(K(11), K(3), K(1), "own", null, "staff", FEB, APR);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: its site", inserted("channels", channel(K(3), "web", "site.t1-11-1.example", "site", { company: K(1) })), ACCEPTED],
      ["a closed use of the brand's own, January to March", inserted("channel_uses", early), ACCEPTED],
      ["a closed use of the same identity, February to April", inserted("channel_uses", overlapping), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channel_uses", [K(10), K(11)])).toEqual([early, overlapping]);
    });
  });

  aCase("T1.11 OPEN until stage 2's ending door (§2 decision 8): a closed use and an open use of one identity that overlap — the brand's own use of its site from January to March, and an open one from February — both accepted, read back; in the middle of February both are in force", LOOK_MS, async () => {
    const K = keysOf(11, 5);
    const closed = use(K(10), K(3), K(1), "own", null, "manager", JAN, MAR);
    const open = use(K(11), K(3), K(1), "own", null, "staff", FEB);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: its site", inserted("channels", channel(K(3), "web", "site.t1-11-5.example", "site", { company: K(1) })), ACCEPTED],
      ["a closed use of the brand's own, January to March", inserted("channel_uses", closed), ACCEPTED],
      ["an open use of the same identity, from February", inserted("channel_uses", open), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channel_uses", [K(10), K(11)])).toEqual([closed, open]);
      const inForce = "t.channel_id = $1 and t.company_id = $2 and t.client_id is null and t.starts_at <= $3 and (t.ends_at is null or $3 < t.ends_at) order by t.id";
      expect(await rowsOf(owner, "os.channel_uses", inForce, [K(3), K(1), "2026-02-15T00:00:00+00:00"])).toEqual([closed, open]);
    });
  });

  aCase("T1.11 held as it is, by §7's reading — nothing ends an authority when its relationship ends, and nothing is to close: what is in force is read with both rows. A partner relationship ended in March; the authority its contact holds for it still reads open; asked in February, the in-force question starts_at <= t and (ends_at is null or t < ends_at) answers yes of each row and of both; asked in April, after the end, yes of the authority's own row and no of the relationship's — so no of both: the authority is in force for no one", LOOK_MS, async () => {
    const K = keysOf(11, 2);
    const partnerOf = relationship(K(4), K(1), K(3), "partner", null, JAN);
    const itsAuthority = authority(K(6), K(5), K(4), K(3), JAN);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: a store", inserted("parties", party(K(3), "organisation", "A store")), ACCEPTED],
      ["set-up: the store, a partner of the brand", inserted("relationships", partnerOf), ACCEPTED],
      ["set-up: the store's contact", inserted("contacts", contact(K(5), K(3), "Ali", "ali@t1-11-2.example")), ACCEPTED],
      ["set-up: its authority for the partner relationship", inserted("contact_authorities", itsAuthority), ACCEPTED],
      ["the partner relationship ended in March", ["update os.relationships set ends_at = $2 where id = $1", [K(4), MAR]], ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(4)])).toEqual([{ ...partnerOf, ends_at: MAR }]);
      expect(await byKeys(owner, "os.contact_authorities", [K(6)])).toEqual([itsAuthority]);
      expect((await owner.query(IN_FORCE, [K(6), FEB])).rows, "in February").toEqual([{ the_authoritys_row: true, the_relationships_row: true, both_rows: true }]);
      expect((await owner.query(IN_FORCE, [K(6), APR])).rows, "in April").toEqual([{ the_authoritys_row: true, the_relationships_row: false, both_rows: false }]);
    });
  });

  aCase("T1.11 OPEN until stage 2's company door (§2 decision 4): a company no home names is turned from brand to legal — a brand carrying a currency and a jurisdiction, no home naming it, read back legal", LOOK_MS, async () => {
    const K = keysOf(11, 3);
    const brand = company(K(1), "brand", "EUR", "DE");
    const acts: Act[] = [
      ["set-up: a brand no home names, carrying a currency and a jurisdiction", inserted("companies", brand), ACCEPTED],
      ["the brand turned legal", ["update os.companies set kind = 'legal' where id = $1", [K(1)]], ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.companies", [K(1)])).toEqual([{ ...brand, kind: "legal" }]);
    });
  });

  aCase("T1.11 OPEN until stage 2's company door, on his word (§2 decision 2, §7): the holding's row takes a currency, and a jurisdiction — read back so; rolled back, so the seeded row stays as it was seeded", LOOK_MS, async () => {
    const acts: Act[] = [
      ["the holding's row given a currency", ["update os.companies set currency = 'EUR' where id = $1", [THE_HOLDING]], ACCEPTED],
      ["the holding's row given a jurisdiction", ["update os.companies set jurisdiction = 'AE' where id = $1", [THE_HOLDING]], ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.companies", [THE_HOLDING])).toEqual([{ ...THE_SEEDED_HOLDING, currency: "EUR", jurisdiction: "AE" }]);
    });
    await actedOut([], async (owner) => {
      expect(await byKeys(owner, "os.companies", [THE_HOLDING])).toEqual([THE_SEEDED_HOLDING]);
    });
  });

  aCase("T1.11 OPEN until stage 2's company door (§2 decision 2: the holding is one row, and stays itself): the holding's row turned brand and a new holding written beside it — both accepted, the new one then the only holding, read back; in a transaction of its own the holding's row deleted — accepted, nothing under its key; each rolled back, and a fresh session reads the seeded row untouched, the one holding", LOOK_MS, async () => {
    const K = keysOf(11, 6);
    const anotherHolding = company(K(1), "holding");
    const holdings = "select c.id::pg_catalog.text from os.companies c where c.kind = 'holding'";
    await actedOut(
      [
        ["the holding's row turned brand", ["update os.companies set kind = 'brand' where id = $1", [THE_HOLDING]], ACCEPTED],
        ["a new holding beside it", inserted("companies", anotherHolding), ACCEPTED],
      ],
      async (owner) => {
        expect(await byKeys(owner, "os.companies", [THE_HOLDING, K(1)])).toEqual([{ ...THE_SEEDED_HOLDING, kind: "brand" }, anotherHolding]);
        expect(await columnOf(owner, holdings)).toEqual([K(1)]);
      },
    );
    await actedOut([["the holding's row deleted", ["delete from os.companies where id = $1", [THE_HOLDING]], ACCEPTED]], async (owner) => {
      expect(await byKeys(owner, "os.companies", [THE_HOLDING])).toEqual([]);
    });
    await actedOut([], async (owner) => {
      expect(await byKeys(owner, "os.companies", [THE_HOLDING, K(1)])).toEqual([THE_SEEDED_HOLDING]);
      expect(await columnOf(owner, holdings)).toEqual([THE_HOLDING]);
    });
  });

  aCase("T1.11 OPEN until stage 2's client door (§2 decision 7: a client keeps one key, ever): a client's pair with nothing hanging on it, deleted in one transaction — its clients row, then its relationship — and written again under a new key for the same company and party: each act accepted, every constraint asked and accepted; the party is then the company's client under the new key alone, read back", LOOK_MS, async () => {
    const K = keysOf(11, 7);
    const first = relationship(K(3), K(1), K(2), "client", K(3));
    const again = relationship(K(4), K(1), K(2), "client", K(4));
    const acts: Act[] = [
      ["set-up: a legal company", inserted("companies", company(K(1), "legal", "EUR", "DE")), ACCEPTED],
      ["set-up: a store", inserted("parties", party(K(2), "organisation", "A store")), ACCEPTED],
      ["set-up: the store, a client of the legal company", inserted("relationships", first), ACCEPTED],
      ["set-up: its clients row", inserted("clients", clientsRow(K(3), K(1), K(2))), ACCEPTED],
      ["set-up: every constraint asked — the pair standing", "set constraints all immediate", ACCEPTED],
      ["set-up: the client relationship's key onto its clients row deferred again, as a transaction begins it", "set constraints os.relationships_client_fkey deferred", ACCEPTED],
      ["the clients row deleted", ["delete from os.clients where id = $1", [K(3)]], ACCEPTED],
      ["its relationship deleted", ["delete from os.relationships where id = $1", [K(3)]], ACCEPTED],
      ["the same company and party, a client again under a new key", inserted("relationships", again), ACCEPTED],
      ["its clients row", inserted("clients", clientsRow(K(4), K(1), K(2))), ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.relationships", "t.company_id = $1 and t.party_id = $2 order by t.id", [K(1), K(2)])).toEqual([again]);
      expect(await rowsOf(owner, "os.clients", "t.company_id = $1 and t.party_id = $2 order by t.id", [K(1), K(2)])).toEqual([{ ...clientsRow(K(4), K(1), K(2)), kind: "client" }]);
    });
  });
}
