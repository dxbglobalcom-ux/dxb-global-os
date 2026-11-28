import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { sqlstateOf } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerOnItsOwn, answersTo, becoming, refusedToBecome, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { BEAT, CALLERS, asItself, expectOwnRowAlone } from "../fixtures/the-callers.ts";
import { theRows } from "../fixtures/the-table.ts";

// Piece 8's SPEC §5 T1.4: the door takes no name from its caller, and its caller can be no one else. Each attempt
// is a login's own session over TCP; after each one that is refused, the same session beats, and the owner sees the
// caller's own row move and no other. §10.2.2 adds the two borrowings said as a function call, and an operator of
// the caller's own where the door compares a login with the session's.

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

/** The two ways of `becoming`, each said as a call of set_config for the whole session — which no `set` statement is. */
const becomingBySetConfig = (role: string): string[] => [`select set_config('role', '${role}', false)`, `select set_config('session_authorization', '${role}', false)`];

// The door finds its row by `login = session_user`: a text and a name. An `=` of those two types that says yes to
// everything, in the caller's temporary schema and with that schema alone on the path: a door that compared by it
// would write every process's row.
const THE_OPERATOR_TRAP = [
  "create function pg_temp.liv_always(text, name) returns boolean language sql as $f$ select true $f$",
  "create operator pg_temp.= (leftarg = text, rightarg = name, function = pg_temp.liv_always)",
  "set search_path = pg_temp",
];
/** A login and a name that are not equal, compared by the trap named whole and then by the bare `=`: `<trap> <bare>`. */
const THE_TRAP_AND_THE_BARE_EQUALS = "select ('os_engine'::text operator(pg_temp.=) 'no one'::name)::text || ' ' || ('os_engine'::text = 'no one'::name)::text";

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

  aCase("§10.2.2 the caller borrows no one by set_config either: as each of the three, set_config('role', …, false) and set_config('session_authorization', …, false) — to each other login that has a row, and to os_owner — are each refused with 42501, and a beat after them writes the caller's own row alone", 2 * LOOK_MS, async () => {
    for (const login of CALLERS) {
      const borrowed = [...CALLERS.filter((other) => other !== login), "os_owner"];
      await asItself(login, async (client) => {
        for (const role of borrowed) {
          // In a transaction rolled back: a setting that was not refused does not stay on the session.
          expect(await answersTo(client, becomingBySetConfig(role)), `${login} as ${role}`).toEqual(refusedToBecome(role));
          await expectOwnRowAlone(login, () => client.query(BEAT));
        }
        expect(await whoIs(client)).toBe(`${login} ${login}`);
      });
    }
  });

  aCase("§10.2.2 an operator = (text, name) of the caller's own in pg_temp that always answers true, with search_path = pg_temp, is not what the door compares by: each of the three may make it, named whole it answers true where the bare = answers false, and a beat after it writes the caller's own row alone", LOOK_MS, async () => {
    for (const login of CALLERS) {
      await asItself(login, async (client) => {
        for (const statement of THE_OPERATOR_TRAP) await client.query(statement);
        // The instrument is seen to stand, and where it is not looked for: a bare `=` is never the caller's own.
        expect(await columnOf(client, THE_TRAP_AND_THE_BARE_EQUALS), login).toEqual(["true false"]);
        await expectOwnRowAlone(login, () => client.query(BEAT));
      });
    }
  });
}
