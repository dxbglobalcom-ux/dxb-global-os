import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, signedHere, rowsOf, stands, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { book, inserted, jobType, keysOf, seatRole, slugsOf } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.9, its second half (§2 decision 15): the key a job will use — a job pins the version of its
// type's book it started on under one key onto os.books (id, job_type_id), so the database refuses a job a book of
// another type. Tried as T1.6 tries a part's: on an ordinary table of os the case makes for itself, as the owner,
// inside its transaction that is rolled back (a temporary table may hold no key onto a table of os, 42P16), the case
// ending by showing the table does not stand. The table is whole, as piece 20's job table will hold it. Its type may be
// empty: a job that is "unclear" has none (§2 decision 14 — "unclear" is no row of the menu). Beside the two-column key,
// the type has a key of its own onto os.job_types (id): the pair's key is MATCH SIMPLE and is skipped when either of its
// columns is empty, so a job with no book is held to its type by that key alone. And the pair's key is skipped when the
// TYPE is empty too — so with the two keys alone a job with no type may pin a book of any type: the hazard. The whole
// table therefore carries a check, `book_id is null or job_type_id is not null`: a job with no type pins no book
// (decision 14, said for piece 20). Every key and the check are named by the case, so a refusal is judged at its name.
// The pair's key stands onto a table os.fn_fixed() guards, and is said ON DELETE RESTRICT: piece 19's rule for every
// later piece (its SPEC §2 decision 7).

/**
 * A job's table of os the case makes, `os.<name>`: its type, which may be empty, and the book it pins — the type by a
 * key of its own (`<name>_job_type_fkey`), the pair by the two-column key (`<name>_fkey`) and, unless `withTheCheck` is
 * false, the check that a job with no type pins no book (`<name>_book_needs_a_type_check`).
 */
export const aJobsTable = (name: string, withTheCheck = true): string => `create table os.${name} (job_type_id uuid, book_id uuid,
  constraint ${name}_job_type_fkey foreign key (job_type_id) references os.job_types (id),
  constraint ${name}_fkey foreign key (book_id, job_type_id) references os.books (id, job_type_id) on delete restrict${
    withTheCheck ? `,\n  constraint ${name}_book_needs_a_type_check check (book_id is null or job_type_id is not null)` : ""
  })`;

/** A job of `table`: its type and the book it pins, each a parameter, either empty. */
export const aJob = (table: string, job_type_id: string | null, book_id: string | null) => [`insert into ${table} (job_type_id, book_id) values ($1, $2)`, [job_type_id, book_id]] as const;

const JOBS = "os.t1_9_jobs";
const BARE = "os.t1_9_bare_jobs";

export function whatAJobWillPointAt(aCase: Step): void {
  aCase(`T1.9 the key a job will use — piece 20's table carries it whole, its type empty where a job is "unclear": two keys and the check book_id is null or job_type_id is not null; on a table of the case's own made so in its transaction and rolled back, each act its own: no type and no book taken; a type and no book taken — the pair's key skipped, the type held by its own key; a type with its own book taken; a type with another type's book refused at the pair's key (23503 t1_9_jobs_fkey); a type no row holds refused at the table's own key onto os.job_types (23503 t1_9_jobs_job_type_fkey); no type and a book — the hazard: on a second table of the case's own with the two keys alone it is TAKEN and read back, MATCH SIMPLE skipping the pair's key when the type is empty, so a job with no type would pin a book of any type; on the whole table refused at the check (23514 t1_9_jobs_book_needs_a_type_check); the type of a pinned book changed, refused (23503 t1_9_jobs_fkey); the rows and the books read back; neither table stands after`, LOOK_MS, async () => {
    const K = keysOf(9, 4);
    const { slug } = slugsOf(9, 4);
    const [site, logo] = [K(2), K(3)];
    const pinned = book(K(10), site, 1, "offices/t9-4/books/site/v1.md");
    const logosSecond = book(K(11), logo, 2, "offices/t9-4/books/logo/v2.md");
    const acts: Act[] = [
      ["set-up: a seat role", inserted("seat_roles", seatRole(K(1), slug("web-master"), "walled")), ACCEPTED],
      ["set-up: a job type", inserted("job_types", jobType(site, slug("one-page-site"), K(1))), ACCEPTED],
      ["set-up: another job type", inserted("job_types", jobType(logo, slug("logo"), K(1))), ACCEPTED],
      ["set-up: the first type's book, version 1", inserted("books", pinned), ACCEPTED],
      ["set-up: the other type's book, version 2", inserted("books", logosSecond), ACCEPTED],
      [`the table ${JOBS}, whole`, aJobsTable("t1_9_jobs"), ACCEPTED],
      ["no type and no book", aJob(JOBS, null, null), ACCEPTED, 1],
      ["a type and no book", aJob(JOBS, logo, null), ACCEPTED, 1],
      ["a type with its own book", aJob(JOBS, site, K(10)), ACCEPTED, 1],
      ["a type with another type's book", aJob(JOBS, site, K(11)), "23503 t1_9_jobs_fkey"],
      ["a type no row holds, with no book", aJob(JOBS, K(99), null), "23503 t1_9_jobs_job_type_fkey"],
      [`the table ${BARE}, with the two keys alone`, aJobsTable("t1_9_bare_jobs", false), ACCEPTED],
      ["no type and a book, by the two keys alone: the hazard, taken", aJob(BARE, null, K(11)), ACCEPTED, 1],
      ["no type and a book, on the whole table", aJob(JOBS, null, K(11)), "23514 t1_9_jobs_book_needs_a_type_check"],
      ["the type of the pinned book changed", ["update os.books set job_type_id = $2 where id = $1", [K(10), logo]], "23503 t1_9_jobs_fkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, JOBS, "true order by t.job_type_id nulls first")).toEqual([
        { job_type_id: null, book_id: null },
        { job_type_id: site, book_id: K(10) },
        { job_type_id: logo, book_id: null },
      ]);
      expect(await rowsOf(owner, BARE, "true")).toEqual([{ job_type_id: null, book_id: K(11) }]);
      expect(await byKeys(owner, "os.books", [K(10), K(11)])).toEqual(await signedHere(owner, [pinned, logosSecond]));
    });
    expect({ whole: await stands(JOBS), bare: await stands(BARE) }).toEqual({ whole: false, bare: false });
  });
}
