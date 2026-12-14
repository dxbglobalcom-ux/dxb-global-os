import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { emptyDirectory } from "../../chain/fixtures/chain-on-disk.ts";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { expectTheChainSaid } from "../../principals/fixtures/the-runs.ts";
import { COMMAND_MS, LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, asExpected, asTheOwner, byKeys, committed, rowsOf, type Act } from "../fixtures/the-owners-acts.ts";
import { CHAIN_UP, THE_ROOT } from "../fixtures/the-root.ts";
import { clientsRow, company, inserted, keysOf, party, relationship, removalOf, type Row } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.10 (§2 decision 13): the first three vocabularies of the real chain. Each table is its file,
// read from the root's reference/ (db/reference); three rows are named by the schema itself and held here by name.
// A copy of the root — every file byte for byte, one vocabulary's file or two written again with a row taken out or
// added — is run by `chain up --root <copy>` on the instance the root built; the root's own run puts the vocabularies
// back, always in a `finally`, and is seen to: its verdict, and each table read whole against its file. A run of the
// root that does not put them back stops every later case of the test file at once (`aVocabularyNotPutBack`, asked
// by the file's own cases) — no case runs on a vocabulary that is not db/reference's. The copies are directories of
// their own, removed when the test file ends. A row the case commits is removed by key.

const VOCABULARIES = ["relationship_kinds", "platforms", "channel_kinds"] as const;
type Vocabulary = (typeof VOCABULARIES)[number];

/** `chain up` on an instance the root built, with the root or a copy of it: nothing to apply, the fifteen standing (piece 18 brought the twelfth and thirteenth, piece 19 the fourteenth and fifteenth), the eight function files and the four vocabularies' files run (SPEC §3; piece 19 brought four functions and the fourth vocabulary). */
const THE_RUN_AGAIN = "CHAIN_GREEN applied=0 standing=15 functions=8 reference=4";

/** The chain's command, when a copy's relationship_kinds.json lacks a kind a relationship still names: the server's refusal at that file, and the run red. */
const SUPPLIER_STILL_NAMED = [
  'FAILED reference/relationship_kinds.json update or delete on table "relationship_kinds" violates foreign key constraint "relationships_kind_fkey" on table "relationships"',
  "CHAIN_RED reference-failed applied=0",
];

type Slugged = { slug: string };

/** A vocabulary's file under a root, as JSON reads it. */
const theFile = (root: string, table: Vocabulary): Slugged[] => JSON.parse(readFileSync(join(root, "reference", `${table}.json`), "utf8")) as Slugged[];

/** The rows in the order the table is read in: by slug, by code unit. */
const bySlug = (rows: readonly Slugged[]): Slugged[] => [...rows].sort((one, other) => (one.slug < other.slug ? -1 : one.slug > other.slug ? 1 : 0));

/** Every row of the vocabulary, whole, by slug — the vocabulary is its file's, and is read whole. */
const theTable = (table: Vocabulary): Promise<Record<string, unknown>[]> => asTheOwner((owner) => rowsOf(owner, `os.${table}`, `true order by t.slug collate "C"`));

/** What a copy changes in one vocabulary's file: a row it takes out, a row it adds. */
type Change = { table: Vocabulary; without?: string; gaining?: string };

/** A copy of the root, every file byte for byte but the files these changes name — each written again, by slug, with its row taken out or added. */
function aCopyWith(...changes: Change[]): string {
  const copy = emptyDirectory();
  cpSync(THE_ROOT, copy, { recursive: true });
  for (const { table, without, gaining } of changes) {
    const slugs = theFile(THE_ROOT, table).map((row) => row.slug);
    if (without !== undefined) expect(slugs, table).toContain(without);
    if (gaining !== undefined) expect(slugs, table).not.toContain(gaining);
    const kept = slugs.filter((slug) => slug !== without).map((slug) => ({ slug }));
    writeFileSync(join(copy, "reference", `${table}.json`), `${JSON.stringify(bySlug(gaining === undefined ? kept : [...kept, { slug: gaining }]), null, 2)}\n`);
  }
  return copy;
}

/** Said once a run of the root did not put the vocabularies back; from then on every later case of the test file stops at once. */
let notPutBack: string | undefined;

/** Why the vocabularies may not be db/reference's files any more — a run of the root that did not put them back — or undefined while they are. */
export const aVocabularyNotPutBack = (): string | undefined => notPutBack;

/**
 * `chain up` of the root after a case ran a copy: the vocabularies made db/reference's files again, seen by the run's
 * verdict and by each table read whole against its file. Never throws: it answers what went wrong, and latches it.
 */
async function putTheRootBack(after: string): Promise<string | undefined> {
  let wrong: string | undefined;
  try {
    const said = await chainCommand([...CHAIN_UP], COMMAND_MS);
    if (said.code !== 0 || said.lines.at(-1) !== THE_RUN_AGAIN) wrong = `it said ${JSON.stringify(said.lines.at(-1) ?? "")}, exit ${said.code}`;
    for (const table of wrong === undefined ? VOCABULARIES : []) {
      if (JSON.stringify(await theTable(table)) !== JSON.stringify(bySlug(theFile(THE_ROOT, table)))) wrong = `os.${table} is not its file after it`;
    }
  } catch (failure) {
    wrong = `it failed: ${String(failure)}`;
  }
  if (wrong === undefined) return undefined;
  notPutBack ??= `the root's run after ${after} did not put the vocabularies back — ${wrong}`;
  return notPutBack;
}

/** `work`, then the root put back in `finally` whatever the work did; a root not put back fails the case, and every later one. */
async function thenTheRootAgain(after: string, work: () => Promise<void>): Promise<void> {
  let notBack: string | undefined;
  try {
    await work();
  } finally {
    notBack = await putTheRootBack(after);
  }
  if (notBack !== undefined) throw new Error(notBack);
}

/** A brand, a party, and the party's relationship with the brand of kind supplier — under the case's keys 1 to 3 — and the acts that write them. */
function aSupplier(K: (n: number) => string) {
  const theSupplier = relationship(K(3), K(1), K(2), "supplier", null);
  const written: Act[] = [
    ["a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
    ["a supplier", inserted("parties", party(K(2), "organisation", "A supplier")), ACCEPTED],
    ["the supplier's relationship with the brand, of kind supplier", inserted("relationships", theSupplier), ACCEPTED],
  ];
  return { theSupplier, written, keys: [K(1), K(2), K(3)] };
}

/**
 * `work` with a supplier relationship committed under the case's keys; then, in `finally` whatever the work did, its
 * rows removed by key — the three it wrote, no clients row — and, in the `finally` of that, the root put back.
 */
async function withASupplierStanding(K: (n: number) => string, after: string, work: (theSupplier: Row) => Promise<void>): Promise<void> {
  const { theSupplier, written, keys } = aSupplier(K);
  const removing = removalOf(keys, { clients: 0, relationships: 1, parties: 1, companies: 1 });
  let removed: string[] = [];
  let notBack: string | undefined;
  try {
    expect(await committed(written)).toEqual([...asExpected(written), `commit: ${ACCEPTED}`]);
    await work(theSupplier);
  } finally {
    try {
      removed = await committed(removing);
    } finally {
      notBack = await putTheRootBack(after);
    }
  }
  if (notBack !== undefined) throw new Error(notBack);
  expect(removed).toEqual([...asExpected(removing), `commit: ${ACCEPTED}`]);
  expect(await asTheOwner(async (owner) => [...(await byKeys(owner, "os.relationships", keys)), ...(await byKeys(owner, "os.parties", keys)), ...(await byKeys(owner, "os.companies", keys))])).toEqual([]);
}

/** The slug a copy's channel_kinds.json gains in the case of the failed pass: no file holds it. */
const A_NEW_KIND = "t1-10-7-new";

export function theVocabularies(aCase: Step): void {
  aCase("T1.10 each vocabulary holds exactly the rows of its file, read from db/reference — os.relationship_kinds, os.platforms, os.channel_kinds, each row whole; and client, mail and web are there by name: the three rows the schema itself names", LOOK_MS, async () => {
    for (const table of VOCABULARIES) expect(await theTable(table), table).toEqual(bySlug(theFile(THE_ROOT, table)));
    expect(await theTable("relationship_kinds")).toContainEqual({ slug: "client" });
    expect(await theTable("platforms")).toEqual(expect.arrayContaining([{ slug: "mail" }, { slug: "web" }]));
  });

  aCase("T1.10 each slug's form: a slug of small letters, digits and single hyphens accepted in each vocabulary and read back; a capital, a space, an underscore, two hyphens in a row, a hyphen at either end, or no slug at all refused (23514 <vocabulary>_slug_check); a slug its table holds, written again, refused (23505 <vocabulary>_pkey) — the owner's acts, rolled back", LOOK_MS, async () => {
    const formsIn = (table: Vocabulary, held: string): Act[] => [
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

  aCase(`T1.10 a kind taken out of a copy of its file leaves at the next run: a copy of the root whose channel_kinds.json lacks calendar — chain up --root <copy> → ${THE_RUN_AGAIN}, and os.channel_kinds is the copy's file, calendar gone; the root's own run, in a finally → ${THE_RUN_AGAIN}, and the table is db/reference's file again, calendar back`, 3 * COMMAND_MS, async () => {
    const copy = aCopyWith({ table: "channel_kinds", without: "calendar" });
    await thenTheRootAgain("the copy without calendar", async () => {
      expectTheChainSaid(await chainCommand(["up", "--root", copy], COMMAND_MS), THE_RUN_AGAIN);
      const without = await theTable("channel_kinds");
      expect(without).toEqual(bySlug(theFile(copy, "channel_kinds")));
      expect(without).not.toContainEqual({ slug: "calendar" });
    });
    expect(await theTable("channel_kinds")).toEqual(bySlug(theFile(THE_ROOT, "channel_kinds")));
    expect(await theTable("channel_kinds")).toContainEqual({ slug: "calendar" });
  });

  aCase("T1.10 a kind a row still names cannot be removed, asked of the server directly: a supplier relationship standing, the owner's delete from os.relationship_kinds where slug = 'supplier' is refused (23503 relationships_kind_fkey) — the SQLSTATE and the constraint under the text the chain's command says in the case after this one; supplier and the relationship read back — the owner's acts, rolled back", LOOK_MS, async () => {
    const K = keysOf(10, 6);
    const { theSupplier, written } = aSupplier(K);
    const acts: Act[] = [...written, ["supplier removed from the vocabulary by the owner", ["delete from os.relationship_kinds where slug = $1", ["supplier"]], "23503 relationships_kind_fkey"]];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.relationship_kinds", "t.slug = $1", ["supplier"])).toEqual([{ slug: "supplier" }]);
      expect(await byKeys(owner, "os.relationships", [K(3)])).toEqual([theSupplier]);
    });
  });

  aCase(`T1.10 a kind a row still names fails the pass, and the table keeps its rows: a relationship of kind supplier committed under keys of its own; a copy of the root whose relationship_kinds.json lacks supplier — chain up --root <copy> → ${SUPPLIER_STILL_NAMED.join(", then ")}, exit 1; os.relationship_kinds is still db/reference's file and the relationship stands; then, in a finally, its rows are removed by key — the three it wrote — and the root's own run puts the vocabularies back`, 4 * COMMAND_MS, async () => {
    const copy = aCopyWith({ table: "relationship_kinds", without: "supplier" });
    await withASupplierStanding(keysOf(10, 4), "the copy without supplier", async (theSupplier) => {
      const said = await chainCommand(["up", "--root", copy], COMMAND_MS);
      expect(said.lines, said.stderr.slice(-1_500)).toEqual(SUPPLIER_STILL_NAMED);
      expect(said.code).toBe(1);
      expect(await theTable("relationship_kinds")).toEqual(bySlug(theFile(THE_ROOT, "relationship_kinds")));
      expect(await asTheOwner((owner) => byKeys(owner, "os.relationships", [String(theSupplier.id)]))).toEqual([theSupplier]);
    });
  });

  aCase(`T1.10 a failed pass leaves nothing of itself — the pass (foundation/chain/src/reference-pass.ts) writes the tables by name, each after any it references: channel_kinds, platforms, relationship_kinds; it adds to them all before it removes, and removes in the opposite order — so in a copy whose channel_kinds.json gains ${A_NEW_KIND} and whose relationship_kinds.json lacks supplier, the new channel kind is inserted before the removal of supplier is refused. The addition alone, from a copy of its own, is taken (${THE_RUN_AGAIN}, ${A_NEW_KIND} there) and the root's run takes it out; then, a supplier relationship standing, the copy with both changes → the refusal at reference/relationship_kinds.json, CHAIN_RED reference-failed applied=0, exit 1 — and both tables, read after it, are db/reference's files: ${A_NEW_KIND} absent, supplier there`, 6 * COMMAND_MS, async () => {
    const theAdditionAlone = aCopyWith({ table: "channel_kinds", gaining: A_NEW_KIND });
    const both = aCopyWith({ table: "channel_kinds", gaining: A_NEW_KIND }, { table: "relationship_kinds", without: "supplier" });
    await thenTheRootAgain("the copy gaining a channel kind", async () => {
      expectTheChainSaid(await chainCommand(["up", "--root", theAdditionAlone], COMMAND_MS), THE_RUN_AGAIN);
      expect(await theTable("channel_kinds")).toEqual(bySlug(theFile(theAdditionAlone, "channel_kinds")));
      expect(await theTable("channel_kinds")).toContainEqual({ slug: A_NEW_KIND });
    });
    expect(await theTable("channel_kinds")).not.toContainEqual({ slug: A_NEW_KIND });
    await withASupplierStanding(keysOf(10, 7), "the copy gaining a channel kind and lacking supplier", async (theSupplier) => {
      const said = await chainCommand(["up", "--root", both], COMMAND_MS);
      expect(said.lines, said.stderr.slice(-1_500)).toEqual(SUPPLIER_STILL_NAMED);
      expect(said.code).toBe(1);
      const channelKinds = await theTable("channel_kinds");
      expect(channelKinds, `${A_NEW_KIND} left by the failed pass`).not.toContainEqual({ slug: A_NEW_KIND });
      expect(channelKinds).toEqual(bySlug(theFile(THE_ROOT, "channel_kinds")));
      expect(await theTable("relationship_kinds")).toEqual(bySlug(theFile(THE_ROOT, "relationship_kinds")));
      expect(await asTheOwner((owner) => byKeys(owner, "os.relationships", [String(theSupplier.id)]))).toEqual([theSupplier]);
    });
  });

  aCase(`T1.10 why client is held: with client taken out of a copy of relationship_kinds.json — chain up --root <copy> → ${THE_RUN_AGAIN}, client gone — a client relationship can no longer be written (23503 relationships_kind_fkey); the root's own run, in a finally, puts client back, and the same client relationship, with its clients row, is accepted and read back`, 3 * COMMAND_MS, async () => {
    const K = keysOf(10, 5);
    const theClient = relationship(K(3), K(1), K(2), "client", K(3));
    const setUp: Act[] = [
      ["set-up: a legal company", inserted("companies", company(K(1), "legal", "EUR", "DE")), ACCEPTED],
      ["set-up: a store", inserted("parties", party(K(2), "organisation", "A store")), ACCEPTED],
    ];
    const copy = aCopyWith({ table: "relationship_kinds", without: "client" });
    await thenTheRootAgain("the copy without client", async () => {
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
