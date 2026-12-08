import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answersTo, refusedAtTheSchema } from "../../separation/fixtures/attempts-forms.ts";
import { thePrincipals } from "../fixtures/the-principals.ts";

// Piece 15's SPEC §5 T1.5: no login reads or writes the table — it is reached through doors (SPEC §2 item 5). Each
// statement is the login's own over TCP, in a savepoint of one transaction that is rolled back: one that was not
// refused says "allowed" and leaves the rows to the cases after. What an attempt cannot show — a privilege on one
// column, or one no statement here asks for — is read from the catalogue.

const EVERY_STATEMENT_ON_THE_TABLE = [
  "select * from os.principals",
  "insert into os.principals (id, kind) values ('00000000-0000-4000-8000-0000000000f5', 'human')",
  "update os.principals set is_ceo = false",
  "delete from os.principals",
  "truncate os.principals",
];

/** The server's refusal at the table itself, word for word: what a login that holds USAGE on os meets. */
const REFUSED_AT_THE_TABLE = "42501 permission denied for table principals";

/** Every privilege a table knows (PostgreSQL 17), and those a column knows. */
const ON_THE_TABLE = ["select", "insert", "update", "delete", "truncate", "references", "trigger", "maintain"];
const ON_A_COLUMN = ["select", "insert", "update", "references"];

/** What the catalogue says each of these roles holds on os.principals, and on any column of it, each as the privileges' words or `nothing`. */
const HELD_ON_THE_TABLE = `
select r || ' on the table: ' || coalesce((select pg_catalog.string_agg(p, ' ' order by nth)
              from unnest($2::text[]) with ordinality as known(p, nth) where pg_catalog.has_table_privilege(r, 'os.principals', p)), 'nothing')
         || ' · on a column: ' || coalesce((select pg_catalog.string_agg(p, ' ' order by nth)
              from unnest($3::text[]) with ordinality as known(p, nth) where pg_catalog.has_any_column_privilege(r, 'os.principals', p)), 'nothing')
  from unnest($1::text[]) with ordinality as asked(r, at) order by at`;

export function noLoginReachesTheTable(aCase: Step): void {
  aCase("T1.5 no login reads or writes the table: SELECT, INSERT, UPDATE, DELETE and TRUNCATE on os.principals are each 42501 for each of the four logins — at the table for the three that may use os, at the schema for os_reader — and the rows are as they stood; by the catalogue no login holds a privilege on the table or on a column of it, where os_owner holds every one", LOOK_MS, async () => {
    const before = await thePrincipals();
    // "As they stood" of no rows would say nothing.
    expect(before).toHaveLength(5);
    for (const login of THE_FOUR) {
      const answers = await asItself(login, (client) => answersTo(client, EVERY_STATEMENT_ON_THE_TABLE));
      const refusal = login === "os_reader" ? refusedAtTheSchema("os") : REFUSED_AT_THE_TABLE;
      expect(answers, login).toEqual(EVERY_STATEMENT_ON_THE_TABLE.map(() => refusal));
    }
    expect(await thePrincipals()).toEqual(before);
    const asked = [...THE_FOUR, "os_owner"];
    expect(await onTheInstance((installer) => columnOf(installer, HELD_ON_THE_TABLE, [asked, ON_THE_TABLE, ON_A_COLUMN]))).toEqual([
      "os_engine on the table: nothing · on a column: nothing",
      "os_executor on the table: nothing · on a column: nothing",
      "os_intake on the table: nothing · on a column: nothing",
      "os_reader on the table: nothing · on a column: nothing",
      // The instrument is seen to say yes, for every word asked.
      "os_owner on the table: select insert update delete truncate references trigger maintain · on a column: select insert update references",
    ]);
  });
}
