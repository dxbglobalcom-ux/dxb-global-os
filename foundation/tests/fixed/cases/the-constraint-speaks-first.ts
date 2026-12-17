import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { byKeys, signedHere, rowsOf, stands } from "../../shape/fixtures/the-owners-acts.ts";
import { JAN, MAR, authority, channel, clientsRow, company, contact, inserted as aRowOfTheShape, party, relationship, use } from "../../shape/fixtures/the-shape.ts";
import { aJob, aJobsTable } from "../../workers/cases/what-a-job-will-point-at.ts";
import { agent, book, department, inserted as aRowOfWhoWorks, jobType, maker, model, principal, seatRole, slugsOf, tool } from "../../workers/fixtures/the-workers.ts";
import { ACCEPTED, actedOut, keysOf, type Act } from "../fixtures/the-guards-road.ts";

// Piece 19's SPEC §5 T1.5 — the constraint speaks first (§2 decision 5): os.fn_fixed() is an AFTER trigger of each row,
// so a check and a unique key, which judge the row as it is written, and a foreign key, whose own triggers are named
// RI_… and sort before a name in small letters, each answer before it, under their own names. A fixed column changed to
// a value one of them refuses is refused at that constraint — never at the guard. That is why the four standing cases
// of pieces 17 and 18 still name their constraint: a client relationship turned partner (23514
// relationships_client_id_check) and, its client emptied too, refused at its clients row's key (23503
// clients_relationship_fkey) — shape/cases/neither-without-the-other.ts; a pinned version moved to another type (23503,
// the job table's key) — workers/cases/what-a-job-will-point-at.ts; a human or a service given an agent (23514
// principals_stands_for_check) — workers/cases/the-agents-principal.ts and the change over the rows that stand. Here the
// same answers, and one of each kind more, on each of the eight tables; the owner's acts in a transaction rolled back.

const JOBS = "os.t1_5_jobs";

export function theConstraintSpeaksFirst(aCase: Step): void {
  aCase(`T1.5 the constraint speaks first — a fixed column changed to a value a check, a unique key or a foreign key refuses is refused at that constraint, by its name, never at the guard, on each of the eight tables: relationships (its kind no word of the vocabulary, 23503 relationships_kind_fkey; a client relationship turned partner, 23514 relationships_client_id_check, and its client emptied too, 23503 clients_relationship_fkey; its start after its end, 23514 relationships_ends_check), contact_authorities (its party alone, 23503 contact_authorities_relationship_fkey, and its contact alone, 23503 contact_authorities_contact_fkey), channel_uses (its serves alone, 23514 channel_uses_client_check; its role none of the four, 23514 channel_uses_role_check; its company none, 23503 channel_uses_company_id_fkey), principals (an agent's row turned human alone, and a human given an agent, 23514 principals_stands_for_check; a login another service holds, 23505 principals_login_key; an agent none, 23503 principals_agent_id_fkey), tools (a slug out of form, 23514 tools_slug_check; another tool's slug, 23505 tools_slug_key), books (a pinned version moved to another type, 23503 t1_5_jobs_fkey, the job table of the case's own as piece 20's will hold it; version 0, 23514 books_version_check; another version's number, 23505 books_job_type_version_key; a hash out of form, 23514 books_hash_check), model_makers (another maker's slug, 23505 model_makers_slug_key), models (a maker none, 23503 models_maker_id_fkey; an empty name, 23514 models_ref_check) — the four standing cases' answers among them, which is why those cases stand as they are; every row read back as written; the job table does not stand after`, LOOK_MS, async () => {
    const K = keysOf(5, 1);
    const { slug, toolSlug } = slugsOf(5, 1);
    const clientOf = relationship(K(5), K(1), K(3), "client", K(5));
    const closedPartnership = relationship(K(6), K(2), K(4), "partner", null, JAN, MAR);
    const theAuthority = authority(K(9), K(8), K(7), K(4));
    const theUse = use(K(11), K(10), K(1), "own", null, "manager");
    const agentsRow = principal(K(16), "agent", K(14));
    const human = principal(K(17), "human", null);
    const service = principal(K(18), "service", null, "t5_1_a");
    const deskRead = tool(K(20), toolSlug("desk_read"), "door");
    const pinned = book(K(23), K(22), 1, "offices/t5-1/books/site/v1.md");
    const theModel = model(K(27), K(25), "t5-1-model", "testing", null);
    const noRowHoldsIt = K(99);
    const acts: Act[] = [
      ["set-up: a legal company", aRowOfTheShape("companies", company(K(1), "legal", "EUR", "DE")), ACCEPTED],
      ["set-up: a brand", aRowOfTheShape("companies", company(K(2), "brand")), ACCEPTED],
      ["set-up: a client", aRowOfTheShape("parties", party(K(3), "person", "A client")), ACCEPTED],
      ["set-up: a store", aRowOfTheShape("parties", party(K(4), "organisation", "A store")), ACCEPTED],
      ["set-up: the client relationship", aRowOfTheShape("relationships", clientOf), ACCEPTED],
      ["set-up: its clients row", aRowOfTheShape("clients", clientsRow(K(5), K(1), K(3))), ACCEPTED],
      ["set-up: the store, the brand's partner from January to March", aRowOfTheShape("relationships", closedPartnership), ACCEPTED],
      ["set-up: the store, the brand's supplier", aRowOfTheShape("relationships", relationship(K(7), K(2), K(4), "supplier", null)), ACCEPTED],
      ["set-up: the store's contact", aRowOfTheShape("contacts", contact(K(8), K(4), "Ali", null)), ACCEPTED],
      ["set-up: the contact's authority for the supplier", aRowOfTheShape("contact_authorities", theAuthority), ACCEPTED],
      ["set-up: the legal company's site", aRowOfTheShape("channels", channel(K(10), "web", "site.t5-1.example", "site", { company: K(1) })), ACCEPTED],
      ["set-up: its own use of it", aRowOfTheShape("channel_uses", theUse), ACCEPTED],
      ["set-up: a department", aRowOfWhoWorks("departments", department(K(12), slug("studio"))), ACCEPTED],
      ["set-up: a walled seat role", aRowOfWhoWorks("seat_roles", seatRole(K(13), slug("walled"), "walled")), ACCEPTED],
      ["set-up: an agent", aRowOfWhoWorks("agents", agent(K(14), slug("a14"), K(13), K(12), "active")), ACCEPTED],
      ["set-up: another agent", aRowOfWhoWorks("agents", agent(K(15), slug("a15"), K(13), K(12), "active")), ACCEPTED],
      ["set-up: the first agent's principal", aRowOfWhoWorks("principals", agentsRow), ACCEPTED],
      ["set-up: a human's principal", aRowOfWhoWorks("principals", human), ACCEPTED],
      ["set-up: a service's principal", aRowOfWhoWorks("principals", service), ACCEPTED],
      ["set-up: another service's principal", aRowOfWhoWorks("principals", principal(K(19), "service", null, "t5_1_b")), ACCEPTED],
      ["set-up: a door's tool", aRowOfWhoWorks("tools", deskRead), ACCEPTED],
      ["set-up: another door's tool", aRowOfWhoWorks("tools", tool(K(21), toolSlug("site_check"), "door")), ACCEPTED],
      ["set-up: a job type the seat role owns", aRowOfWhoWorks("job_types", jobType(K(22), slug("one-page-site"), K(13))), ACCEPTED],
      ["set-up: another job type", aRowOfWhoWorks("job_types", jobType(K(28), slug("logo"), K(13))), ACCEPTED],
      ["set-up: the type's book, version 1", aRowOfWhoWorks("books", pinned), ACCEPTED],
      ["set-up: its version 2", aRowOfWhoWorks("books", book(K(24), K(22), 2, "offices/t5-1/books/site/v2.md")), ACCEPTED],
      ["set-up: a maker", aRowOfWhoWorks("model_makers", maker(K(25), slug("anthropic"))), ACCEPTED],
      ["set-up: another maker", aRowOfWhoWorks("model_makers", maker(K(26), slug("openai"))), ACCEPTED],
      ["set-up: a model of the first", aRowOfWhoWorks("models", theModel), ACCEPTED],
      [`set-up: the table ${JOBS}, whole, as piece 20's job table will hold it`, aJobsTable("t1_5_jobs"), ACCEPTED],
      ["set-up: a job of the type, pinning version 1", aJob(JOBS, K(22), K(23)), ACCEPTED, 1],
      // os.relationships
      ["the partnership's kind no word of the vocabulary", ["update os.relationships set kind = 't1-5-nothing' where id = $1", [K(6)]], "23503 relationships_kind_fkey"],
      ["the client relationship turned partner", ["update os.relationships set kind = 'partner' where id = $1", [K(5)]], "23514 relationships_client_id_check"],
      ["the client relationship turned partner, its client emptied", ["update os.relationships set kind = 'partner', client_id = null where id = $1", [K(5)]], "23503 clients_relationship_fkey"],
      ["the partnership's start moved after its end — April", ["update os.relationships set starts_at = '2026-04-01T00:00:00+00:00' where id = $1", [K(6)]], "23514 relationships_ends_check"],
      // os.contact_authorities
      // Both keys bind party_id. 0020 recreates the contact key after the relationship key.
      ["the authority's party changed alone, to the client", ["update os.contact_authorities set party_id = $2 where id = $1", [K(9), K(3)]], "23503 contact_authorities_relationship_fkey"],
      ["a contact no row holds", ["update os.contact_authorities set contact_id = $2 where id = $1", [K(9), noRowHoldsIt]], "23503 contact_authorities_contact_fkey"],
      // os.channel_uses
      ["the use's serves changed alone, to a client's", ["update os.channel_uses set serves = 'client' where id = $1", [K(11)]], "23514 channel_uses_client_check"],
      ["the use's role none of the four", ["update os.channel_uses set role = 'boss' where id = $1", [K(11)]], "23514 channel_uses_role_check"],
      ["the use's company one no row holds", ["update os.channel_uses set company_id = $2 where id = $1", [K(11), noRowHoldsIt]], "23503 channel_uses_company_id_fkey"],
      // os.principals
      ["the agent's principal turned a human's alone, its agent kept", ["update os.principals set kind = 'human' where id = $1", [K(16)]], "23514 principals_stands_for_check"],
      ["the human given the other agent", ["update os.principals set agent_id = $2 where id = $1", [K(17), K(15)]], "23514 principals_stands_for_check"],
      ["the service given the other service's login", ["update os.principals set login = 't5_1_b' where id = $1", [K(18)]], "23505 principals_login_key"],
      ["the agent's principal given an agent no row holds", ["update os.principals set agent_id = $2 where id = $1", [K(16), noRowHoldsIt]], "23503 principals_agent_id_fkey"],
      // os.tools
      ["the tool's slug out of form", ["update os.tools set slug = 'T1 5 desk' where id = $1", [K(20)]], "23514 tools_slug_check"],
      ["the tool given the other tool's slug", ["update os.tools set slug = $2 where id = $1", [K(20), toolSlug("site_check")]], "23505 tools_slug_key"],
      // os.books
      ["the pinned version moved to the other type", ["update os.books set job_type_id = $2 where id = $1", [K(23), K(28)]], "23503 t1_5_jobs_fkey"],
      ["the version numbered 0", ["update os.books set version = 0 where id = $1", [K(23)]], "23514 books_version_check"],
      ["the version given version 2's number", ["update os.books set version = 2 where id = $1", [K(23)]], "23505 books_job_type_version_key"],
      ["the version's hash out of form", ["update os.books set hash = 'not a hash' where id = $1", [K(23)]], "23514 books_hash_check"],
      // os.model_makers
      ["the maker given the other maker's slug", ["update os.model_makers set slug = $2 where id = $1", [K(25), slug("openai")]], "23505 model_makers_slug_key"],
      // os.models
      ["the model's maker one no row holds", ["update os.models set maker_id = $2 where id = $1", [K(27), noRowHoldsIt]], "23503 models_maker_id_fkey"],
      ["the model's name for it empty", ["update os.models set maker_ref = '' where id = $1", [K(27)]], "23514 models_ref_check"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.relationships", [K(5), K(6)])).toEqual([clientOf, closedPartnership]);
      expect(await byKeys(owner, "os.contact_authorities", [K(9)])).toEqual([theAuthority]);
      expect(await byKeys(owner, "os.channel_uses", [K(11)])).toEqual([theUse]);
      expect(await byKeys(owner, "os.principals", [K(16), K(17), K(18)])).toEqual([agentsRow, human, service]);
      expect(await byKeys(owner, "os.tools", [K(20)])).toEqual([deskRead]);
      expect(await byKeys(owner, "os.books", [K(23)])).toEqual(await signedHere(owner, [pinned]));
      expect(await byKeys(owner, "os.model_makers", [K(25)])).toEqual([maker(K(25), slug("anthropic"))]);
      expect(await byKeys(owner, "os.models", [K(27)])).toEqual([theModel]);
      expect(await rowsOf(owner, JOBS, "t.book_id = $1", [K(23)])).toEqual([{ job_type_id: K(22), book_id: K(23) }]);
    });
    expect(await stands(JOBS)).toBe(false);
  });
}
