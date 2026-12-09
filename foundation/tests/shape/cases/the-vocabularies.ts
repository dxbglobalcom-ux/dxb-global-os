import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { emptyDirectory } from "../../chain/fixtures/chain-on-disk.ts";
import { chainCommand, type Said } from "../../chain/fixtures/command.ts";
import { expectTheChainSaid } from "../../principals/fixtures/the-runs.ts";
import { COMMAND_MS, LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, asExpected, asTheOwner, byKeys, committed, rowsOf, type Act } from "../fixtures/the-owners-acts.ts";
import { CHAIN_UP, THE_ROOT } from "../fixtures/the-root.ts";
import { clientsRow, company, inserted, keysOf, party, relationship, removalOf } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.10 (§2 decision 13): the first three vocabularies of the real chain. Each table is its file,
// read from the root's reference/ (db/reference); three rows are named by the schema itself and held here by name.
// A copy of the root — every file byte for byte, one vocabulary's file written again without one row — is run by
// `chain up --root <copy>` on the instance the root built; the root's own run puts the row back. The copies are
// directories of their own, removed when the test file ends. A row the case commits is removed by key.

const VOCABULARIES = ["relationship_kinds", "platforms", "channel_kinds"] as const;

/** `chain up` on an instance the root built, with the root or a copy of it: nothing to apply, the eleven standing, the four function files and the three vocabularies' files run (SPEC §3). */
const THE_RUN_AGAIN = "CHAIN_GREEN applied=0 standing=11 functions=4 reference=3";

type Slugged = { slug: string };

/** A vocabulary's file under a root, as JSON reads it. */
const theFile = (root: string, table: string): Slugged[] => JSON.parse(readFileSync(join(root, "reference", `${table}.json`), "utf8")) as Slugged[];

/** The rows in the order the table is read in: by slug, by code unit. */
const bySlug = (rows: readonly Slugged[]): Slugged[] => [...rows].sort((one, other) => (one.slug < other.slug ? -1 : one.slug > other.slug ? 1 : 0));

/** Every row of the vocabulary, whole, by slug — the vocabulary is its file's, and is read whole. */
const theTable = (table: string): Promise<Record<string, unknown>[]> => asTheOwner((owner) => rowsOf(owner, `os.${table}`, `true order by t.slug collate "C"`));

/** A copy of the root, every file byte for byte, but `table`'s file written again without the row of `slug`. */
function aCopyWithout(table: string, slug: string): string {
  const rows = theFile(THE_ROOT, table);
  expect(rows.map((row) => row.slug)).toContain(slug);
  const copy = emptyDirectory();
  cpSync(THE_ROOT, copy, { recursive: true });
  writeFileSync(join(copy, "reference", `${table}.json`), `${JSON.stringify(rows.filter((row) => row.slug !== slug), null, 2)}\n`);
  return copy;
}

/** `chain up` of the root again, said whatever the work before it did; its answer is judged after. */
async function thenTheRootAgain(work: () => Promise<void>): Promise<void> {
  let again: Said | undefined;
  try {
    await work();
  } finally {
    again = await chainCommand([...CHAIN_UP], COMMAND_MS);
  }
  expectTheChainSaid(again, THE_RUN_AGAIN);
}

export function theVocabularies(aCase: Step): void {
  aCase("T1.10 each vocabulary holds exactly the rows of its file, read from db/reference — os.relationship_kinds, os.platforms, os.channel_kinds, each row whole; and client, mail and web are there by name: the three rows the schema itself names", LOOK_MS, async () => {
    for (const table of VOCABULARIES) expect(await theTable(table), table).toEqual(bySlug(theFile(THE_ROOT, table)));
    expect(await theTable("relationship_kinds")).toContainEqual({ slug: "client" });
    expect(await theTable("platforms")).toEqual(expect.arrayContaining([{ slug: "mail" }, { slug: "web" }]));
  });

  aCase("T1.10 each slug's form: a slug of small letters, digits and single hyphens accepted in each vocabulary and read back; a capital, a space, an underscore, two hyphens in a row, a hyphen at either end, or no slug at all refused (23514 <vocabulary>_slug_check); a slug its table holds, written again, refused (23505 <vocabulary>_pkey) — the owner's acts, rolled back", LOOK_MS, async () => {
    const formsIn = (table: string, held: string): Act[] => [
      [`${table}: a new slug of the form`, inserted(table, { slug: "t1-10-2-new" }), ACCEPTED],
      [`${table}: a capital`, inserted(table, { slug: "Tagged" }), `23514 ${table}_slug_check`],
      [`${table}: a space`, inserted(table, { slug: "two words" }), `23514 ${table}_slug_check`],
      [`${table}: an underscore`, inserted(table, { slug: "two_words" }), `23514 ${table}_slug_check`],
      [`${table}: two hyphens in a row`, inserted(table, { slug: "two--words" }), `23514 ${table}_slug_check`],
      [`${table}: a hyphen at its start`, inserted(table, { slug: "-words" }), `23514 ${table}_slug_check`],
      [`${table}: a hyphen at its end`, inserted(table, { slug: "words-" }), `23514 ${table}_slug_check`],
      [`${table}: no slug at all`, inserted(table, { slug: "" }), `23514 ${table}_slug_check`],
      [`${table}: ${held} again`, inserted(table, { slug: held }), `23505 ${table}_pkey`],
    ];
    const acts = [...formsIn("relationship_kinds", "client"), ...formsIn("platforms", "mail"), ...formsIn("channel_kinds", "site")];
    await actedOut(acts, async (owner) => {
      for (const table of VOCABULARIES) expect(await rowsOf(owner, `os.${table}`, "t.slug = $1", ["t1-10-2-new"]), table).toEqual([{ slug: "t1-10-2-new" }]);
    });
  });

  aCase(`T1.10 a kind taken out of a copy of its file leaves at the next run: a copy of the root whose channel_kinds.json lacks calendar — chain up --root <copy> → ${THE_RUN_AGAIN}, and os.channel_kinds is the copy's file, calendar gone; the root's own run → ${THE_RUN_AGAIN}, and the table is db/reference's file again, calendar back`, 3 * COMMAND_MS, async () => {
    const copy = aCopyWithout("channel_kinds", "calendar");
    await thenTheRootAgain(async () => {
      expectTheChainSaid(await chainCommand(["up", "--root", copy], COMMAND_MS), THE_RUN_AGAIN);
      const without = await theTable("channel_kinds");
      expect(without).toEqual(bySlug(theFile(copy, "channel_kinds")));
      expect(without).not.toContainEqual({ slug: "calendar" });
    });
    expect(await theTable("channel_kinds")).toEqual(bySlug(theFile(THE_ROOT, "channel_kinds")));
    expect(await theTable("channel_kinds")).toContainEqual({ slug: "calendar" });
  });

  aCase('T1.10 a kind a row still names fails the pass, and the table keeps its rows: a relationship of kind supplier committed under keys of its own; a copy of the root whose relationship_kinds.json lacks supplier — chain up --root <copy> → FAILED reference/relationship_kinds.json update or delete on table "relationship_kinds" violates foreign key constraint "relationships_kind_fkey" on table "relationships", then CHAIN_RED reference-failed applied=0, exit 1; os.relationship_kinds is still db/reference\'s file and the relationship stands; then its rows are removed by key, and the root\'s own run is green', 4 * COMMAND_MS, async () => {
    const K = keysOf(10, 4);
    const keys = [K(1), K(2), K(3)];
    const theSupplier = relationship(K(3), K(1), K(2), "supplier", null);
    const written: Act[] = [
      ["a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["a supplier", inserted("parties", party(K(2), "organisation", "A supplier")), ACCEPTED],
      ["the supplier's relationship with the brand, of kind supplier", inserted("relationships", theSupplier), ACCEPTED],
    ];
    const copy = aCopyWithout("relationship_kinds", "supplier");
    let removed: string[] = [];
    try {
      expect(await committed(written)).toEqual([...asExpected(written), `commit: ${ACCEPTED}`]);
      const said = await chainCommand(["up", "--root", copy], COMMAND_MS);
      expect(said.lines, said.stderr.slice(-1_500)).toEqual([
        'FAILED reference/relationship_kinds.json update or delete on table "relationship_kinds" violates foreign key constraint "relationships_kind_fkey" on table "relationships"',
        "CHAIN_RED reference-failed applied=0",
      ]);
      expect(said.code).toBe(1);
      expect(await theTable("relationship_kinds")).toEqual(bySlug(theFile(THE_ROOT, "relationship_kinds")));
      expect(await asTheOwner((owner) => byKeys(owner, "os.relationships", [K(3)]))).toEqual([theSupplier]);
    } finally {
      removed = await committed(removalOf(keys));
    }
    expect(removed).toEqual([...asExpected(removalOf(keys)), `commit: ${ACCEPTED}`]);
    expect(await asTheOwner(async (owner) => [...(await byKeys(owner, "os.relationships", keys)), ...(await byKeys(owner, "os.parties", keys)), ...(await byKeys(owner, "os.companies", keys))])).toEqual([]);
    expectTheChainSaid(await chainCommand([...CHAIN_UP], COMMAND_MS), THE_RUN_AGAIN);
    expect(await theTable("relationship_kinds")).toEqual(bySlug(theFile(THE_ROOT, "relationship_kinds")));
  });

  aCase(`T1.10 why client is held: with client taken out of a copy of relationship_kinds.json — chain up --root <copy> → ${THE_RUN_AGAIN}, client gone — a client relationship can no longer be written (23503 relationships_kind_fkey); the root's own run puts client back, and the same client relationship, with its clients row, is accepted and read back`, 3 * COMMAND_MS, async () => {
    const K = keysOf(10, 5);
    const theClient = relationship(K(3), K(1), K(2), "client", K(3));
    const setUp: Act[] = [
      ["set-up: a legal company", inserted("companies", company(K(1), "legal", "EUR", "DE")), ACCEPTED],
      ["set-up: a store", inserted("parties", party(K(2), "organisation", "A store")), ACCEPTED],
    ];
    const copy = aCopyWithout("relationship_kinds", "client");
    await thenTheRootAgain(async () => {
      expectTheChainSaid(await chainCommand(["up", "--root", copy], COMMAND_MS), THE_RUN_AGAIN);
      expect(await theTable("relationship_kinds")).not.toContainEqual({ slug: "client" });
      await actedOut([...setUp, ["the store, a client of the legal company", inserted("relationships", theClient), "23503 relationships_kind_fkey"]]);
    });
    expect(await theTable("relationship_kinds")).toContainEqual({ slug: "client" });
    const acts: Act[] = [
      ...setUp,
      ["the store, a client of the legal company", inserted("relationships", theClient), ACCEPTED],
      ["its clients row", inserted("clients", clientsRow(K(3), K(1), K(2))), ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(3)])).toEqual([theClient]);
    });
  });
}
