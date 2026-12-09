import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, asTheOwner, byKeys, rowsOf, type Act } from "../fixtures/the-owners-acts.ts";
import { THE_HOLDING, company, inserted, keysOf } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.1: the companies — the holding itself, one row, and its legal companies and brands (§2
// decisions 2 to 4). Each refused row breaks the one rule it is named for; the expected answers are written here by
// hand from the contract and settled at evidence/TRIAL-2.md; each accepted row is read back whole by its key.

export function theCompanies(aCase: Step): void {
  aCase("T1.1 the seeded row, exactly: key 00000000-0000-4000-8000-000000000101, slug dxb-global, name DxB Global, kind holding, no currency, no jurisdiction — every column read; and it is the only row of kind holding", LOOK_MS, async () => {
    await asTheOwner(async (owner) => {
      expect(await rowsOf(owner, "os.companies", "t.id = $1", [THE_HOLDING])).toEqual([
        { id: THE_HOLDING, slug: "dxb-global", name: "DxB Global", kind: "holding", currency: null, jurisdiction: null },
      ]);
      expect(await columnOf(owner, "select c.id::pg_catalog.text from os.companies c where c.kind = 'holding'")).toEqual([THE_HOLDING]);
    });
  });

  aCase("T1.1 the kinds: a second holding refused, with or without a currency (23505 companies_one_root); a legal company without a currency, without a jurisdiction, or without either refused (23514 companies_legal_check); a brand without them and a legal company with both accepted, read back; a kind of no unit — department, Brand — refused (23514 companies_kind_check)", LOOK_MS, async () => {
    const K = keysOf(1, 2);
    const brand = company(K(1), "brand");
    const legal = company(K(2), "legal", "EUR", "DE");
    const acts: Act[] = [
      ["a second holding", inserted("companies", company(K(3), "holding")), "23505 companies_one_root"],
      ["a second holding with a currency and a jurisdiction", inserted("companies", company(K(4), "holding", "EUR", "DE")), "23505 companies_one_root"],
      ["a legal company without a currency", inserted("companies", company(K(5), "legal", null, "DE")), "23514 companies_legal_check"],
      ["a legal company without a jurisdiction", inserted("companies", company(K(6), "legal", "EUR", null)), "23514 companies_legal_check"],
      ["a legal company without either", inserted("companies", company(K(7), "legal")), "23514 companies_legal_check"],
      ["a brand without either", inserted("companies", brand), ACCEPTED],
      ["a legal company with both", inserted("companies", legal), ACCEPTED],
      ["a kind of no unit: department", inserted("companies", company(K(8), "department")), "23514 companies_kind_check"],
      ["a kind spelled otherwise: Brand", inserted("companies", company(K(9), "Brand")), "23514 companies_kind_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.companies", [K(1), K(2), K(3), K(4), K(5), K(6), K(7), K(8), K(9)])).toEqual([brand, legal]);
    });
  });

  aCase("T1.1 the code forms: currency EUR with jurisdiction DE, and AED with AE-DU, accepted and read back; a currency eur, EURO or EU refused (23514 companies_currency_check); a jurisdiction de, DEU, AE-du or AE-DUBA refused (23514 companies_jurisdiction_check)", LOOK_MS, async () => {
    const K = keysOf(1, 3);
    const inEuros = company(K(1), "legal", "EUR", "DE");
    const inDirhams = company(K(2), "legal", "AED", "AE-DU");
    const acts: Act[] = [
      ["a currency EUR, a jurisdiction DE", inserted("companies", inEuros), ACCEPTED],
      ["a currency AED, a jurisdiction with a subdivision AE-DU", inserted("companies", inDirhams), ACCEPTED],
      ["a currency in small letters: eur", inserted("companies", company(K(3), "legal", "eur", "DE")), "23514 companies_currency_check"],
      ["a currency of four letters: EURO", inserted("companies", company(K(4), "legal", "EURO", "DE")), "23514 companies_currency_check"],
      ["a currency of two letters: EU", inserted("companies", company(K(5), "legal", "EU", "DE")), "23514 companies_currency_check"],
      ["a jurisdiction in small letters: de", inserted("companies", company(K(6), "legal", "EUR", "de")), "23514 companies_jurisdiction_check"],
      ["a jurisdiction of three letters: DEU", inserted("companies", company(K(7), "legal", "EUR", "DEU")), "23514 companies_jurisdiction_check"],
      ["a subdivision in small letters: AE-du", inserted("companies", company(K(8), "legal", "AED", "AE-du")), "23514 companies_jurisdiction_check"],
      ["a subdivision of four: AE-DUBA", inserted("companies", company(K(9), "legal", "AED", "AE-DUBA")), "23514 companies_jurisdiction_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.companies", [K(1), K(2), K(3), K(4), K(5), K(6), K(7), K(8), K(9)])).toEqual([inEuros, inDirhams]);
    });
  });

  aCase("T1.1 the slug and the name: one slug twice, and the holding's slug again, refused (23505 companies_slug_key); a slug with a capital, a space, an underscore, two hyphens in a row, a hyphen at either end, a letter outside a to z, or none at all refused (23514 companies_slug_check); a name that is empty, or opens or ends with a space, a tab or a line end, refused (23514 companies_name_check); a name with a space inside accepted and read back", LOOK_MS, async () => {
    const K = keysOf(1, 4);
    const spaced = { ...company(K(1), "brand"), name: "Outlet Euro" };
    const once = company(K(2), "brand");
    const sluggedAs = (n: number, slug: string) => inserted("companies", { ...company(K(n), "brand"), slug });
    const namedAs = (n: number, name: string) => inserted("companies", { ...company(K(n), "brand"), name });
    const acts: Act[] = [
      ["a name with a space inside", inserted("companies", spaced), ACCEPTED],
      ["a slug of small letters, digits and single hyphens", inserted("companies", once), ACCEPTED],
      ["the same slug again, under another key", sluggedAs(3, String(once.slug)), "23505 companies_slug_key"],
      ["the holding's slug again", sluggedAs(4, "dxb-global"), "23505 companies_slug_key"],
      ["a slug with a capital: Outlet-Euro", sluggedAs(5, "Outlet-Euro"), "23514 companies_slug_check"],
      ["a slug with a space", sluggedAs(6, "outlet euro"), "23514 companies_slug_check"],
      ["a slug with an underscore", sluggedAs(7, "outlet_euro"), "23514 companies_slug_check"],
      ["a slug with two hyphens in a row", sluggedAs(8, "outlet--euro"), "23514 companies_slug_check"],
      ["a slug that opens with a hyphen", sluggedAs(9, "-outlet"), "23514 companies_slug_check"],
      ["a slug that ends with a hyphen", sluggedAs(10, "outlet-"), "23514 companies_slug_check"],
      ["a slug with a letter outside a to z", sluggedAs(11, "çarşı"), "23514 companies_slug_check"],
      ["an empty slug", sluggedAs(12, ""), "23514 companies_slug_check"],
      ["an empty name", namedAs(13, ""), "23514 companies_name_check"],
      ["a name that opens with a space", namedAs(14, " Outlet"), "23514 companies_name_check"],
      ["a name that ends with a space", namedAs(15, "Outlet "), "23514 companies_name_check"],
      ["a name that opens with a tab", namedAs(16, "\tOutlet"), "23514 companies_name_check"],
      ["a name that ends with a tab", namedAs(17, "Outlet\t"), "23514 companies_name_check"],
      ["a name that opens with a line end", namedAs(18, "\nOutlet"), "23514 companies_name_check"],
      ["a name that ends with a line end", namedAs(19, "Outlet\n"), "23514 companies_name_check"],
    ];
    await actedOut(acts, async (owner) => {
      const keys = Array.from({ length: 19 }, (_, at) => K(at + 1));
      expect(await byKeys(owner, "os.companies", keys)).toEqual([spaced, once]);
    });
  });
}
