import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, type Act } from "../fixtures/the-owners-acts.ts";
import { APR, FEB, JAN, MAR, THE_HOLDING, authority, channel, company, contact, inserted, keysOf, party, relationship, use } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.11 and §7: what the database does not hold, held as it is — each case named OPEN, with the
// door that closes it. Each is the owner's act in a transaction rolled back: nothing of it stays. When its door lands,
// the case is turned, by that door's contract, into the refusal it then owes.

export function whatStaysOpen(aCase: Step): void {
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

  aCase("T1.11 OPEN until stage 2's ending door (§7): an authority stands open after its relationship has ended — a partner relationship ended in March, the authority its contact holds for it still open, read back", LOOK_MS, async () => {
    const K = keysOf(11, 2);
    const partnerOf = relationship(K(4), K(1), K(3), "partner", null, JAN);
    const itsAuthority = authority(K(6), K(5), K(4), K(3), JAN);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: a store", inserted("parties", party(K(3), "organisation", "A store")), ACCEPTED],
      ["set-up: the store, a partner of the brand", inserted("relationships", partnerOf), ACCEPTED],
      ["set-up: the store's contact", inserted("contacts", contact(K(5), K(3), "Ali", "ali@t1-11-2.example")), ACCEPTED],
      ["set-up: its authority for the partner relationship", inserted("contact_authorities", itsAuthority), ACCEPTED],
      ["the partner relationship ended", ["update os.relationships set ends_at = $2 where id = $1", [K(4), MAR]], ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(4)])).toEqual([{ ...partnerOf, ends_at: MAR }]);
      expect(await byKeys(owner, "os.contact_authorities", [K(6)])).toEqual([itsAuthority]);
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
      expect(await byKeys(owner, "os.companies", [THE_HOLDING])).toEqual([{ id: THE_HOLDING, slug: "dxb-global", name: "DxB Global", kind: "holding", currency: "EUR", jurisdiction: "AE" }]);
    });
    await actedOut([], async (owner) => {
      expect(await byKeys(owner, "os.companies", [THE_HOLDING])).toEqual([{ id: THE_HOLDING, slug: "dxb-global", name: "DxB Global", kind: "holding", currency: null, jurisdiction: null }]);
    });
  });
}
