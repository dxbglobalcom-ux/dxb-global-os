import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { theOwnerSays } from "../fixtures/the-principals.ts";

// Piece 15's SPEC §5 T1.6 and §2 item 8: the service-writes-no-table case, general. Every ordinary table of os is read
// from the catalogue — none by name, so a table a later piece adds is held as today's are — and no login holds a
// privilege on it or on a column of it. The instrument is seen to go red: the owner plants a grant of SELECT on one
// column of the new table to one login, the case names exactly it, and the owner takes it back inside the case.

// Every ordinary table of os, partitioned ones among them, as `<schema>.<table>`.
const THE_TABLES = `
select t.name from (
  select pg_catalog.format('%I.%I', n.nspname, c.relname) as name
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'os' and c.relkind in ('r', 'p')
) t order by t.name collate "C"`;

/** Each privilege a login holds on one of those tables, or on a column of one: `<table> <login> <privilege> on the table|on a column`. */
const WHAT_THE_LOGINS_HOLD = `
with tables as (
  select c.oid, pg_catalog.format('%I.%I', n.nspname, c.relname) as name
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'os' and c.relkind in ('r', 'p')
)
select held.line from (
  select t.name || ' ' || l.login || ' ' || p.privilege || ' on the table' as line
    from tables t cross join unnest($1::text[]) l(login) cross join unnest($2::text[]) p(privilege)
   where pg_catalog.has_table_privilege(l.login, t.oid, p.privilege)
  union all
  select t.name || ' ' || l.login || ' ' || p.privilege || ' on a column'
    from tables t cross join unnest($1::text[]) l(login) cross join unnest($3::text[]) p(privilege)
   where pg_catalog.has_any_column_privilege(l.login, t.oid, p.privilege)
) held order by held.line collate "C"`;

/** Every privilege a table knows (PostgreSQL 17), and those a column knows. */
const ON_THE_TABLE = ["select", "insert", "update", "delete", "truncate", "references", "trigger", "maintain"];
const ON_A_COLUMN = ["select", "insert", "update", "references"];

/** The planted grant, and what takes it back. */
const PLANTED = "grant select (login) on os.principals to os_engine";
const TAKEN_BACK = "revoke select (login) on os.principals from os_engine";

/** Every ordinary table of os, and what the four logins hold on any of them, read in one session of the installer's. */
const theSweep = (): Promise<{ tables: string[]; held: string[] }> =>
  onTheInstance(async (installer) => ({
    tables: await columnOf(installer, THE_TABLES),
    held: await columnOf(installer, WHAT_THE_LOGINS_HOLD, [[...THE_FOUR], ON_THE_TABLE, ON_A_COLUMN]),
  }));

export function noLoginHoldsATableOfOs(aCase: Step): void {
  aCase("T1.6 no login holds anything on any table of os: every ordinary table of os, read from the catalogue and none by name — the count said in the message — and for each of the four logins has_table_privilege of every privilege and has_any_column_privilege of every column privilege is false; red when the owner plants a grant of SELECT on one column of os.principals to os_engine — exactly that one — and equal again once the owner takes it back", LOOK_MS, async () => {
    const swept = await theSweep();
    expect(swept.held, `no login holds anything on the ${swept.tables.length} ordinary tables of os: ${swept.tables.join(" ")}`).toEqual([]);
    let planted = false;
    try {
      await theOwnerSays(PLANTED);
      planted = true;
      const withTheGrant = await theSweep();
      expect(withTheGrant.held, `with the planted grant, on the ${withTheGrant.tables.length} ordinary tables of os: ${withTheGrant.tables.join(" ")}`).toEqual([
        "os.principals os_engine select on a column",
      ]);
    } finally {
      // Taken back only where it was planted: a refused plant leaves nothing, and its refusal is the case's answer.
      if (planted) await theOwnerSays(TAKEN_BACK);
    }
    const again = await theSweep();
    expect(again.held, `taken back, on the ${again.tables.length} ordinary tables of os: ${again.tables.join(" ")}`).toEqual([]);
    expect(again.tables).toEqual(swept.tables);
  });
}
