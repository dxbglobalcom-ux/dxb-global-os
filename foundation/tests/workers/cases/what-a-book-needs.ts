import { expect } from "vitest";
import { answered } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, asExpected, byKeys, signedHere, rowsOf, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { book, inserted, jobType, keysOf, need, seatRole, slugsOf, tool } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.10: what a book needs — the tools a version of a book names, row by row, tools being the only
// need that has rows yet (§2 decision 16). Each refused row breaks the one rule it is named for; the expected answers are
// written here by hand from the contract and settled at evidence/trial-2-cases.txt; each accepted row is read back whole
// by its key. The owner's acts, in a transaction rolled back.

export function whatABookNeeds(aCase: Step): void {
  aCase("T1.10 a version of a book names the tools it needs — a tool whose reach is the machine and a door's tool, each accepted and read back whole by its book, seat role and tool; an unwalled role needing the machine refused by the signing guard (23514), a tool named twice for one role refused (23505 book_tools_pkey); a book no row holds (23503 book_tools_book_id_fkey) and a tool no row holds (23503 book_tools_tool_id_fkey) refused; no book and no tool refused (23502 at book_tools.book_id, book_tools.tool_id); a tool a book names cannot be removed (23503 book_tools_tool_id_fkey), nor the book that names it (23503 book_tools_book_id_fkey) — the book, the tools and the needs read back", LOOK_MS, async () => {
    const K = keysOf(10, 1);
    const { slug, toolSlug } = slugsOf(10, 1);
    const theBook = book(K(3), K(2), 1, "offices/t10-1/books/site/v1.md");
    const shell = tool(K(4), toolSlug("shell"), "machine");
    const siteCheck = tool(K(5), toolSlug("site_check"), "door");
    const needsTheShell = need(K(3), K(1), K(4));
    const needsTheCheck = need(K(3), K(1), K(5));
    const acts: Act[] = [
      ["set-up: a seat role", inserted("seat_roles", seatRole(K(1), slug("web-master"), "walled")), ACCEPTED],
      ["set-up: a job type", inserted("job_types", jobType(K(2), slug("one-page-site"), K(1))), ACCEPTED],
      ["set-up: its book, version 1", inserted("books", theBook), ACCEPTED],
      ["set-up: a tool whose reach is the machine", inserted("tools", shell), ACCEPTED],
      ["set-up: a door's tool", inserted("tools", siteCheck), ACCEPTED],
      ["an unwalled seat role", inserted("seat_roles", seatRole(K(6), slug("unwalled"), "unwalled")), ACCEPTED],
      ["a seat role no row holds", inserted("book_tools", need(K(3), K(99), K(5))), "23503 book_tools_seat_role_fkey"],
      ["no seat role", inserted("book_tools", need(K(3), null, K(5))), "23502 column book_tools.seat_role_id"],
      ["the book needs the machine's tool", inserted("book_tools", needsTheShell), ACCEPTED],
      ["the book needs the door's tool", inserted("book_tools", needsTheCheck), ACCEPTED],
      ["the machine's tool named twice", inserted("book_tools", needsTheShell), "23505 book_tools_pkey"],
      ["a book no row holds", inserted("book_tools", need(K(99), K(1), K(4))), "23503 book_tools_book_id_fkey"],
      ["a tool no row holds", inserted("book_tools", need(K(3), K(1), K(99))), "23503 book_tools_tool_id_fkey"],
      ["no book", inserted("book_tools", need(null, K(1), K(4))), "23502 column book_tools.book_id"],
      ["no tool", inserted("book_tools", need(K(3), K(1), null)), "23502 column book_tools.tool_id"],
      ["the tool the book names removed", ["delete from os.tools where id = $1", [K(4)]], "23503 book_tools_tool_id_fkey"],
      ["the book that names it removed", ["delete from os.books where id = $1", [K(3)]], "23503 book_tools_book_id_fkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      // Unlike the keys and column refusals, this check names the signing guard.
      const impossible = inserted("book_tools", need(K(3), K(6), K(4)));
      const refused: Act[] = [
        ["unwalled", impossible, "23514 os.fn_book_signed: a machine tool needs a walled seat role"],
      ];
      expect(await answered(owner, refused)).toEqual(asExpected(refused));
      expect(await rowsOf(owner, "os.book_tools", "t.book_id = any($1::pg_catalog.uuid[]) order by t.book_id, t.tool_id", [[K(3), K(99)]])).toEqual([needsTheShell, needsTheCheck]);
      expect(await byKeys(owner, "os.books", [K(3)])).toEqual(await signedHere(owner, [theBook]));
      expect(await byKeys(owner, "os.tools", [K(4), K(5)])).toEqual([shell, siteCheck]);
    });
  });
}
