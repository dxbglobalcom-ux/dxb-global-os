import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { department, inserted, keysOf, slugsOf } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.1: the departments — the holding's cupboards, a slug and a name and nothing else (§2 decision 5),
// the slug unique in the holding (decision 3), the name a proper name given once (decision 22) and unique nowhere (§7).
// Each refused row breaks the one rule it is named for and is otherwise whole; the expected answers are written here by
// hand from the contract and settled at evidence/trial-2-cases.txt; each accepted row is read back whole by its key.
// The owner's acts, in a transaction rolled back.

export function theDepartments(aCase: Step): void {
  aCase("T1.1 a department accepted and read back whole — its key, its slug and its name, no other column; its slug again, under another key and another name, refused (23505 departments_slug_key); a second department of the same name accepted, both read back by their keys — a guard against a later unique on the name, said as that (§7: a name is unique nowhere here, the slug is the handle)", LOOK_MS, async () => {
    const K = keysOf(1, 1);
    const { slug } = slugsOf(1, 1);
    const studio = department(K(1), slug("web-studio"), "Web Studio");
    const sameName = department(K(2), slug("web-studio-b"), "Web Studio");
    const acts: Act[] = [
      ["a department", inserted("departments", studio), ACCEPTED],
      ["its slug again, under another key and another name", inserted("departments", department(K(3), slug("web-studio"), "Another Studio")), "23505 departments_slug_key"],
      ["a second department of the same name", inserted("departments", sameName), ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.departments", [K(1), K(2), K(3)])).toEqual([studio, sameName]);
    });
  });

  aCase("T1.1 the slug's forms: small letters, digits and single hyphens accepted, one letter alone, and one that begins with a digit — each read back (a tool's slug may not begin so; a department's may); a capital, an underscore, a space, two hyphens in a row, a hyphen at its start or at its end, a letter outside a to z, or no slug at all refused (23514 departments_slug_check)", LOOK_MS, async () => {
    const K = keysOf(1, 2);
    const { slug } = slugsOf(1, 2);
    const withDigits = department(K(1), slug("studio-2"), "A studio");
    const oneLetter = department(K(2), "d", "A studio");
    const digitFirst = department(K(11), "1-t1-2-studio", "A studio");
    const sluggedAs = (n: number, form: string) => inserted("departments", department(K(n), form, "A studio"));
    const acts: Act[] = [
      ["small letters, digits and single hyphens", inserted("departments", withDigits), ACCEPTED],
      ["one letter alone", inserted("departments", oneLetter), ACCEPTED],
      ["one that begins with a digit", inserted("departments", digitFirst), ACCEPTED],
      ["a capital", sluggedAs(3, "T1-1-2-studio"), "23514 departments_slug_check"],
      ["an underscore", sluggedAs(4, "t1_1_2_studio"), "23514 departments_slug_check"],
      ["a space", sluggedAs(5, "t1-1-2 studio"), "23514 departments_slug_check"],
      ["two hyphens in a row", sluggedAs(6, "t1-1-2--studio"), "23514 departments_slug_check"],
      ["a hyphen at its start", sluggedAs(7, "-t1-1-2-studio"), "23514 departments_slug_check"],
      ["a hyphen at its end", sluggedAs(8, "t1-1-2-studio-"), "23514 departments_slug_check"],
      ["a letter outside a to z", sluggedAs(9, "t1-1-2-çarşı"), "23514 departments_slug_check"],
      ["no slug at all", sluggedAs(10, ""), "23514 departments_slug_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.departments", Array.from({ length: 11 }, (_, at) => K(at + 1)))).toEqual([withDigits, oneLetter, digitFirst]);
    });
  });

  aCase("T1.1 the name's forms: empty, or opening or ending with a space, a tab or a line end, refused (23514 departments_name_check); a name with a space inside, and one with letters outside A to Z, accepted and read back", LOOK_MS, async () => {
    const K = keysOf(1, 3);
    const { slug } = slugsOf(1, 3);
    const spaced = department(K(1), slug("one"), "Web Studio Two");
    const beyond = department(K(2), slug("two"), "Ön Büro");
    const namedAs = (n: number, name: string) => inserted("departments", department(K(n), slug(`n${n}`), name));
    const acts: Act[] = [
      ["a name with a space inside", inserted("departments", spaced), ACCEPTED],
      ["a name with letters outside A to Z", inserted("departments", beyond), ACCEPTED],
      ["an empty name", namedAs(3, ""), "23514 departments_name_check"],
      ["a name that opens with a space", namedAs(4, " Web"), "23514 departments_name_check"],
      ["a name that ends with a space", namedAs(5, "Web "), "23514 departments_name_check"],
      ["a name that opens with a tab", namedAs(6, "\tWeb"), "23514 departments_name_check"],
      ["a name that ends with a tab", namedAs(7, "Web\t"), "23514 departments_name_check"],
      ["a name that opens with a line end", namedAs(8, "\nWeb"), "23514 departments_name_check"],
      ["a name that ends with a line end", namedAs(9, "Web\n"), "23514 departments_name_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.departments", Array.from({ length: 9 }, (_, at) => K(at + 1)))).toEqual([spaced, beyond]);
    });
  });
}
