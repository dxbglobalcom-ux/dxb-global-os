import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, type Act } from "../fixtures/the-owners-acts.ts";
import { channel, company, inserted, keysOf, party } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.7: the channels — one real account on a platform, one row in the holding, known by its
// platform and the platform's own stable name for it, with its holder (§2 decision 11). Every account's name here is
// the case's own, so no other case's account meets it. The expected answers are written here by hand from the
// contract and settled at evidence/TRIAL-2.md; each accepted row is read back whole.

export function theChannels(aCase: Step): void {
  aCase("T1.7 one account is one row: one account twice refused — under another key, and held by a party (23505 channels_account_key); a second account on the same platform accepted; an account held by a party accepted; no holder and two holders refused (23514 channels_holder_check) — each accepted row read back", LOOK_MS, async () => {
    const K = keysOf(7, 1);
    const mailbox = channel(K(10), "mail", "info@t1-7-1.example", "mailbox", { company: K(1) });
    const second = channel(K(11), "mail", "sales@t1-7-1.example", "mailbox", { company: K(1) });
    const aPartys = channel(K(12), "web", "shop.t1-7-1.example", "store", { party: K(2) }, "DE");
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: a person", inserted("parties", party(K(2), "person", "A person")), ACCEPTED],
      ["a mailbox", inserted("channels", mailbox), ACCEPTED],
      ["the same mailbox under another key", inserted("channels", { ...mailbox, id: K(13) }), "23505 channels_account_key"],
      ["the same mailbox, held by the person", inserted("channels", { ...mailbox, id: K(14), holder_company_id: null, holder_party_id: K(2) }), "23505 channels_account_key"],
      ["a second mailbox on the same platform", inserted("channels", second), ACCEPTED],
      ["a store held by the person", inserted("channels", aPartys), ACCEPTED],
      ["an account with no holder", inserted("channels", { ...channel(K(15), "web", "none.t1-7-1.example", "site", { company: K(1) }), holder_company_id: null }), "23514 channels_holder_check"],
      ["an account with two holders", inserted("channels", { ...channel(K(16), "web", "two.t1-7-1.example", "site", { company: K(1) }), holder_party_id: K(2) }), "23514 channels_holder_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channels", [10, 11, 12, 13, 14, 15, 16].map(K))).toEqual([mailbox, second, aPartys]);
    });
  });

  aCase("T1.7 an account's name is one within its platform, not across platforms: shape-t1-7.example on mail and on web, held by one brand — two accounts, both accepted and read back, the one key being the platform and the name together", LOOK_MS, async () => {
    const K = keysOf(7, 4);
    const onMail = channel(K(10), "mail", "shape-t1-7.example", "mailbox", { company: K(1) });
    const onWeb = channel(K(11), "web", "shape-t1-7.example", "site", { company: K(1) });
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["shape-t1-7.example on mail", inserted("channels", onMail), ACCEPTED],
      ["shape-t1-7.example on web", inserted("channels", onWeb), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.channels", "t.platform_ref = $1 order by t.platform", ["shape-t1-7.example"])).toEqual([onMail, onWeb]);
    });
  });

  aCase("T1.7 the account's own name: a mailbox's address and a site's host with a capital refused (23514 channels_ref_case_check); a name that is empty, or holds a space at its start, inside or at its end, a tab, or a line end at either end, refused (23514 channels_ref_check); an address and a host in small letters accepted and read back", LOOK_MS, async () => {
    const K = keysOf(7, 2);
    const address = channel(K(10), "mail", "info@t1-7-2.example", "mailbox", { company: K(1) });
    const host = channel(K(11), "web", "shop.t1-7-2.example", "site", { company: K(1) });
    const named = (n: number, platform: string, ref: string) => inserted("channels", channel(K(n), platform, ref, platform === "mail" ? "mailbox" : "site", { company: K(1) }));
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["an address in small letters", inserted("channels", address), ACCEPTED],
      ["a host in small letters", inserted("channels", host), ACCEPTED],
      ["a mailbox's address with a capital", named(12, "mail", "Info@t1-7-2.example"), "23514 channels_ref_case_check"],
      ["a site's host with a capital", named(13, "web", "Shop.t1-7-2.example"), "23514 channels_ref_case_check"],
      ["an empty name", named(14, "mail", ""), "23514 channels_ref_check"],
      ["a space at its start", named(15, "mail", " desk@t1-7-2.example"), "23514 channels_ref_check"],
      ["a space inside", named(16, "mail", "desk @t1-7-2.example"), "23514 channels_ref_check"],
      ["a space at its end", named(17, "web", "desk.t1-7-2.example "), "23514 channels_ref_check"],
      ["a tab inside", named(18, "web", "desk.t1-7-2\t.example"), "23514 channels_ref_check"],
      ["a line end at its end", named(19, "mail", "desk@t1-7-2.example\n"), "23514 channels_ref_check"],
      ["a line end at its start", named(20, "web", "\ndesk.t1-7-2.example"), "23514 channels_ref_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channels", Array.from({ length: 11 }, (_, at) => K(at + 10)))).toEqual([address, host]);
    });
  });

  aCase("T1.7 the vocabularies and the country: a platform outside its vocabulary, instagram, refused (23503 channels_platform_fkey) and a kind outside its, shop (23503 channels_kind_fkey); a country de or DEU refused (23514 channels_country_check); a country DE and no country accepted and read back", LOOK_MS, async () => {
    const K = keysOf(7, 3);
    const inGermany = channel(K(10), "web", "de.t1-7-3.example", "site", { company: K(1) }, "DE");
    const nowhere = channel(K(11), "web", "any.t1-7-3.example", "site", { company: K(1) }, null);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["a platform outside its vocabulary: instagram", inserted("channels", channel(K(12), "instagram", "t1_7_3", "social", { company: K(1) })), "23503 channels_platform_fkey"],
      ["a kind outside its vocabulary: shop", inserted("channels", channel(K(13), "web", "shop.t1-7-3.example", "shop", { company: K(1) })), "23503 channels_kind_fkey"],
      ["a country in small letters: de", inserted("channels", channel(K(14), "web", "de2.t1-7-3.example", "site", { company: K(1) }, "de")), "23514 channels_country_check"],
      ["a country of three letters: DEU", inserted("channels", channel(K(15), "web", "de3.t1-7-3.example", "site", { company: K(1) }, "DEU")), "23514 channels_country_check"],
      ["a country DE", inserted("channels", inGermany), ACCEPTED],
      ["no country", inserted("channels", nowhere), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channels", [10, 11, 12, 13, 14, 15].map(K))).toEqual([inGermany, nowhere]);
    });
  });
}
