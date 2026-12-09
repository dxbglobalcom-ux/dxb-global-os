import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, stands, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { book, inserted, jobType, keysOf, seatRole, slugsOf } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.9, its second half (§2 decision 15): the key a job will use — a job pins the version of its
// type's book it started on under one key onto os.books (id, job_type_id), so the database refuses a job a book of
// another type. Tried as T1.6 tries a part's: on an ordinary table of os the case makes for itself, as the owner,
// inside its transaction that is rolled back (a temporary table may hold no key onto a table of os, 42P16), the case
// ending by showing the table does not stand. The table is whole, as a later job's table holds the two: beside the
// two-column key, the type by a key of its own onto os.job_types (id) — the pair's key is MATCH SIMPLE and is skipped
// when the book is empty, so a job with no book is held to its type by that key alone. Every key is named by the case.

const JOBS = "os.t1_9_jobs";

const THE_TABLE_WHOLE = `create table ${JOBS} (job_type_id uuid not null, book_id uuid,
  constraint t1_9_jobs_job_type_fkey foreign key (job_type_id) references os.job_types (id),
  constraint t1_9_jobs_fkey foreign key (book_id, job_type_id) references os.books (id, job_type_id))`;

const aJob = (job_type_id: string, book_id: string | null) => [`insert into ${JOBS} (job_type_id, book_id) values ($1, $2)`, [job_type_id, book_id]] as const;

export function whatAJobWillPointAt(aCase: Step): void {
  aCase(`T1.9 the key a job will use, on an ordinary table of the case's own made in its transaction and rolled back — a job type and a book under one key onto os.books (id, job_type_id), and the type under its own key onto os.job_types (id): a type with its own book taken; a type with another type's book refused (23503 t1_9_jobs_fkey); a type with no book taken — the pair's key skipped, the type held by its own key alone, which refuses a type no row holds (23503 t1_9_jobs_job_type_fkey); the type of a pinned book changed, refused (23503 t1_9_jobs_fkey); the rows read back; the table does not stand after`, LOOK_MS, async () => {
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
      [`the table ${JOBS}, whole`, THE_TABLE_WHOLE, ACCEPTED],
      ["a type with its own book", aJob(site, K(10)), ACCEPTED, 1],
      ["a type with another type's book", aJob(site, K(11)), "23503 t1_9_jobs_fkey"],
      ["a type with no book", aJob(logo, null), ACCEPTED, 1],
      ["a type no row holds, with no book", aJob(K(99), null), "23503 t1_9_jobs_job_type_fkey"],
      ["the type of the pinned book changed", ["update os.books set job_type_id = $2 where id = $1", [K(10), logo]], "23503 t1_9_jobs_fkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, JOBS, "true order by t.job_type_id")).toEqual([
        { job_type_id: site, book_id: K(10) },
        { job_type_id: logo, book_id: null },
      ]);
      expect(await byKeys(owner, "os.books", [K(10), K(11)])).toEqual([pinned, logosSecond]);
    });
    expect(await stands(JOBS)).toBe(false);
  });
}
