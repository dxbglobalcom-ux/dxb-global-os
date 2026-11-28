import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { expectComesInAs } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { CALLERS, ROW_OF } from "../fixtures/the-callers.ts";
import { inTheOwnersSession, theRows } from "../fixtures/the-table.ts";

// Piece 8's SPEC §5 T1.1: the table as the chain's fourth file leaves it, before any login has called the door — the
// module's first case, so nothing has been observed yet. The three rows are the ones fixtures/the-callers.ts writes
// down by hand from SPEC §1.

/** Each login a row names, with what the catalogue says of it: whether it is a role, and whether that role may log in. */
const THE_LOGINS_NAMED = `
select l.login || ' ' || coalesce((select r.rolcanlogin::text from pg_catalog.pg_roles r where r.rolname = l.login), 'is no role')
  from os.liveness l where l.login is not null order by 1`;

export function atFirst(aCase: Step): void {
  aCase("T1.1 at first: exactly the rows engine, executor, intake — each a process, with the logins os_engine, os_executor, os_intake, and every observation column empty; each login a row names is a role that can log in, and comes in as itself", LOOK_MS, async () => {
    const rows = await theRows();
    const neverObserved = { observed_at: null, observed: null, failure: null, readiness: null };
    expect(rows).toEqual(CALLERS.map((login) => ({ id: ROW_OF[login], kind: "process", login, ...neverObserved, written_by: expect.any(String) })));
    expect(rows).toHaveLength(3);
    expect(await inTheOwnersSession((owner) => columnOf(owner, THE_LOGINS_NAMED))).toEqual(CALLERS.map((login) => `${login} true`));
    for (const login of CALLERS) await expectComesInAs(loginConnectionString(login), login);
  });
}
