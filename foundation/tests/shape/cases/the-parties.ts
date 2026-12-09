import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, type Act } from "../fixtures/the-owners-acts.ts";
import { JAN, inserted, keysOf, party } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.3: the parties — one row in the holding per outside person or organisation, its key its
// identity (§2 decision 6), its name a column an erasure blanks (§2 decision 10). The expected answers are written
// here by hand from the contract and settled at evidence/TRIAL-2.md; each accepted row is read back whole by its key.

export function theParties(aCase: Step): void {
  aCase("T1.3 two people of one name are two rows — a guard against a later unique on the name: two persons named Ayşe Yılmaz under two keys, both accepted and read back, each by its key", LOOK_MS, async () => {
    const K = keysOf(3, 1);
    const one = party(K(1), "person", "Ayşe Yılmaz");
    const another = party(K(2), "person", "Ayşe Yılmaz");
    const acts: Act[] = [
      ["a person named Ayşe Yılmaz", inserted("parties", one), ACCEPTED],
      ["another person of the same name", inserted("parties", another), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.parties", [K(1), K(2)])).toEqual([one, another]);
    });
  });

  aCase("T1.3 erased and not, the shapes: a name and no erasure, and an erasure with no name, accepted and read back; no name and no erasure, and a name kept beside an erasure, refused (23514 parties_erased_check)", LOOK_MS, async () => {
    const K = keysOf(3, 2);
    const named = party(K(1), "person", "Ali Veli");
    const erased = party(K(2), "person", null, JAN);
    const acts: Act[] = [
      ["a name and no erasure", inserted("parties", named), ACCEPTED],
      ["an erasure and no name", inserted("parties", erased), ACCEPTED],
      ["no name and no erasure", inserted("parties", party(K(3), "person", null, null)), "23514 parties_erased_check"],
      ["a name kept beside an erasure", inserted("parties", party(K(4), "organisation", "A store", JAN)), "23514 parties_erased_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.parties", [K(1), K(2), K(3), K(4)])).toEqual([named, erased]);
    });
  });

  aCase("T1.3 a padded or empty name refused — empty, opening with a space or a tab, ending with a space or a line end (23514 parties_name_check); a kind outside the two — company, Person — refused (23514 parties_kind_check); an organisation of a name with spaces inside accepted and read back", LOOK_MS, async () => {
    const K = keysOf(3, 3);
    const store = party(K(1), "organisation", "Outlet Euro GmbH");
    const acts: Act[] = [
      ["an organisation of a name with spaces inside", inserted("parties", store), ACCEPTED],
      ["an empty name", inserted("parties", party(K(2), "person", "")), "23514 parties_name_check"],
      ["a name that opens with a space", inserted("parties", party(K(3), "person", " Ali")), "23514 parties_name_check"],
      ["a name that opens with a tab", inserted("parties", party(K(4), "person", "\tAli")), "23514 parties_name_check"],
      ["a name that ends with a space", inserted("parties", party(K(5), "person", "Ali ")), "23514 parties_name_check"],
      ["a name that ends with a line end", inserted("parties", party(K(6), "person", "Ali\n")), "23514 parties_name_check"],
      ["a kind outside the two: company", inserted("parties", party(K(7), "company", "Ali")), "23514 parties_kind_check"],
      ["a kind spelled otherwise: Person", inserted("parties", party(K(8), "Person", "Ali")), "23514 parties_kind_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.parties", [K(1), K(2), K(3), K(4), K(5), K(6), K(7), K(8)])).toEqual([store]);
    });
  });
}
