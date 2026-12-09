import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { inserted, keysOf, seatRole, slugsOf } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.3: the seat roles — the kinds of seat (§2 decision 6): a slug, a proper name (decision 22), what a
// seat of the role does, and its wall, one of two words (decision 12). Each refused row breaks the one rule it is named
// for and is otherwise whole; the expected answers are written here by hand from the contract and settled at
// evidence/trial-2-cases.txt; each accepted row is read back whole by its key. The owner's acts, rolled back.

/** What a seat of a role does, on two lines: a line end inside is a line end of the text, and is taken. */
const ON_TWO_LINES = "Builds one-page sites.\nHands them over.";

export function theSeatRoles(aCase: Step): void {
  aCase("T1.3 both walls accepted — a walled role whose does runs on two lines, and an unwalled one — each read back whole: its key, slug, name, does and wall, no other column; its slug again, under another key, refused (23505 seat_roles_slug_key)", LOOK_MS, async () => {
    const K = keysOf(3, 1);
    const { slug } = slugsOf(3, 1);
    const walled = seatRole(K(1), slug("web-master"), "walled", ON_TWO_LINES, "Web Master");
    const unwalled = seatRole(K(2), slug("writer"), "unwalled", "Writes copy.", "Writer");
    const acts: Act[] = [
      ["a walled seat role, what it does on two lines", inserted("seat_roles", walled), ACCEPTED],
      ["an unwalled seat role", inserted("seat_roles", unwalled), ACCEPTED],
      ["the walled role's slug again, under another key", inserted("seat_roles", seatRole(K(3), slug("web-master"), "walled", "Other.", "Other")), "23505 seat_roles_slug_key"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.seat_roles", [K(1), K(2), K(3)])).toEqual([walled, unwalled]);
    });
  });

  aCase("T1.3 the wall is one of two words: another word — no-shell, none, sandboxed — or a capital — Walled, UNWALLED — or an empty word refused (23514 seat_roles_wall_check); none at all refused (23502 at seat_roles.wall) — no row of the case's stands after", LOOK_MS, async () => {
    const K = keysOf(3, 2);
    const { slug } = slugsOf(3, 2);
    const walledAs = (n: number, wall: string | null) => inserted("seat_roles", seatRole(K(n), slug(`r${n}`), wall));
    const acts: Act[] = [
      ["another word: no-shell", walledAs(1, "no-shell"), "23514 seat_roles_wall_check"],
      ["another word: none", walledAs(2, "none"), "23514 seat_roles_wall_check"],
      ["another word: sandboxed", walledAs(3, "sandboxed"), "23514 seat_roles_wall_check"],
      ["a capital: Walled", walledAs(4, "Walled"), "23514 seat_roles_wall_check"],
      ["capitals: UNWALLED", walledAs(5, "UNWALLED"), "23514 seat_roles_wall_check"],
      ["an empty word", walledAs(6, ""), "23514 seat_roles_wall_check"],
      ["no wall at all", walledAs(7, null), "23502 column seat_roles.wall"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.seat_roles", Array.from({ length: 7 }, (_, at) => K(at + 1)))).toEqual([]);
    });
  });

  aCase("T1.3 what a role does: empty, or opening or ending with a space, a tab or a line end, refused (23514 seat_roles_does_check); a line end inside accepted and read back", LOOK_MS, async () => {
    const K = keysOf(3, 3);
    const { slug } = slugsOf(3, 3);
    const twoLines = seatRole(K(1), slug("r1"), "walled", ON_TWO_LINES);
    const doing = (n: number, does: string) => inserted("seat_roles", seatRole(K(n), slug(`r${n}`), "walled", does));
    const acts: Act[] = [
      ["a line end inside", inserted("seat_roles", twoLines), ACCEPTED],
      ["empty", doing(2, ""), "23514 seat_roles_does_check"],
      ["opening with a space", doing(3, " Builds."), "23514 seat_roles_does_check"],
      ["ending with a space", doing(4, "Builds. "), "23514 seat_roles_does_check"],
      ["opening with a tab", doing(5, "\tBuilds."), "23514 seat_roles_does_check"],
      ["ending with a tab", doing(6, "Builds.\t"), "23514 seat_roles_does_check"],
      ["opening with a line end", doing(7, "\nBuilds."), "23514 seat_roles_does_check"],
      ["ending with a line end", doing(8, "Builds.\n"), "23514 seat_roles_does_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.seat_roles", Array.from({ length: 8 }, (_, at) => K(at + 1)))).toEqual([twoLines]);
    });
  });

  aCase("T1.3 the slug's forms and the name's: small letters, digits and single hyphens accepted, and a name with a space inside — read back; a slug that begins with a digit accepted — read back (a tool's slug may not begin so; a seat role's may); a slug with a capital, an underscore, a space, two hyphens in a row, a hyphen at its start or at its end, or none at all refused (23514 seat_roles_slug_check); a name empty, or opening or ending with a space, a tab or a line end refused (23514 seat_roles_name_check)", LOOK_MS, async () => {
    const K = keysOf(3, 4);
    const { slug } = slugsOf(3, 4);
    const formed = seatRole(K(1), slug("web-master-2"), "walled", "Builds.", "Web Master Two");
    const digitFirst = seatRole(K(16), "1-t3-4-web", "walled");
    const sluggedAs = (n: number, form: string) => inserted("seat_roles", seatRole(K(n), form, "walled"));
    const namedAs = (n: number, name: string) => inserted("seat_roles", seatRole(K(n), slug(`r${n}`), "walled", "Builds.", name));
    const acts: Act[] = [
      ["a slug of small letters, digits and single hyphens, a name with a space inside", inserted("seat_roles", formed), ACCEPTED],
      ["a slug that begins with a digit", inserted("seat_roles", digitFirst), ACCEPTED],
      ["a slug with a capital", sluggedAs(2, "T3-4-web"), "23514 seat_roles_slug_check"],
      ["a slug with an underscore", sluggedAs(3, "t3_4_web"), "23514 seat_roles_slug_check"],
      ["a slug with a space", sluggedAs(4, "t3-4 web"), "23514 seat_roles_slug_check"],
      ["a slug with two hyphens in a row", sluggedAs(5, "t3-4--web"), "23514 seat_roles_slug_check"],
      ["a slug that opens with a hyphen", sluggedAs(6, "-t3-4-web"), "23514 seat_roles_slug_check"],
      ["a slug that ends with a hyphen", sluggedAs(7, "t3-4-web-"), "23514 seat_roles_slug_check"],
      ["no slug at all", sluggedAs(8, ""), "23514 seat_roles_slug_check"],
      ["an empty name", namedAs(9, ""), "23514 seat_roles_name_check"],
      ["a name that opens with a space", namedAs(10, " Web"), "23514 seat_roles_name_check"],
      ["a name that ends with a space", namedAs(11, "Web "), "23514 seat_roles_name_check"],
      ["a name that opens with a tab", namedAs(12, "\tWeb"), "23514 seat_roles_name_check"],
      ["a name that ends with a tab", namedAs(13, "Web\t"), "23514 seat_roles_name_check"],
      ["a name that opens with a line end", namedAs(14, "\nWeb"), "23514 seat_roles_name_check"],
      ["a name that ends with a line end", namedAs(15, "Web\n"), "23514 seat_roles_name_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.seat_roles", Array.from({ length: 16 }, (_, at) => K(at + 1)))).toEqual([formed, digitFirst]);
    });
  });
}
