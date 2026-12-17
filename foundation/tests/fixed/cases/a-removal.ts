import type { Client } from "pg";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheOwner, byKeys, signedHere } from "../../shape/fixtures/the-owners-acts.ts";
import { FEB, authority, clientsRow, company, contact, inserted as aRowOfTheShape, party, relationship } from "../../shape/fixtures/the-shape.ts";
import { ANOTHER_HASH, HASH, book, grant, inserted as aRowOfWhoWorks, jobType, maker, model, need, seatRole, slugsOf, tool } from "../../workers/fixtures/the-workers.ts";
import { THE_EIGHT, oneRowOfEach, type Guarded } from "../fixtures/one-row-of-each.ts";
import { ACCEPTED, THE_GUARD, actedOut, changed, keysOf, type Act, type Row } from "../fixtures/the-guards-road.ts";
import { qualifiedLinesOf } from "../fixtures/reading-the-catalogue.ts";

// Piece 19's SPEC §5 T1.4 — a row's removal is the keys' (§2 decision 7). A row something names cannot be removed and
// written again under its key in one statement: each of the six keys decision 7 says again ON DELETE RESTRICT refuses it
// at once (23503, at that key) — under NO ACTION it would have been judged at the statement's end, found the new row and
// taken it, walking round "fixed once written". Its key moved aside with another row written under it — the writing
// reading the moving, so that the move runs first — is refused by the guard (23001, its id). A row nothing names may be
// removed, and written again, on every guarded table: decision 7's limit, said as that. The six keys are read from the
// catalogue against a list spelled here; and decision 7's rule for every later piece — a key onto a table that carries
// os.fn_fixed is ON DELETE RESTRICT — is read over every key onto such a table, none named. Each is the owner's act in
// a transaction rolled back: nothing of it stays.

/** The key aside from the one a row stands under, in the case's own keys: n + 20. */
const ASIDE = 20;

/** The six keys of decision 7, each as pg_get_constraintdef prints it with the table it stands on and its delete action — spelled by hand from 0014 and 0020. */
const THE_SIX = [
  "os.book_tools book_tools_book_id_fkey r FOREIGN KEY (book_id) REFERENCES os.books(id) ON DELETE RESTRICT",
  "os.book_tools book_tools_tool_id_fkey r FOREIGN KEY (tool_id) REFERENCES os.tools(id) ON DELETE RESTRICT",
  "os.clients clients_relationship_fkey r FOREIGN KEY (id, company_id, party_id, kind) REFERENCES os.relationships(id, company_id, party_id, kind) ON DELETE RESTRICT",
  "os.contact_authorities contact_authorities_relationship_fkey r FOREIGN KEY (relationship_id, party_id) REFERENCES os.relationships(id, party_id) ON DELETE RESTRICT",
  "os.models models_maker_id_fkey r FOREIGN KEY (maker_id) REFERENCES os.model_makers(id) ON DELETE RESTRICT",
  "os.seat_role_tools seat_role_tools_tool_fkey r FOREIGN KEY (tool_id, tool_reach) REFERENCES os.tools(id, reach) ON DELETE RESTRICT",
];

/** The same six, as the rule's reading says a key: its table, its name, the table it points at, its delete action. */
const THE_SIX_ONTO = [
  "os.book_tools book_tools_book_id_fkey onto os.books r",
  "os.book_tools book_tools_tool_id_fkey onto os.tools r",
  "os.clients clients_relationship_fkey onto os.relationships r",
  "os.contact_authorities contact_authorities_relationship_fkey onto os.relationships r",
  "os.models models_maker_id_fkey onto os.model_makers r",
  "os.seat_role_tools seat_role_tools_tool_fkey onto os.tools r",
];

/** The six by their names, each whole: `<table> <key> <delete action> <definition>`. */
const SIX_BY_NAME = `
select c.conrelid::pg_catalog.regclass::pg_catalog.text || ' ' || c.conname::pg_catalog.text || ' ' || c.confdeltype::pg_catalog.text || ' ' || pg_catalog.pg_get_constraintdef(c.oid)
  from pg_catalog.pg_constraint c
 where c.contype = 'f' and c.connamespace = 'os'::pg_catalog.regnamespace and c.conname = any($1::pg_catalog.text[])`;

/** Every foreign key of the database onto a table a trigger of os.fn_fixed() stands on, none named: `<table> <key> onto <table> <delete action>`. */
const ONTO_A_GUARDED_TABLE = `
select c.conrelid::pg_catalog.regclass::pg_catalog.text || ' ' || c.conname::pg_catalog.text || ' onto ' || c.confrelid::pg_catalog.regclass::pg_catalog.text || ' ' || c.confdeltype::pg_catalog.text
  from pg_catalog.pg_constraint c
 where c.contype = 'f' and exists (select 1 from pg_catalog.pg_trigger t where t.tgrelid = c.confrelid and t.tgfoid = 'os.fn_fixed()'::pg_catalog.regprocedure)`;

/** Both readings, every name said with its schema. */
async function theKeysRead(client: Client): Promise<{ six: string[]; onto: string[] }> {
  const names = THE_SIX.map((line) => line.split(" ")[1]);
  return { six: await qualifiedLinesOf(client, SIX_BY_NAME, [names]), onto: await qualifiedLinesOf(client, ONTO_A_GUARDED_TABLE) };
}

/** A guarded table's row nothing names, removed and written again under its key in one statement with other values — and the row that must then stand. */
function writtenAgain(table: Guarded, row: Row, slug: (what: string) => string, toolSlug: (what: string) => string): readonly [string, readonly unknown[], Row] {
  const gone = (returning: string) => `with gone as (delete from os.${table} where id = $1 returning ${returning}) insert into os.${table}`;
  switch (table) {
    case "relationships":
      return [`${gone("id, company_id, party_id")} (id, company_id, party_id, kind, starts_at) select gone.id, gone.company_id, gone.party_id, 'provider', $2::pg_catalog.timestamptz from gone`, [row.id, FEB], { ...row, kind: "provider", starts_at: FEB }];
    case "contact_authorities":
      return [`${gone("id, contact_id, relationship_id, party_id")} (id, contact_id, relationship_id, party_id, starts_at) select gone.id, gone.contact_id, gone.relationship_id, gone.party_id, $2::pg_catalog.timestamptz from gone`, [row.id, FEB], { ...row, starts_at: FEB }];
    case "channel_uses":
      return [`${gone("id, channel_id, company_id")} (id, channel_id, company_id, serves, role, starts_at) select gone.id, gone.channel_id, gone.company_id, 'own', 'staff', $2::pg_catalog.timestamptz from gone`, [row.id, FEB], { ...row, role: "staff", starts_at: FEB }];
    case "principals":
      return [`${gone("id")} (id, kind, login) select gone.id, 'service', $2::pg_catalog.text from gone`, [row.id, "t4_1_another_service"], { ...row, login: "t4_1_another_service" }];
    case "tools":
      return [`${gone("id")} (id, slug, reach) select gone.id, $2::pg_catalog.text, 'machine' from gone`, [row.id, toolSlug("shell")], { ...row, slug: toolSlug("shell"), reach: "machine" }];
    case "books":
      return [`${gone("id, job_type_id")} (id, job_type_id, version, path, hash) select gone.id, gone.job_type_id, 2, $2::pg_catalog.text, $3::pg_catalog.text from gone`, [row.id, "offices/t4-1/books/site/v2.md", ANOTHER_HASH], { ...row, version: 2, path: "offices/t4-1/books/site/v2.md", hash: ANOTHER_HASH }];
    case "model_makers":
      return [`${gone("id")} (id, slug) select gone.id, $2::pg_catalog.text from gone`, [row.id, slug("mistral")], { ...row, slug: slug("mistral") }];
    case "models":
      return [`${gone("id, maker_id")} (id, maker_id, maker_ref, status, tier) select gone.id, gone.maker_id, 't4-1-another-model', 'active', 10 from gone`, [row.id], { ...row, maker_ref: "t4-1-another-model", status: "active", tier: 10 }];
  }
}

export function aRemoval(aCase: Step): void {
  aCase("T1.4 decision 7's limit, said as that: on each of the eight guarded tables a row nothing names — a supplier relationship, an authority, a use, a service's principal, a tool, a version of a book, a maker no model names, a model — removed and written again under its key, with other values, in one statement: accepted, read back with the values it was written again with; then removed: accepted, touching its one row — nothing rests on such a row, and nothing stands under its key after", LOOK_MS, async () => {
    const S = oneRowOfEach(4, 1);
    const acts: Act[] = [
      ...S.acts,
      ...THE_EIGHT.flatMap((table): Act[] => {
        const [sql, values, row] = writtenAgain(table, S.rowOf[table], S.slug, S.toolSlug);
        return [
          [`os.${table}: the row nothing names removed and written again under its key, in one statement`, changed(table, sql, values, row), ACCEPTED],
          [`os.${table}: that row removed`, [`delete from os.${table} where id = $1`, [row.id]], ACCEPTED],
        ];
      }),
    ];
    await actedOut(acts, async (owner) => {
      for (const table of THE_EIGHT) expect(await byKeys(owner, `os.${table}`, [String(S.rowOf[table].id)]), table).toEqual([]);
    });
  });

  aCase("T1.4 a row something names, for each of the six keys of decision 7 — the client relationship its clients row names, the partnership an authority names, the tool a grant names, the version a need names, the tool a need names, the maker a model names: removed and written again under its key in one statement, with other values — refused at that key at once, 23503 (clients_relationship_fkey, contact_authorities_relationship_fkey, seat_role_tools_tool_fkey, book_tools_book_id_fkey, book_tools_tool_id_fkey, models_maker_id_fkey); its key moved aside and another row written under it, the writing reading the moving so that the move runs first — refused 23001 by os.fn_fixed, naming id of its table (the client relationship moved aside turned a partnership, its client emptied, so that no rule of the table speaks first); and the writing that does not read the moving runs first and is refused by the table's own primary key (23505 tools_pkey); every row read back as written, nothing under a key it was moved to", LOOK_MS, async () => {
    const K = keysOf(4, 2);
    const { slug, toolSlug } = slugsOf(4, 2);
    const clientOf = relationship(K(4), K(1), K(2), "client", K(4));
    const partnership = relationship(K(5), K(1), K(3), "partner", null);
    const granted = tool(K(9), toolSlug("desk_read"), "door");
    const needed = tool(K(10), toolSlug("site_check"), "door");
    const version = book(K(12), K(11), 1, "offices/t4-2/books/site/v1.md");
    const itsMaker = maker(K(13), slug("anthropic"));
    const aside = (n: number): string => K(n + ASIDE);
    const aToolWrittenAgain = "with gone as (delete from os.tools where id = $1 returning id, reach) insert into os.tools (id, slug, reach) select gone.id, $2::pg_catalog.text, gone.reach from gone";
    const aToolsKeyMovedAside = "with moved as (update os.tools set id = $2 where id = $1 returning reach) insert into os.tools (id, slug, reach) select $1::pg_catalog.uuid, $3::pg_catalog.text, moved.reach from moved";
    const acts: Act[] = [
      ["set-up: a legal company", aRowOfTheShape("companies", company(K(1), "legal", "EUR", "DE")), ACCEPTED],
      ["set-up: a client", aRowOfTheShape("parties", party(K(2), "person", "A client")), ACCEPTED],
      ["set-up: a store", aRowOfTheShape("parties", party(K(3), "organisation", "A store")), ACCEPTED],
      ["set-up: the client relationship", aRowOfTheShape("relationships", clientOf), ACCEPTED],
      ["set-up: its clients row", aRowOfTheShape("clients", clientsRow(K(4), K(1), K(2))), ACCEPTED],
      ["set-up: the store, a partner of the company", aRowOfTheShape("relationships", partnership), ACCEPTED],
      ["set-up: the store's contact", aRowOfTheShape("contacts", contact(K(6), K(3), "Ali", null)), ACCEPTED],
      ["set-up: the contact's authority for the partnership", aRowOfTheShape("contact_authorities", authority(K(7), K(6), K(5), K(3))), ACCEPTED],
      ["set-up: a walled seat role", aRowOfWhoWorks("seat_roles", seatRole(K(8), slug("walled"), "walled")), ACCEPTED],
      ["set-up: a door's tool", aRowOfWhoWorks("tools", granted), ACCEPTED],
      ["set-up: the seat role given it", aRowOfWhoWorks("seat_role_tools", grant(K(8), "walled", K(9), "door")), ACCEPTED],
      ["set-up: another door's tool", aRowOfWhoWorks("tools", needed), ACCEPTED],
      ["set-up: a job type the seat role owns", aRowOfWhoWorks("job_types", jobType(K(11), slug("one-page-site"), K(8))), ACCEPTED],
      ["set-up: the type's book, version 1", aRowOfWhoWorks("books", version), ACCEPTED],
      ["set-up: the version names the other tool as a need", aRowOfWhoWorks("book_tools", need(K(12), K(8), K(10))), ACCEPTED],
      ["set-up: a maker", aRowOfWhoWorks("model_makers", itsMaker), ACCEPTED],
      ["set-up: a model of it", aRowOfWhoWorks("models", model(K(14), K(13), "t4-2-model", "testing", null)), ACCEPTED],
      // Removed and written again under its key, in one statement: each refused at once at the key that names it.
      ["the client relationship removed and written again, another start", ["with gone as (delete from os.relationships where id = $1 returning id, company_id, party_id, kind, client_id) insert into os.relationships (id, company_id, party_id, kind, client_id, starts_at) select gone.id, gone.company_id, gone.party_id, gone.kind, gone.client_id, $2::pg_catalog.timestamptz from gone", [K(4), FEB]], "23503 clients_relationship_fkey"],
      ["the partnership removed and written again, a supplier", ["with gone as (delete from os.relationships where id = $1 returning id, company_id, party_id) insert into os.relationships (id, company_id, party_id, kind) select gone.id, gone.company_id, gone.party_id, 'supplier' from gone", [K(5)]], "23503 contact_authorities_relationship_fkey"],
      ["the granted tool removed and written again, another slug", [aToolWrittenAgain, [K(9), toolSlug("desk_write")]], "23503 seat_role_tools_tool_fkey"],
      ["the version removed and written again, another path", ["with gone as (delete from os.books where id = $1 returning id, job_type_id, version, hash) insert into os.books (id, job_type_id, version, path, hash) select gone.id, gone.job_type_id, gone.version, $2::pg_catalog.text, gone.hash from gone", [K(12), "offices/t4-2/books/site/v1-again.md"]], "23503 book_tools_book_id_fkey"],
      ["the needed tool removed and written again, another slug", [aToolWrittenAgain, [K(10), toolSlug("site_check_again")]], "23503 book_tools_tool_id_fkey"],
      ["the maker removed and written again, another slug", ["with gone as (delete from os.model_makers where id = $1 returning id) insert into os.model_makers (id, slug) select gone.id, $2::pg_catalog.text from gone", [K(13), slug("openai")]], "23503 models_maker_id_fkey"],
      // Its key moved aside and another row written under it, the writing reading the moving: refused by the guard.
      ["the client relationship's key moved aside — turned a partnership, its client emptied — and a client relationship written under it", ["with moved as (update os.relationships set id = $2, kind = 'partner', client_id = null where id = $1 returning company_id, party_id) insert into os.relationships (id, company_id, party_id, kind, client_id) select $1::pg_catalog.uuid, moved.company_id, moved.party_id, 'client', $1::pg_catalog.uuid from moved", [K(4), aside(4)]], THE_GUARD.fixed("relationships", "id")],
      ["the partnership's key moved aside and a supplier written under it", ["with moved as (update os.relationships set id = $2 where id = $1 returning company_id, party_id) insert into os.relationships (id, company_id, party_id, kind) select $1::pg_catalog.uuid, moved.company_id, moved.party_id, 'supplier' from moved", [K(5), aside(5)]], THE_GUARD.fixed("relationships", "id")],
      ["the granted tool's key moved aside and a tool written under it", [aToolsKeyMovedAside, [K(9), aside(9), toolSlug("desk_write")]], THE_GUARD.fixed("tools", "id")],
      ["the version's key moved aside and a version 2 written under it", ["with moved as (update os.books set id = $2 where id = $1 returning job_type_id) insert into os.books (id, job_type_id, version, path, hash) select $1::pg_catalog.uuid, moved.job_type_id, 2, $3::pg_catalog.text, $4::pg_catalog.text from moved", [K(12), aside(12), "offices/t4-2/books/site/v2.md", HASH]], THE_GUARD.fixed("books", "id")],
      ["the needed tool's key moved aside and a tool written under it", [aToolsKeyMovedAside, [K(10), aside(10), toolSlug("site_check_again")]], THE_GUARD.fixed("tools", "id")],
      ["the maker's key moved aside and a maker written under it", ["with moved as (update os.model_makers set id = $2 where id = $1 returning id) insert into os.model_makers (id, slug) select $1::pg_catalog.uuid, $3::pg_catalog.text from moved", [K(13), aside(13), slug("openai")]], THE_GUARD.fixed("model_makers", "id")],
      ["the granted tool's key moved aside, the writing not reading the moving: the writing runs first", ["with moved as (update os.tools set id = $2 where id = $1 returning id) insert into os.tools (id, slug, reach) values ($1, $3, 'door')", [K(9), aside(9), toolSlug("desk_write")]], "23505 tools_pkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(4), K(5), aside(4), aside(5)])).toEqual([clientOf, partnership]);
      expect(await byKeys(owner, "os.tools", [K(9), K(10), aside(9), aside(10)])).toEqual([granted, needed]);
      expect(await byKeys(owner, "os.tools", [K(9), aside(9)]), "after the writing that does not read the moving: the granted tool as it was, none under the key aside").toEqual([granted]);
      expect(await byKeys(owner, "os.books", [K(12), aside(12)])).toEqual(await signedHere(owner, [version]));
      expect(await byKeys(owner, "os.model_makers", [K(13), aside(13)])).toEqual([itsMaker]);
    });
  });

  aCase("T1.4 the six keys read from the catalogue against a list spelled from 0014 and 0020, each whole — its table, its name, its delete action RESTRICT (r) and its definition ending ON DELETE RESTRICT; and decision 7's rule for every later piece, read over every foreign key of the database onto a table a trigger of os.fn_fixed() stands on, none named: each reads RESTRICT, the six among them. The instrument: in a transaction rolled back, models_maker_id_fkey said again with no delete action — both readings see it, NO ACTION (a), at that key alone", LOOK_MS, async () => {
    const read = await asTheOwner(theKeysRead);
    expect(read.six).toEqual(THE_SIX);
    expect(read.onto.filter((line) => !line.endsWith(" r")), read.onto.join("\n")).toEqual([]);
    expect(read.onto).toEqual(expect.arrayContaining(THE_SIX_ONTO));
    const weakened = await asTheOwner(async (owner) => {
      await owner.query("alter table os.models drop constraint models_maker_id_fkey, add constraint models_maker_id_fkey foreign key (maker_id) references os.model_makers (id)");
      return theKeysRead(owner);
    });
    expect(weakened.six).toEqual(THE_SIX.map((line) => (line.startsWith("os.models ") ? "os.models models_maker_id_fkey a FOREIGN KEY (maker_id) REFERENCES os.model_makers(id)" : line)));
    expect(weakened.onto.filter((line) => !line.endsWith(" r"))).toEqual(["os.models models_maker_id_fkey onto os.model_makers a"]);
  });
}
