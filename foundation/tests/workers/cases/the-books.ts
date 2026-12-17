import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, signedHere, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { book, inserted, jobType, keysOf, seatRole, slugsOf } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.9: the books — one row per signed version of a job type's book: the type, a version from 1, the
// path where that version's text lies and the SHA-256 of that text (§2 decision 15). A version's path is its own:
// relative to the repository's root, naming one file, no other row's — no white space, no start at the root, no empty
// segment, no closing slash and no segment of dots, where a name that only holds dots and a backslash pass (§7). Each
// refused row breaks the one rule it is named for and is otherwise whole — its version and its path its own — so the
// server's refusal can come from that rule alone; the expected answers are written here by hand from the contract and
// settled at evidence/trial-2-cases.txt; each accepted row is read back whole by its key. The key a job will use is
// cases/what-a-job-will-point-at.ts. The owner's acts, in a transaction rolled back.

/** A case's own owning seat role and two job types of it, under its keys 1 to 3. */
const theTypes = (item: number, nth: number) => {
  const K = keysOf(item, nth);
  const { slug } = slugsOf(item, nth);
  const acts: Act[] = [
    ["set-up: a seat role", inserted("seat_roles", seatRole(K(1), slug("web-master"), "walled")), ACCEPTED],
    ["set-up: a job type", inserted("job_types", jobType(K(2), slug("one-page-site"), K(1))), ACCEPTED],
    ["set-up: a second job type", inserted("job_types", jobType(K(3), slug("logo"), K(1))), ACCEPTED],
  ];
  return { K, place: (what: string): string => `offices/t${item}-${nth}/books/${what}`, acts };
};

export function theBooks(aCase: Step): void {
  aCase("T1.9 a first and a second version of one type accepted, each read back whole — its key, type, version, path, hash and signing transaction, no other column; one version twice for a type refused (23505 books_job_type_version_key) and the same number for another type accepted; version zero and below refused (23514 books_version_check); one path twice — under one type, and under two — refused (23505 books_path_key); a job type that has a book cannot be removed (23503 books_job_type_id_fkey)", LOOK_MS, async () => {
    const T = theTypes(9, 1);
    const [type, other] = [T.K(2), T.K(3)];
    const first = book(T.K(10), type, 1, T.place("site/v1.md"));
    const second = book(T.K(11), type, 2, T.place("site/v2.md"));
    const othersFirst = book(T.K(12), other, 1, T.place("logo/v1.md"));
    const acts: Act[] = [
      ...T.acts,
      ["the type's first version", inserted("books", first), ACCEPTED],
      ["its second version", inserted("books", second), ACCEPTED],
      ["the first version again, under another path", inserted("books", book(T.K(13), type, 1, T.place("site/v1-again.md"))), "23505 books_job_type_version_key"],
      ["the same number for the other type", inserted("books", othersFirst), ACCEPTED],
      ["version zero", inserted("books", book(T.K(14), type, 0, T.place("site/v0.md"))), "23514 books_version_check"],
      ["version minus one", inserted("books", book(T.K(15), type, -1, T.place("site/v-1.md"))), "23514 books_version_check"],
      ["the first version's path again, for a third version of its type", inserted("books", book(T.K(16), type, 3, T.place("site/v1.md"))), "23505 books_path_key"],
      ["the first version's path again, for the other type's second version", inserted("books", book(T.K(17), other, 2, T.place("site/v1.md"))), "23505 books_path_key"],
      ["the job type that has a book removed", ["delete from os.job_types where id = $1", [type]], "23503 books_job_type_id_fkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.books", Array.from({ length: 8 }, (_, at) => T.K(at + 10)))).toEqual(await signedHere(owner, [first, second, othersFirst]));
      expect((await byKeys(owner, "os.job_types", [type])).map((row) => row.id)).toEqual([type]);
    });
  });

  aCase("T1.9 the hash's forms: sixty-four small hexadecimal digits accepted and read back; sixty-three, sixty-five, a capital, a letter past f, or a line end at its end refused (23514 books_hash_check); none at all refused (23502 at books.hash)", LOOK_MS, async () => {
    const T = theTypes(9, 2);
    const type = T.K(2);
    const sixtyFour = book(T.K(10), type, 1, T.place("v1.md"));
    const hashed = (n: number, hash: string | null) => inserted("books", book(T.K(n), type, n, T.place(`v${n}.md`), hash));
    const acts: Act[] = [
      ...T.acts,
      ["sixty-four small hexadecimal digits", inserted("books", sixtyFour), ACCEPTED],
      ["sixty-three", hashed(11, "0123456789abcdef".repeat(4).slice(0, 63)), "23514 books_hash_check"],
      ["sixty-five", hashed(12, `${"0123456789abcdef".repeat(4)}0`), "23514 books_hash_check"],
      ["a capital", hashed(13, "0123456789ABCDEF".repeat(4)), "23514 books_hash_check"],
      ["a letter past f", hashed(14, `${"0123456789abcdef".repeat(4).slice(0, 63)}g`), "23514 books_hash_check"],
      ["a line end at its end", hashed(15, `${"0123456789abcdef".repeat(4)}\n`), "23514 books_hash_check"],
      ["no hash at all", hashed(16, null), "23502 column books.hash"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.books", Array.from({ length: 7 }, (_, at) => T.K(at + 10)))).toEqual(await signedHere(owner, [sixtyFour]));
    });
  });

  aCase("T1.9 the path's forms, each its own version: refused (23514 books_path_check) — from the root, a space, a tab, a line end at its end, an empty path, an empty segment, a closing slash after one segment and after two, a segment of one dot or two at its start, in its middle and at its end, and one dot or two alone; accepted and read back — one name, segments, a name that only holds dots alone and as a segment, a segment that opens or ends with two dots, a hidden name alone and as a segment, and a backslash", LOOK_MS, async () => {
    const T = theTypes(9, 3);
    const type = T.K(2);
    /** The version `n` of the type, under the case's key 10 + n, at `path`. */
    const at = (n: number, path: string) => book(T.K(10 + n), type, n, path);
    const accepted = [
      at(1, "t9-3-one.md"),
      at(2, T.place("site/v2.md")),
      at(3, "..."),
      at(4, T.place(".../v4.md")),
      at(5, T.place("..b/v5.md")),
      at(6, T.place("b../v6.md")),
      at(7, ".t9-3-hidden"),
      at(8, T.place(".hidden")),
      at(9, "t9-3\\v9.md"),
    ];
    const refused: readonly (readonly [string, string])[] = [
      ["from the root", `/${T.place("v.md")}`],
      ["a space", T.place("v 1.md")],
      ["a tab", T.place("v\t1.md")],
      ["a line end at its end", `${T.place("v1.md")}\n`],
      ["an empty path", ""],
      ["an empty segment", T.place("site//v1.md")],
      ["a closing slash after one segment", "t9-3/"],
      ["a closing slash after two", T.place("site/")],
      ["a segment of one dot at its start", `./${T.place("v1.md")}`],
      ["a segment of two dots at its start", `../${T.place("v1.md")}`],
      ["a segment of one dot in its middle", T.place("site/./v1.md")],
      ["a segment of two dots in its middle", T.place("site/../v1.md")],
      ["a segment of one dot at its end", T.place("site/.")],
      ["a segment of two dots at its end", T.place("site/..")],
      ["one dot alone", "."],
      ["two dots alone", ".."],
    ];
    const acts: Act[] = [
      ...T.acts,
      ...accepted.map((row): Act => [`accepted: ${String(row.path)}`, inserted("books", row), ACCEPTED]),
      ...refused.map(([what, path], n): Act => [`refused: ${what}`, inserted("books", at(20 + n, path)), "23514 books_path_check"]),
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.books", [...Array.from({ length: 9 }, (_, n) => T.K(11 + n)), ...refused.map((_, n) => T.K(30 + n))])).toEqual(await signedHere(owner, accepted));
    });
  });
}
