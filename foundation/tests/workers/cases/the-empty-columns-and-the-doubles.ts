import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, signedHere, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { agent, book, department, inserted, jobType, keysOf, maker, model, seatRole, slugsOf, theSeats, tool, type Row } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1, what no other case of the directory tries — "every refusal names its constraint or index": a
// null in each NOT NULL column no other case writes empty, and one key twice in each table whose primary key no other
// case meets. A NOT NULL refusal is 23502 said by its column: PostgreSQL 17 names no constraint for it (measured
// 2026-12-09, piece 17). Each faulty row breaks the one rule it is named for and is otherwise whole — a second row under
// a key differs from the first wherever another key or index would meet it. The owner's acts, rolled back.

/** The act that writes `row` into os.<table> with `column` null: refused 23502 at that column. */
const withANull = (table: string, row: Row, column: string): Act => [`os.${table}.${column} null`, inserted(table, { ...row, [column]: null }), `23502 column ${table}.${column}`];

/** The acts that write `row` again and again, each time with one of `columns` null. */
const eachNull = (table: string, row: Row, columns: readonly string[]): Act[] => columns.map((column) => withANull(table, row, column));

export function theEmptyColumnsAndTheDoublesOfWhoWorks(aCase: Step): void {
  aCase("T1.1, T1.2, T1.3, T1.5 a null refused in each NOT NULL column of 0012's tables no other case writes empty — departments id, slug, name; tools id, slug; seat_roles id, slug, name, does; agents id, slug, name — each 23502 at its column; nothing of them standing after", LOOK_MS, async () => {
    const S = theSeats(15, 1);
    const acts: Act[] = [
      ...S.acts,
      ...eachNull("departments", department(S.K(10), S.slug("d10")), ["id", "slug", "name"]),
      ...eachNull("tools", tool(S.K(11), S.toolSlug("t11"), "door"), ["id", "slug"]),
      ...eachNull("seat_roles", seatRole(S.K(12), S.slug("r12"), "walled"), ["id", "slug", "name", "does"]),
      ...eachNull("agents", agent(S.K(13), S.slug("a13"), S.id.walled, S.id.home, "active"), ["id", "slug", "name"]),
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.departments", [S.K(10)])).toEqual([]);
      expect(await byKeys(owner, "os.tools", [S.K(11)])).toEqual([]);
      expect(await byKeys(owner, "os.seat_roles", [S.K(12)])).toEqual([]);
      expect(await byKeys(owner, "os.agents", [S.K(13)])).toEqual([]);
    });
  });

  aCase("T1.1, T1.2, T1.3, T1.5 one key twice: a second row under the key of a department, a tool, a seat role and an agent — each differing from the first in its slug — refused (23505 departments_pkey, tools_pkey, seat_roles_pkey, agents_pkey); each first row read back alone under its key", LOOK_MS, async () => {
    const S = theSeats(15, 2);
    const theAgent = agent(S.K(10), S.slug("a10"), S.id.walled, S.id.home, "active");
    const acts: Act[] = [
      ...S.acts,
      ["set-up: an agent", inserted("agents", theAgent), ACCEPTED],
      ["the department's key again, under another slug", inserted("departments", department(S.id.home, S.slug("twice"))), "23505 departments_pkey"],
      ["the door's tool's key again, under another slug", inserted("tools", tool(S.id.deskRead, S.toolSlug("twice"), "door")), "23505 tools_pkey"],
      ["the walled role's key again, under another slug", inserted("seat_roles", seatRole(S.id.walled, S.slug("twice"), "walled")), "23505 seat_roles_pkey"],
      ["the agent's key again, under another slug", inserted("agents", agent(S.K(10), S.slug("a10-twice"), S.id.walled, S.id.home, "active")), "23505 agents_pkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.departments", [S.id.home])).toEqual([S.home]);
      expect(await byKeys(owner, "os.tools", [S.id.deskRead])).toEqual([S.deskRead]);
      expect(await byKeys(owner, "os.seat_roles", [S.id.walled])).toEqual([S.walled]);
      expect(await byKeys(owner, "os.agents", [S.K(10)])).toEqual([theAgent]);
    });
  });
}

export function theEmptyColumnsAndTheDoublesOfTheMenu(aCase: Step): void {
  aCase("T1.8, T1.9, T1.11 a null refused in each NOT NULL column of 0013's tables no other case writes empty — job_types id, slug; books id, job_type_id, version, path and (since 0020) signed_in; model_makers id; models id, maker_id, maker_ref — each 23502 at its column; nothing of them standing after", LOOK_MS, async () => {
    const K = keysOf(16, 1);
    const { slug } = slugsOf(16, 1);
    const acts: Act[] = [
      ["set-up: a seat role", inserted("seat_roles", seatRole(K(1), slug("owner"), "walled")), ACCEPTED],
      ["set-up: a job type", inserted("job_types", jobType(K(2), slug("type"), K(1))), ACCEPTED],
      ["set-up: a maker", inserted("model_makers", maker(K(3), slug("maker"))), ACCEPTED],
      ...eachNull("job_types", jobType(K(10), slug("j10"), K(1)), ["id", "slug"]),
      ...eachNull("books", book(K(11), K(2), 1, "offices/t16-1/books/v1.md"), ["id", "job_type_id", "version", "path", "signed_in"]),
      ...eachNull("model_makers", maker(K(12), slug("m12")), ["id"]),
      ...eachNull("models", model(K(13), K(3), "t16-1-model", "testing", null), ["id", "maker_id", "maker_ref"]),
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.job_types", [K(10)])).toEqual([]);
      expect(await byKeys(owner, "os.books", [K(11)])).toEqual([]);
      expect(await byKeys(owner, "os.model_makers", [K(12)])).toEqual([]);
      expect(await byKeys(owner, "os.models", [K(13)])).toEqual([]);
    });
  });

  aCase("T1.8, T1.9, T1.11 one key twice: a second row under the key of a job type, a book, a maker and a model — each differing from the first wherever another key or index would meet it — refused (23505 job_types_pkey, books_pkey, model_makers_pkey, models_pkey); each first row read back alone under its key", LOOK_MS, async () => {
    const K = keysOf(16, 2);
    const { slug } = slugsOf(16, 2);
    const theType = jobType(K(2), slug("type"), K(1));
    const theBook = book(K(3), K(2), 1, "offices/t16-2/books/v1.md");
    const theMaker = maker(K(4), slug("maker"));
    const theModel = model(K(5), K(4), "t16-2-model", "testing", null);
    const acts: Act[] = [
      ["set-up: a seat role", inserted("seat_roles", seatRole(K(1), slug("owner"), "walled")), ACCEPTED],
      ["set-up: a job type", inserted("job_types", theType), ACCEPTED],
      ["set-up: its book", inserted("books", theBook), ACCEPTED],
      ["set-up: a maker", inserted("model_makers", theMaker), ACCEPTED],
      ["set-up: a model", inserted("models", theModel), ACCEPTED],
      ["the job type's key again, under another slug", inserted("job_types", jobType(K(2), slug("type-twice"), K(1))), "23505 job_types_pkey"],
      ["the book's key again, another version under another path", inserted("books", book(K(3), K(2), 2, "offices/t16-2/books/v2.md")), "23505 books_pkey"],
      ["the maker's key again, under another slug", inserted("model_makers", maker(K(4), slug("maker-twice"))), "23505 model_makers_pkey"],
      ["the model's key again, under another name", inserted("models", model(K(5), K(4), "t16-2-model-twice", "testing", null)), "23505 models_pkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.job_types", [K(2)])).toEqual([theType]);
      expect(await byKeys(owner, "os.books", [K(3)])).toEqual(await signedHere(owner, [theBook]));
      expect(await byKeys(owner, "os.model_makers", [K(4)])).toEqual([theMaker]);
      expect(await byKeys(owner, "os.models", [K(5)])).toEqual([theModel]);
    });
  });
}
