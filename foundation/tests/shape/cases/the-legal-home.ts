import type { Client } from "pg";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, type Act } from "../fixtures/the-owners-acts.ts";
import { THE_HOLDING, company, home, inserted, keysOf, type Row } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.2: the legal home — which legal company contracts and is paid for a brand or for the holding,
// from which day (§2 decisions 4 and 5): effective-dated, one row per company and day, its two composite keys carrying
// each side's kind. A home is written as a door writes it, its legal_kind left to the table; read back, the table has
// said `legal`. The expected answers are written here by hand from the contract and settled at evidence/TRIAL-2.md.

const HOMES = "os.company_legal_homes";

/** A home as the table reads it back: the row written, and the constant the table adds. */
const asRead = (written: Row): Row => ({ ...written, legal_kind: "legal" });

/** The homes of these companies, by company and day. */
const homesOf = (owner: Client, companies: readonly string[]) =>
  rowsOf(owner, HOMES, "t.company_id = any($1::pg_catalog.uuid[]) order by t.company_id, t.starts_on", [companies]);

export function theLegalHome(aCase: Step): void {
  aCase("T1.2 homes that stand: a brand's home at a legal company accepted; a second row of it on the same day refused (23505 company_legal_homes_pkey); from a later day a row that names none, and from a later day still a home at another legal company, accepted; the holding's own home accepted; an infinite day and a day before every day refused (23514 company_legal_homes_starts_check); a brand with no row at all stands once every constraint is asked — each row read back", LOOK_MS, async () => {
    const K = keysOf(2, 1);
    const brand = company(K(1), "brand");
    const legal = company(K(2), "legal", "EUR", "DE");
    const otherLegal = company(K(3), "legal", "AED", "AE-DU");
    const homeless = company(K(4), "brand");
    const atTheLegal = home(K(1), "brand", "2026-01-01", K(2));
    const atNone = home(K(1), "brand", "2026-03-01", null);
    const atTheOther = home(K(1), "brand", "2026-05-01", K(3));
    const theHoldingsOwn = home(THE_HOLDING, "holding", "2026-01-01", K(2));
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", brand), ACCEPTED],
      ["set-up: a legal company", inserted("companies", legal), ACCEPTED],
      ["set-up: another legal company", inserted("companies", otherLegal), ACCEPTED],
      ["set-up: a brand no home names", inserted("companies", homeless), ACCEPTED],
      ["the brand's home at the legal company", inserted("company_legal_homes", atTheLegal), ACCEPTED],
      ["a second home of the brand on the same day", inserted("company_legal_homes", home(K(1), "brand", "2026-01-01", K(3))), "23505 company_legal_homes_pkey"],
      ["from a later day, a row that names none", inserted("company_legal_homes", atNone), ACCEPTED],
      ["from a later day still, a home at the other legal company", inserted("company_legal_homes", atTheOther), ACCEPTED],
      ["the holding's own home", inserted("company_legal_homes", theHoldingsOwn), ACCEPTED],
      ["an infinite day", inserted("company_legal_homes", home(K(1), "brand", "infinity", K(2))), "23514 company_legal_homes_starts_check"],
      ["a day before every day", inserted("company_legal_homes", home(K(1), "brand", "-infinity", K(2))), "23514 company_legal_homes_starts_check"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await homesOf(owner, [THE_HOLDING, K(1), K(4)])).toEqual([asRead(theHoldingsOwn), asRead(atTheLegal), asRead(atNone), asRead(atTheOther)]);
      expect(await byKeys(owner, "os.companies", [K(4)])).toEqual([homeless]);
    });
  });

  aCase("T1.2 a home names a legal company and nothing else, by the database: a brand's home at a brand, or at the holding, refused (23503 company_legal_homes_legal_fkey), and at a brand with its legal_kind written brand by hand (23514 company_legal_homes_legal_kind_check); the legal company a home names cannot be turned brand (23503 company_legal_homes_legal_fkey) — the home and the legal company read back as written", LOOK_MS, async () => {
    const K = keysOf(2, 2);
    const brand = company(K(1), "brand");
    const otherBrand = company(K(2), "brand");
    const legal = company(K(3), "legal", "EUR", "DE");
    const atTheLegal = home(K(1), "brand", "2026-01-01", K(3));
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", brand), ACCEPTED],
      ["set-up: another brand", inserted("companies", otherBrand), ACCEPTED],
      ["set-up: a legal company", inserted("companies", legal), ACCEPTED],
      ["set-up: the brand's home at the legal company", inserted("company_legal_homes", atTheLegal), ACCEPTED],
      ["the brand's home at the other brand", inserted("company_legal_homes", home(K(1), "brand", "2026-02-01", K(2))), "23503 company_legal_homes_legal_fkey"],
      ["the brand's home at the holding", inserted("company_legal_homes", home(K(1), "brand", "2026-02-01", THE_HOLDING)), "23503 company_legal_homes_legal_fkey"],
      ["the brand's home at the other brand, legal_kind written brand by hand", inserted("company_legal_homes", { ...home(K(1), "brand", "2026-02-01", K(2)), legal_kind: "brand" }), "23514 company_legal_homes_legal_kind_check"],
      ["the legal company the home names, turned brand", ["update os.companies set kind = 'brand' where id = $1", [K(3)]], "23503 company_legal_homes_legal_fkey"],
      ["the same, its currency and jurisdiction taken off", ["update os.companies set kind = 'brand', currency = null, jurisdiction = null where id = $1", [K(3)]], "23503 company_legal_homes_legal_fkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await homesOf(owner, [K(1)])).toEqual([asRead(atTheLegal)]);
      expect(await byKeys(owner, "os.companies", [K(3)])).toEqual([legal]);
    });
  });

  aCase("T1.2 the subject of a home is a brand or the holding: a legal company as the subject refused both ways — said legal (23514 company_legal_homes_company_kind_check) and said brand (23503 company_legal_homes_company_fkey); a brand said holding, the holding said brand, and a key no company holds refused (23503 company_legal_homes_company_fkey) — none of them stands", LOOK_MS, async () => {
    const K = keysOf(2, 3);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: a legal company", inserted("companies", company(K(2), "legal", "EUR", "DE")), ACCEPTED],
      ["the legal company as the subject, said legal", inserted("company_legal_homes", home(K(2), "legal", "2026-01-01", null)), "23514 company_legal_homes_company_kind_check"],
      ["the legal company as the subject, said brand", inserted("company_legal_homes", home(K(2), "brand", "2026-01-01", null)), "23503 company_legal_homes_company_fkey"],
      ["the brand said holding", inserted("company_legal_homes", home(K(1), "holding", "2026-01-01", K(2))), "23503 company_legal_homes_company_fkey"],
      ["the holding said brand", inserted("company_legal_homes", home(THE_HOLDING, "brand", "2026-01-01", K(2))), "23503 company_legal_homes_company_fkey"],
      ["a key no company holds", inserted("company_legal_homes", home(K(9), "brand", "2026-01-01", K(2))), "23503 company_legal_homes_company_fkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await homesOf(owner, [THE_HOLDING, K(1), K(2), K(9)])).toEqual([]);
    });
  });

  aCase("T1.2 a brand that a home names cannot be turned legal: carrying a currency and a jurisdiction, so that only the home's key can refuse it (23503 company_legal_homes_company_fkey); carrying neither, refused first by the legal company's own rule (23514 companies_legal_check) — both read back brands, as written", LOOK_MS, async () => {
    const K = keysOf(2, 4);
    const carrying = company(K(1), "brand", "EUR", "DE");
    const bare = company(K(2), "brand");
    const acts: Act[] = [
      ["set-up: a brand carrying a currency and a jurisdiction", inserted("companies", carrying), ACCEPTED],
      ["set-up: a brand carrying neither", inserted("companies", bare), ACCEPTED],
      ["set-up: a legal company", inserted("companies", company(K(3), "legal", "EUR", "DE")), ACCEPTED],
      ["set-up: the first brand's home", inserted("company_legal_homes", home(K(1), "brand", "2026-01-01", K(3))), ACCEPTED],
      ["set-up: the second brand's home", inserted("company_legal_homes", home(K(2), "brand", "2026-01-01", K(3))), ACCEPTED],
      ["the brand carrying both, turned legal", ["update os.companies set kind = 'legal' where id = $1", [K(1)]], "23503 company_legal_homes_company_fkey"],
      ["the brand carrying neither, turned legal", ["update os.companies set kind = 'legal' where id = $1", [K(2)]], "23514 companies_legal_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.companies", [K(1), K(2)])).toEqual([carrying, bare]);
    });
  });
}
