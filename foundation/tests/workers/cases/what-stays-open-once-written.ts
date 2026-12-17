import { expect } from "vitest";
import { ACCEPTED, THE_GUARD, actedOut, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { byKeys, signedHere, rowsOf, stands } from "../../shape/fixtures/the-owners-acts.ts";
import { book, grant, inserted, jobType, keysOf, maker, model, need, seatRole, slugsOf, theSeats } from "../fixtures/the-workers.ts";
import { aJob, aJobsTable } from "./what-a-job-will-point-at.ts";

// Piece 18's SPEC §5 T1.14, held further after its blind build audit (Sol's and Astra's A1, Sol's A3): what a later
// record names, and what the database took once the row was written — each case named OPEN until piece 19's one
// mechanism, and turned by piece 19 (its SPEC §5, "The turned cases"): os.fn_fixed(), hung on os.books, os.models and
// os.tools by db/schema/0014-what-stands-fixed.sql, holds the identity a later record names fixed once written, for
// everyone, the owner included. A job pins a version of a book; a seat role's grant, a book's need and, from piece 21,
// a tool call name a tool; an attempt names a model. Each change that would move such a row's identity under the record
// that names it is refused with its SQLSTATE and the guard's own words — the guard, the column, the table (piece 19 §2
// decision 22) — through the guards' road (fixed/fixtures), and the rows read back as they were written. Each is the
// owner's act in a transaction rolled back: nothing of it stays.

const JOBS = "os.t14_9_jobs";

export function heldOnceWritten(aCase: Step): void {
  aCase(`T1.14 held since piece 19, which holds a book's row whole — its job type, version, path and hash — fixed once written: on a job's table of the case's own, as piece 20's will hold it (cases/what-a-job-will-point-at.ts), made in the transaction and rolled back, a job pins version 1 of a type's book, which has versions 1, 2 and 3; version 1 renumbered 9, a number no version of its type holds — refused, 23001, os.fn_fixed naming version of os.books; and version 3, which no job pins, moved to another job type — refused, 23001, os.fn_fixed naming job_type_id of os.books; then the pin still standing, read back as it was written, the three versions as written, and the type's highest version — the one in force — still version 3; the table does not stand after`, LOOK_MS, async () => {
    const K = keysOf(14, 9);
    const { slug } = slugsOf(14, 9);
    const [site, logo] = [K(2), K(3)];
    const pinned = book(K(10), site, 1, "offices/t14-9/books/site/v1.md");
    const second = book(K(11), site, 2, "offices/t14-9/books/site/v2.md");
    const third = book(K(12), site, 3, "offices/t14-9/books/site/v3.md");
    const acts: Act[] = [
      ["set-up: a seat role", inserted("seat_roles", seatRole(K(1), slug("web-master"), "walled")), ACCEPTED],
      ["set-up: a job type", inserted("job_types", jobType(site, slug("one-page-site"), K(1))), ACCEPTED],
      ["set-up: another job type", inserted("job_types", jobType(logo, slug("logo"), K(1))), ACCEPTED],
      ["set-up: the type's book, version 1", inserted("books", pinned), ACCEPTED],
      ["set-up: its version 2", inserted("books", second), ACCEPTED],
      ["set-up: its version 3", inserted("books", third), ACCEPTED],
      [`set-up: the table ${JOBS}, whole`, aJobsTable("t14_9_jobs"), ACCEPTED],
      ["set-up: a job of the type, pinning version 1", aJob(JOBS, site, K(10)), ACCEPTED, 1],
      ["the pinned version renumbered 9", ["update os.books set version = 9 where id = $1", [K(10)]], THE_GUARD.fixed("books", "version")],
      ["version 3, which no job pins, moved to the other type", ["update os.books set job_type_id = $2 where id = $1", [K(12), logo]], THE_GUARD.fixed("books", "job_type_id")],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, JOBS, "true")).toEqual([{ job_type_id: site, book_id: K(10) }]);
      expect(await byKeys(owner, "os.books", [K(10), K(11), K(12)])).toEqual(await signedHere(owner, [pinned, second, third]));
      expect(await rowsOf(owner, "os.books", "t.job_type_id = $1 order by t.version desc limit 1", [site]), "the type's highest version, the one in force").toEqual(await signedHere(owner, [third]));
    });
    expect(await stands(JOBS)).toBe(false);
  });

  aCase("T1.14 held since piece 19, which holds the identity a later record names fixed once written — an attempt names a model, which is known by its maker and the maker's own name for it (§2 decision 17): a model's maker changed after it is written, to another maker — refused, 23001, os.fn_fixed naming maker_id of os.models; then the maker's name for it changed, to another name — refused, 23001, os.fn_fixed naming maker_ref of os.models; read back as it was written", LOOK_MS, async () => {
    const K = keysOf(14, 10);
    const { slug } = slugsOf(14, 10);
    const theModel = model(K(3), K(1), "t14-10-model", "testing", null);
    const acts: Act[] = [
      ["set-up: a maker", inserted("model_makers", maker(K(1), slug("anthropic"))), ACCEPTED],
      ["set-up: another maker", inserted("model_makers", maker(K(2), slug("openai"))), ACCEPTED],
      ["set-up: a model of the first maker", inserted("models", theModel), ACCEPTED],
      ["its maker changed to the other", ["update os.models set maker_id = $2 where id = $1", [K(3), K(2)]], THE_GUARD.fixed("models", "maker_id")],
      ["the maker's name for it changed", ["update os.models set maker_ref = $2 where id = $1", [K(3), "t14-10-another-model"]], THE_GUARD.fixed("models", "maker_ref")],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.models", [K(3)])).toEqual([theModel]);
    });
  });

  aCase("T1.14 held since piece 19, which holds the identity a later record names fixed once written — a tool's slug is the name its handler is registered under and a seat calls it by (§2 decision 11): a door's tool, granted to a walled seat role and named as a need by a version of a book, has its slug changed after it is written — refused, 23001, os.fn_fixed naming slug of os.tools; read back with its slug as written; the grant and the need still standing, each read back naming the tool", LOOK_MS, async () => {
    const S = theSeats(14, 11);
    const granted = grant(S.id.walled, "walled", S.id.deskRead, "door");
    const needed = need(S.K(7), S.id.walled, S.id.deskRead);
    const acts: Act[] = [
      ...S.acts,
      ["set-up: the walled seat role given the door's tool", inserted("seat_role_tools", granted), ACCEPTED],
      ["set-up: a job type the walled seat role owns", inserted("job_types", jobType(S.K(6), S.slug("site"), S.id.walled)), ACCEPTED],
      ["set-up: the type's book, version 1", inserted("books", book(S.K(7), S.K(6), 1, "offices/t14-11/books/site/v1.md")), ACCEPTED],
      ["set-up: the version names the door's tool as a need", inserted("book_tools", needed), ACCEPTED],
      ["the door's tool's slug changed", ["update os.tools set slug = $2 where id = $1", [S.id.deskRead, S.toolSlug("desk_write")]], THE_GUARD.fixed("tools", "slug")],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.tools", [S.id.deskRead])).toEqual([S.deskRead]);
      expect(await rowsOf(owner, "os.seat_role_tools", "t.tool_id = $1", [S.id.deskRead])).toEqual([granted]);
      expect(await rowsOf(owner, "os.book_tools", "t.tool_id = $1", [S.id.deskRead])).toEqual([needed]);
    });
  });
}
