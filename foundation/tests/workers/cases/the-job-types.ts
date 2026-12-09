import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { inserted, jobType, keysOf, seatRole, slugsOf } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.8: the job types — the menu, a row per kind of job the holding takes, its card named in both
// locales and its owning seat role never empty (§2 decision 14); several types may have one owner, and no row says
// "office". Each refused row breaks the one rule it is named for and is otherwise whole; the expected answers are
// written here by hand from the contract and settled at evidence/trial-2-cases.txt; each accepted row is read back
// whole by its key. The owner's acts, in a transaction rolled back.

/** A case's own owning seat role, and a second one, under its keys 1 and 2. */
const theOwners = (item: number, nth: number) => {
  const K = keysOf(item, nth);
  const { slug } = slugsOf(item, nth);
  const acts: Act[] = [
    ["set-up: a seat role", inserted("seat_roles", seatRole(K(1), slug("web-master"), "walled")), ACCEPTED],
    ["set-up: a second seat role", inserted("seat_roles", seatRole(K(2), slug("writer"), "unwalled")), ACCEPTED],
  ];
  return { K, slug, acts };
};

export function theJobTypes(aCase: Step): void {
  aCase("T1.8 a job type accepted with both names and read back whole — its key, slug, English and Turkish names and owning seat role, no other column; two types under one owning seat role accepted, both read back as that role's — a guard against a later unique on the owner, said as that; two types of one name accepted — a name is unique nowhere here (§7)", LOOK_MS, async () => {
    const O = theOwners(8, 1);
    const site = jobType(O.K(10), O.slug("one-page-site"), O.K(1), "One-page site", "Tek sayfalık site");
    const landing = jobType(O.K(11), O.slug("landing-page"), O.K(1), "Landing page", "Açılış sayfası");
    const sameName = jobType(O.K(12), O.slug("one-page-site-b"), O.K(2), "One-page site", "Tek sayfalık site");
    const acts: Act[] = [
      ...O.acts,
      ["a job type with both names", inserted("job_types", site), ACCEPTED],
      ["a second type under the same owning seat role", inserted("job_types", landing), ACCEPTED],
      ["a third type of the first one's names, under another owner", inserted("job_types", sameName), ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.job_types", [O.K(10), O.K(11), O.K(12)])).toEqual([site, landing, sameName]);
      expect(await rowsOf(owner, "os.job_types", "t.owner_seat_role_id = $1 order by t.id", [O.K(1)])).toEqual([site, landing]);
    });
  });

  aCase("T1.8 the owner and the slug: no owning seat role (23502 at job_types.owner_seat_role_id) and one no row holds (23503 job_types_owner_seat_role_id_fkey) refused; one slug twice (23505 job_types_slug_key) refused; a slug that begins with a digit accepted — read back (a tool's slug may not begin so; a job type's may); a slug with a capital, an underscore, a space, two hyphens in a row, a hyphen at its start or at its end, or none at all refused (23514 job_types_slug_check); a seat role that owns a type cannot be removed (23503 job_types_owner_seat_role_id_fkey) — the type and its owner read back", LOOK_MS, async () => {
    const O = theOwners(8, 2);
    const site = jobType(O.K(10), O.slug("site"), O.K(1));
    const digitFirst = jobType(O.K(21), "1-t8-2-site", O.K(1));
    const sluggedAs = (n: number, form: string) => inserted("job_types", jobType(O.K(n), form, O.K(1)));
    const acts: Act[] = [
      ...O.acts,
      ["a job type", inserted("job_types", site), ACCEPTED],
      ["no owning seat role", inserted("job_types", jobType(O.K(11), O.slug("j11"), null)), "23502 column job_types.owner_seat_role_id"],
      ["an owning seat role no row holds", inserted("job_types", jobType(O.K(12), O.slug("j12"), O.K(99))), "23503 job_types_owner_seat_role_id_fkey"],
      ["the first one's slug again, under another key", sluggedAs(13, O.slug("site")), "23505 job_types_slug_key"],
      ["a slug that begins with a digit", inserted("job_types", digitFirst), ACCEPTED],
      ["a slug with a capital", sluggedAs(14, "T8-2-site"), "23514 job_types_slug_check"],
      ["a slug with an underscore", sluggedAs(15, "t8_2_site"), "23514 job_types_slug_check"],
      ["a slug with a space", sluggedAs(16, "t8-2 site"), "23514 job_types_slug_check"],
      ["a slug with two hyphens in a row", sluggedAs(17, "t8-2--site"), "23514 job_types_slug_check"],
      ["a slug that opens with a hyphen", sluggedAs(18, "-t8-2-site"), "23514 job_types_slug_check"],
      ["a slug that ends with a hyphen", sluggedAs(19, "t8-2-site-"), "23514 job_types_slug_check"],
      ["no slug at all", sluggedAs(20, ""), "23514 job_types_slug_check"],
      ["the seat role that owns the type removed", ["delete from os.seat_roles where id = $1", [O.K(1)]], "23503 job_types_owner_seat_role_id_fkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.job_types", Array.from({ length: 12 }, (_, at) => O.K(at + 10)))).toEqual([site, digitFirst]);
      expect((await byKeys(owner, "os.seat_roles", [O.K(1)])).map((row) => row.id)).toEqual([O.K(1)]);
    });
  });

  aCase("T1.8 each name, English and Turkish: empty, opening with a space or a tab, ending with a space or a line end, refused (23514 job_types_name_en_check, job_types_name_tr_check); absent refused (23502 at job_types.name_en, job_types.name_tr); names with spaces inside and letters outside A to Z accepted and read back", LOOK_MS, async () => {
    const O = theOwners(8, 3);
    const named = jobType(O.K(10), O.slug("j10"), O.K(1), "Brand identity kit", "Marka kimliği seti");
    const withNames = (n: number, en: string | null, tr: string | null) => inserted("job_types", jobType(O.K(n), O.slug(`j${n}`), O.K(1), en, tr));
    const forms: readonly (readonly [string, string])[] = [
      ["empty", ""],
      ["opening with a space", " Site"],
      ["opening with a tab", "\tSite"],
      ["ending with a space", "Site "],
      ["ending with a line end", "Site\n"],
    ];
    const acts: Act[] = [
      ...O.acts,
      ["names with spaces inside and letters outside A to Z", inserted("job_types", named), ACCEPTED],
      ...forms.map(([what, form], at): Act => [`the English name ${what}`, withNames(11 + at, form, "Site"), "23514 job_types_name_en_check"]),
      ...forms.map(([what, form], at): Act => [`the Turkish name ${what}`, withNames(21 + at, "Site", form), "23514 job_types_name_tr_check"]),
      ["no English name", withNames(31, null, "Site"), "23502 column job_types.name_en"],
      ["no Turkish name", withNames(32, "Site", null), "23502 column job_types.name_tr"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.job_types", Array.from({ length: 23 }, (_, at) => O.K(at + 10)))).toEqual([named]);
    });
  });
}
