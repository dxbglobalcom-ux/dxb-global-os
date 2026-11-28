import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answersTo, refusedAtTheSchema } from "../../separation/fixtures/attempts-forms.ts";
import { ROW_OF, asItself } from "../fixtures/the-callers.ts";
import { theRows } from "../fixtures/the-table.ts";

// Piece 8's SPEC §5 T1.5: a service login reaches os by name, to call its door, and no further. Each statement is
// the login's own over TCP, in a savepoint of one transaction that is rolled back (§10.2.2): one that was not
// refused says "allowed" and leaves the rows to the cases after. What an attempt cannot show — a privilege on one
// column, or one no statement here asks for — is read from the catalogue.

const EVERY_STATEMENT_ON_THE_TABLE = [
  "select * from os.liveness",
  "insert into os.liveness (id, kind) values ('liv_planted', 'lane')",
  "update os.liveness set observed_at = now(), observed = 'answers'",
  "delete from os.liveness",
  "truncate os.liveness",
];

/** The server's refusal at the table itself, word for word: what a login that holds USAGE on os meets. */
const REFUSED_AT_THE_TABLE = "42501 permission denied for table liveness";

const MAKING_IN_OS = ["create table os.liv_made (n integer)", "create function os.liv_made() returns integer language sql as $f$ select 1 $f$"];

/** What the catalogue says each of these roles holds on the schema os, as `<role> usage=<t|f> create=<t|f>`. */
const HELD_ON_OS = `
select r || ' usage=' || pg_catalog.has_schema_privilege(r, 'os', 'usage')::text || ' create=' || pg_catalog.has_schema_privilege(r, 'os', 'create')::text
  from unnest($1::text[]) with ordinality as asked(r, at) order by at`;

/** Every privilege a table knows (PostgreSQL 17), and those a column knows. */
const ON_THE_TABLE = ["select", "insert", "update", "delete", "truncate", "references", "trigger", "maintain"];
const ON_A_COLUMN = ["select", "insert", "update", "references"];

/** What the catalogue says each of these roles holds on os.liveness, and on any column of it, each as the privileges' words or `nothing`. */
const HELD_ON_THE_TABLE = `
select r || ' on the table: ' || coalesce((select pg_catalog.string_agg(p, ' ' order by nth)
              from unnest($2::text[]) with ordinality as known(p, nth) where pg_catalog.has_table_privilege(r, 'os.liveness', p)), 'nothing')
         || ' · on a column: ' || coalesce((select pg_catalog.string_agg(p, ' ' order by nth)
              from unnest($3::text[]) with ordinality as known(p, nth) where pg_catalog.has_any_column_privilege(r, 'os.liveness', p)), 'nothing')
  from unnest($1::text[]) with ordinality as asked(r, at) order by at`;

export function noLoginReachesTheTable(aCase: Step): void {
  aCase("T1.5 no login reads or writes the table: SELECT, INSERT, UPDATE, DELETE and TRUNCATE on os.liveness are each 42501 for each of the four logins — at the table for the three that may use os, at the schema for os_reader — and the rows are as they stood", LOOK_MS, async () => {
    const before = await theRows();
    // "As they stood" of no rows would say nothing.
    expect(before.map((row) => row.id)).toEqual(Object.values(ROW_OF));
    for (const login of THE_FOUR) {
      const answers = await asItself(login, (client) => answersTo(client, EVERY_STATEMENT_ON_THE_TABLE));
      const refusal = login === "os_reader" ? refusedAtTheSchema("os") : REFUSED_AT_THE_TABLE;
      expect(answers, login).toEqual(EVERY_STATEMENT_ON_THE_TABLE.map(() => refusal));
    }
    expect(await theRows()).toEqual(before);
  });

  aCase("T1.5 a login makes nothing in os: create table and create function are each 42501 for each of the four logins — the three hold USAGE on os and no CREATE, os_reader neither", LOOK_MS, async () => {
    for (const login of THE_FOUR) {
      // In a transaction rolled back: a statement that was not refused leaves nothing in os.
      const answers = await asItself(login, (client) => answersTo(client, MAKING_IN_OS));
      expect(answers, login).toEqual(MAKING_IN_OS.map(() => refusedAtTheSchema("os")));
    }
    // The refusal is the same with and without USAGE: that the three do hold it is read from the catalogue.
    expect(await onTheInstance((installer) => columnOf(installer, HELD_ON_OS, [[...THE_FOUR]]))).toEqual([
      "os_engine usage=true create=false",
      "os_executor usage=true create=false",
      "os_intake usage=true create=false",
      "os_reader usage=false create=false",
    ]);
  });

  aCase("§10.2.2 by the catalogue, no login holds a privilege on the table or on a column of it: for each of the four logins has_table_privilege is false for SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER and MAINTAIN, and has_any_column_privilege for SELECT, INSERT, UPDATE and REFERENCES — the same questions answer true, each one, for os_owner", LOOK_MS, async () => {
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
