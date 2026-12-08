import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { THE_CEOS, THE_FIVE, inTheOwnersSession, rowsAlone, thePrincipals } from "../fixtures/the-principals.ts";

// Piece 15's SPEC §5 T1.1: the table as the chain's eighth file leaves it, before any case has touched it. The five
// rows are the ones fixtures/the-principals.ts writes down by hand from SPEC §4; each is read whole, every column.

/** The keys of the rows the server finds flagged the CEO's. */
const THE_CEOS_ROWS = "select p.id::pg_catalog.text from os.principals p where p.is_ceo";

/** Each login a row names, with what the catalogue says of it: whether it is a role, and whether that role may log in. */
const THE_LOGINS_NAMED = `
select p.login || ' ' || coalesce((select r.rolcanlogin::pg_catalog.text from pg_catalog.pg_roles r where r.rolname = p.login), 'is no role')
  from os.principals p where p.login is not null order by p.login collate "C"`;

export function atFirst(aCase: Step): void {
  aCase("T1.1 at first: exactly the five rows of SPEC §4, value for value — the CEO's, a human with no login and no sign-in, and the services os_engine, os_executor, os_intake and os_reader, none with a sign-in and none the CEO — and exactly one row is the CEO's: his; each login a row names is a role that can log in", LOOK_MS, async () => {
    const read = await thePrincipals();
    expect(rowsAlone(read)).toEqual(THE_FIVE);
    expect(read).toHaveLength(5);
    expect(rowsAlone(read).filter((row) => row.is_ceo).map((row) => row.id)).toEqual([THE_CEOS]);
    await inTheOwnersSession(async (owner) => {
      // Asked of the server too, not only of the reading.
      expect(await columnOf(owner, THE_CEOS_ROWS)).toEqual([THE_CEOS]);
      expect(await columnOf(owner, THE_LOGINS_NAMED)).toEqual(["os_engine true", "os_executor true", "os_intake true", "os_reader true"]);
    });
  });
}
