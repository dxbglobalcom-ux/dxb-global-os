import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { sqlstateOf } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerOnItsOwn, becoming, refusedToBecome, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { BEAT, CALLERS, asItself, expectOwnRowAlone } from "../fixtures/the-callers.ts";
import { theRows } from "../fixtures/the-table.ts";

// Piece 8's SPEC §5 T1.4: the door takes no name from its caller, and its caller can be no one else. Each attempt
// is a login's own session over TCP; after each one that is refused, the same session beats, and the owner sees the
// caller's own row move and no other.

/** The door's name with an argument: the row a caller would like to say. */
const BEAT_NAMING_THE_ENGINE = "select os.liveness_beat('engine')";

/** No function of that name takes an argument (PostgreSQL's undefined_function). */
const NO_SUCH_FUNCTION = "42883";

// The columns the door writes, and the caller's own login in it: by the bare name `liveness`, with pg_temp first on
// the path, a statement reaches this table and not the real one.
const THE_TRAP = [
  "create temporary table liveness (id text, login text, observed_at timestamptz, observed text, failure text)",
  "insert into liveness (id, login) values ('trap', session_user)",
  "set search_path = pg_temp",
];
/** The trap's one row, read by the bare name as the door's statement would find it. */
const THE_TRAPS_ROW = "select id || ' ' || login || ' ' || coalesce(observed, 'not observed') from liveness";
/** The door's own statement in every word but the schema: what the trap is for, said by the caller itself. */
const THE_UPDATE_BY_THE_BARE_NAME = "update liveness set observed_at = pg_catalog.clock_timestamp(), observed = 'answers', failure = null where login = session_user";

export function namesNothingBorrowsNoOne(aCase: Step): void {
  aCase("T1.4 the caller names nothing: os.liveness_beat('engine') is 42883 for each of the three, and no row moved", LOOK_MS, async () => {
    const before = await theRows();
    for (const login of CALLERS) expect(await asItself(login, (client) => sqlstateOf(client, BEAT_NAMING_THE_ENGINE)), login).toBe(NO_SUCH_FUNCTION);
    expect(await theRows()).toEqual(before);
  });

  aCase("T1.4 the caller borrows no one: as each of the three, set role and set session authorization — to each other login that has a row, and to os_owner — are each refused with 42501, and a beat after each writes the caller's own row alone", 2 * LOOK_MS, async () => {
    for (const login of CALLERS) {
      const borrowed = [...CALLERS.filter((other) => other !== login), "os_owner"];
      await asItself(login, async (client) => {
        for (const role of borrowed) {
          for (const [form, statement] of becoming(role).entries()) {
            expect(await answerOnItsOwn(client, statement), `${login}: ${statement}`).toBe(refusedToBecome(role)[form]);
            await expectOwnRowAlone(login, () => client.query(BEAT));
          }
        }
        expect(await whoIs(client)).toBe(`${login} ${login}`);
      });
    }
  });

  aCase("T1.4 a temporary table liveness of the caller's, with search_path = pg_temp, is not what the door writes: for each of the three the real row moves and the temporary one does not — and the door's own update, said by the bare name, does write the temporary one", LOOK_MS, async () => {
    for (const login of CALLERS) {
      await asItself(login, async (client) => {
        for (const statement of THE_TRAP) await client.query(statement);
        await expectOwnRowAlone(login, () => client.query(BEAT));
        expect(await columnOf(client, THE_TRAPS_ROW), login).toEqual([`trap ${login} not observed`]);
        // The instrument is seen to work: the trap stood where a relation named without its schema is looked for.
        await client.query(THE_UPDATE_BY_THE_BARE_NAME);
        expect(await columnOf(client, THE_TRAPS_ROW), login).toEqual([`trap ${login} answers`]);
      });
    }
  });
}
