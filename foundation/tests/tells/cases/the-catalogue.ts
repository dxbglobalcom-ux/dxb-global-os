import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { ACCEPTED, actedOut, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { qualifiedLinesOf } from "../../fixed/fixtures/reading-the-catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheOwner, rowsOf } from "../../shape/fixtures/the-owners-acts.ts";
import { THE_ROOT } from "../fixtures/the-root.ts";
import { aWord } from "../fixtures/the-rows.ts";

// Piece 19's SPEC §5 T4.3, its first half — on the instance where nothing is committed into the catalogue (§2 decision
// 11; the-chain.md §3, Reference). os.event_types is a vocabulary the code owns: its comment begins with the word
// `vocabulary`, it is an ordinary table of os, and the one key onto it writes nothing — what the reference pass asks of
// a table before it makes it equal to its file. It holds one column, the word, its key, in the form `family.what`:
// small letters, digits and single underscores, one dot or more. After a clean build it is empty, and equal to its file,
// db/reference/event_types.json. The second half — a word an event names cannot leave — is the other instance's
// (cases/a-word-an-event-names.ts). Every write here is the owner's, in a transaction rolled back.

/** The mark the reference pass and the snapshot read in a vocabulary's comment: the word `vocabulary`, whole, first (the-chain.md §3). */
const A_VOCABULARYS_COMMENT = /^vocabulary(?![\p{L}\p{N}_])/u;

/** What the catalogue says of the table: its comment, its kind, its columns, its key, and every key onto it with its update and delete actions. */
async function theTableOn(owner: Client) {
  const table = "'os.event_types'::pg_catalog.regclass";
  return {
    comment: await valueOf(owner, `select pg_catalog.obj_description(${table}, 'pg_class')`),
    kind: await valueOf(owner, `select c.relkind::pg_catalog.text from pg_catalog.pg_class c where c.oid = ${table}`),
    columns: await columnOf(owner, `select a.attname::pg_catalog.text from pg_catalog.pg_attribute a where a.attrelid = ${table} and a.attnum > 0 and not a.attisdropped order by a.attnum`),
    key: await qualifiedLinesOf(owner, `select pg_catalog.pg_get_constraintdef(c.oid) from pg_catalog.pg_constraint c where c.conrelid = ${table} and c.contype = 'p'`),
    onto: await qualifiedLinesOf(
      owner,
      `select c.conrelid::pg_catalog.regclass::pg_catalog.text || ' ' || c.conname::pg_catalog.text || ' on update ' || c.confupdtype::pg_catalog.text || ' on delete ' || c.confdeltype::pg_catalog.text
         from pg_catalog.pg_constraint c where c.confrelid = ${table} and c.contype = 'f'`,
    ),
  };
}

/** Words of the form, each taken; and words that are not, each with what is wrong with it. */
const TAKEN = ["job.started", "run.part_done", "job.step2", "job2.done_3", "a.b", "delivery.look.sent"];
const REFUSED: readonly (readonly [word: string, why: string])[] = [
  ["job", "no dot"],
  ["Job.started", "a capital"],
  ["job.part-done", "a hyphen"],
  ["job.part__done", "two underscores in a row"],
  ["job._done", "a part opening with an underscore"],
  ["job.done_", "a part ending with one"],
  ["job..done", "two dots in a row"],
  ["job.", "a dot at its end"],
  [".job", "a dot at its start"],
  ["2job.done", "a family opening with a digit"],
  ["job.2done", "a what opening with a digit"],
  ["job.part done", "a space"],
  ["job.donë", "a letter outside a to z"],
  ["", "no word at all"],
];

export function theCatalogue(aCase: Step): void {
  aCase("T4.3 the catalogue is a vocabulary by its comment: os.event_types' comment begins with the word vocabulary, as the reference pass asks; it is an ordinary table (r); it holds one column, slug — its primary key — and the one key onto it, events_type_fkey of os.events, writes nothing: NO ACTION on update and on delete (a). The instrument: in a transaction rolled back, the comment said again without the word — the reading sees it no longer begins so", LOOK_MS, async () => {
    const { comment, ...theRest } = await asTheOwner(theTableOn);
    expect(comment).toEqual(expect.stringMatching(A_VOCABULARYS_COMMENT));
    expect(theRest).toEqual({ kind: "r", columns: ["slug"], key: ["PRIMARY KEY (slug)"], onto: ["os.events events_type_fkey on update a on delete a"] });
    const unmarked = await asTheOwner(async (owner) => {
      await owner.query("comment on table os.event_types is 'the closed catalogue of what an event can say has happened'");
      return theTableOn(owner);
    });
    expect(A_VOCABULARYS_COMMENT.test(String(unmarked.comment))).toBe(false);
  });

  aCase(`T4.3 a word's form — family.what, small letters, digits and single underscores, one dot or more: ${TAKEN.join(", ")}, each taken and read back; ${REFUSED.map(([word, why]) => `${JSON.stringify(word)} (${why})`).join(", ")}, each refused 23514 event_types_slug_check; a word the catalogue holds, written again, refused 23505 event_types_pkey; none, refused 23502 — the owner's acts, rolled back`, LOOK_MS, async () => {
    const acts: Act[] = [
      ...TAKEN.map((word): Act => [`${word}: taken`, aWord(word), ACCEPTED]),
      ...REFUSED.map(([word, why]): Act => [`${JSON.stringify(word)}: ${why}`, aWord(word), "23514 event_types_slug_check"]),
      ["job.started again", aWord("job.started"), "23505 event_types_pkey"],
      ["none", ["insert into os.event_types (slug) values (null)", []], '23502 null value in column "slug" of relation "event_types" violates not-null constraint'],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.event_types", "t.slug = any($1::pg_catalog.text[]) order by t.slug collate \"C\"", [[...TAKEN, ...REFUSED.map(([word]) => word)]])).toEqual(
        [...TAKEN].sort().map((slug) => ({ slug })),
      );
    });
  });

  aCase("T4.3 after a clean build the catalogue is empty, and equal to its file: db/reference/event_types.json holds no word ([]) and os.event_types, read whole, holds none — nothing commits a word on this instance (decision 11: a word arrives with the door that writes it). The instrument: in a transaction rolled back, a word written — the same reading finds it", LOOK_MS, async () => {
    const theFile = JSON.parse(readFileSync(join(THE_ROOT, "reference", "event_types.json"), "utf8")) as unknown;
    const theTable = (owner: Client) => rowsOf(owner, "os.event_types", 'true order by t.slug collate "C"');
    expect(theFile, "the file").toEqual([]);
    expect(await asTheOwner(theTable), "the table").toEqual(theFile);
    expect(
      await asTheOwner(async (owner) => {
        await owner.query("insert into os.event_types (slug) values ('t4.read')");
        return theTable(owner);
      }),
    ).toEqual([{ slug: "t4.read" }]);
  });
}
