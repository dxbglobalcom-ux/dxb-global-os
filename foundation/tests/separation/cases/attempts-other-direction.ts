import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { PASSWORD_REFUSED, howRefused } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { type Attempt, attempted, mismatches, named, predictedFor, said, sentAndUntried } from "../fixtures/attempts-catalogue.ts";
import { ROLES, SCHEMAS } from "../fixtures/attempts-classes.ts";
import { BOTH_ROWS, ON_THE_NEW_SIDE, READ_BOTH_ROWS, makeTheNewSidesFixture, removeTheNewSidesFixture } from "../fixtures/attempts-fixtures.ts";
import { ALLOWED, FORMS, answersTo, becoming, isRefusedAtTheObject, refusedAtTheSchema, refusedToBecome, rolledBack, whoIs } from "../fixtures/attempts-forms.ts";
import { type Outside, asOutside, nameOf, readsThroughTheSuperuser, roleOf, withTheLocalPassword } from "../fixtures/attempts-outside.ts";

// Piece 7's SPEC §6.C.7 and §6.C.8: the other direction. Every identity of the platform, its API roles among them,
// that comes in over TCP is refused everything on the new side — its fixture, the ledger, the broadcast's view and
// door (piece 9's SPEC §9), a table of its own there, and each of the five roles; the three that read it whole are
// each shown reading it, and what they still may not do. Since piece 16 one of them is refused otherwise: the role of a
// signed-in client may enter os to call os.fn_is_ceo(), os.memory_decide, os.ruling_write, os.screen_decide, os.choice_decide, os.action_decide and os.verdict_write.

/** §6.C.7: refused everything, at the schema. */
const REFUSED_EVERYTHING: readonly Outside[] = [
  { login: "authenticator" },
  { login: "authenticator", as: "anon" },
  { login: "authenticator", as: "service_role" },
  { login: "pgbouncer" },
  { login: "supabase_auth_admin" },
  { login: "supabase_replication_admin" },
  { login: "supabase_storage_admin" },
];
/** §6.C.8: they read the new side whole. */
const READ_IT_WHOLE = ["postgres", "supabase_etl_admin", "supabase_read_only_user"];
/** The one superuser: it does everything, and nothing is tried as it. */
const THE_SUPERUSER = "supabase_admin";
/** They may log in by their attribute, and the bench's password is not theirs (§3 fact 2): asked through the superuser. */
const NOT_OVER_TCP = ["supabase_etl_admin", "supabase_functions_admin"];

/** Piece 16: the role the data API's login takes for a signed-in client — USAGE on os, and what a door's file grants it. */
const THE_SIGNED_IN_ROLE: Outside = { login: "authenticator", as: "authenticated" };
/** The sweep leaves permitted functions uncalled. The case asks all seven with no claim. */
const PERMITTED_TO_THE_SIGNED_IN_ROLE = [
  "call os.action_decide(uuid, text, boolean, text)",
  "call os.choice_decide(uuid, integer, text)",
  "call os.fn_is_ceo()",
  "call os.memory_decide(uuid, boolean, text)",
  "call os.ruling_write(text, integer, text, text, boolean, boolean, text[], text[])",
  "call os.screen_decide(uuid, boolean, text)",
  "call os.verdict_write(uuid, uuid, integer, text, text)",
];

/** Where the signed-in role may enter — os — each refusal is the object's; where it may not, the schema's. */
const refusedAsTheSignedInRoleIs = (attempt: Attempt): boolean =>
  attempt.schema === "os" ? isRefusedAtTheObject(attempt) : attempt.answered === refusedAtTheSchema(attempt.schema);

/**
 * The one refusal of the read-only login that names another object than the attempt's (0005: the view the owner
 * writes through rests on the platform's table, of which the owner "reads nothing"): a SELECT on the view is checked
 * as the view's owner on what it rests on, and refused there — written here by hand, not taken from the catalogue.
 */
const THE_VIEWS_OWNER_READS_NOTHING = "select os.realtime_messages → 42501 permission denied for table messages";

const MAKING = ["create table os.sep_stray (n integer)", "create table os_chain.sep_stray (n integer)"];
const REFUSED_TO_MAKE = [refusedAtTheSchema("os"), refusedAtTheSchema("os_chain")];

const THE_TABLE = "os.sep_rows";
const WRITES = [FORMS.insert(THE_TABLE), FORMS.update(THE_TABLE, "note"), FORMS.delete(THE_TABLE), FORMS.truncate(THE_TABLE)];
const ledgerRows = (client: Client): Promise<unknown> => valueOf(client, "select count(*)::int from os_chain.ledger");

/**
 * Every operation on every relation, sequence and function of the new side, tried on `client` as the catalogue
 * predicts it for `role`, in one transaction rolled back. `untried` names what the catalogue permits and the sweep's
 * rule sends no statement for.
 */
async function triedOnTheNewSide(client: Client, role: string, opening?: string): Promise<{ attempts: Attempt[]; untried: string[] }> {
  const { sent, untried } = sentAndUntried(await predictedFor(role, SCHEMAS.new));
  return { attempts: await rolledBack(client, () => attempted(client, sent), opening), untried: untried.map(named) };
}

export function theOtherDirection(step: Step): void {
  step("the new side's fixture is made by the owner in os: a table with row security on, no policy and two rows, a sequence, a view, an invoker and a definer function", LOOK_MS, async () => {
    await makeTheNewSidesFixture();
    // Seen standing, by the installer who reads the new side whole: the steps after it try what is there.
    expect(await onTheInstance((installer) => valueOf(installer, READ_BOTH_ROWS))).toBe(BOTH_ROWS);
  });

  step("every role outside the new side that may log in is accounted for: eight identities — seven refused everything, and the signed-in role through authenticator refused all but its seven doors — three that read it whole, the superuser — and the two the bench's password does not let in (28P01)", LOOK_MS, async () => {
    const mayLogIn = await onTheInstance((installer) =>
      columnOf(installer, "select rolname::text from pg_catalog.pg_authid where rolcanlogin and rolname <> all($1::text[])", [[...ROLES.new]]),
    );
    const accounted = new Set([...REFUSED_EVERYTHING.map((who) => who.login), THE_SIGNED_IN_ROLE.login, ...READ_IT_WHOLE, THE_SUPERUSER, ...NOT_OVER_TCP]);
    expect(mayLogIn.sort()).toEqual([...accounted].sort());
    for (const role of NOT_OVER_TCP) expect(`${role} ${await howRefused(withTheLocalPassword(role))}`).toBe(`${role} ${PASSWORD_REFUSED}`);
  });

  step("C.7 the other direction: authenticator — as itself and as anon and service_role — pgbouncer and the platform's three admins are each refused at the schema (42501) every operation on the fixture, the ledger and the view os.realtime_messages and calls of os.broadcast, os.fn_is_ceo, os.memory_decide, os.ruling_write, os.screen_decide, os.choice_decide, os.action_decide and os.verdict_write, a table in os and in os_chain, and each of the five roles", 2 * LOOK_MS, async () => {
    for (const who of REFUSED_EVERYTHING) {
      const name = nameOf(who);
      await asOutside(who, async (client) => {
        const { attempts, untried } = await triedOnTheNewSide(client, roleOf(who));
        // Nothing of the new side is permitted to it: so nothing is left untried.
        expect(untried, name).toEqual([]);
        expect(mismatches(attempts), name).toEqual([]);
        expect(attempts.filter((attempt) => attempt.answered !== refusedAtTheSchema(attempt.schema)).map(said), name).toEqual([]);
        expect(attempts.map(named), name).toEqual(expect.arrayContaining([...ON_THE_NEW_SIDE, ...PERMITTED_TO_THE_SIGNED_IN_ROLE]));
        expect(await answersTo(client, [...MAKING, ...ROLES.new.flatMap(becoming)]), name).toEqual([...REFUSED_TO_MAKE, ...ROLES.new.flatMap(refusedToBecome)]);
        expect(await whoIs(client), name).toBe(`${roleOf(who)} ${who.login}`);
      });
    }
  });

  step("C.7 (piece 16) authenticated, through authenticator, may enter os and holds there only what a door's file grants it: every operation on the fixture and the view os.realtime_messages, and a call of os.broadcast, os.fn_actor and os.liveness_beat, refused at the object (42501); the ledger and all of os_clock refused at the schema; the catalogue permits exactly os.fn_is_ceo(), os.memory_decide, os.ruling_write, os.screen_decide, os.choice_decide, os.action_decide and os.verdict_write — called here without claims, the first answers false and the other six refuse with 42501; a table in os and in os_chain refused, and each of the five roles", 2 * LOOK_MS, async () => {
    const name = nameOf(THE_SIGNED_IN_ROLE);
    await asOutside(THE_SIGNED_IN_ROLE, async (client) => {
      const { attempts, untried } = await triedOnTheNewSide(client, roleOf(THE_SIGNED_IN_ROLE));
      expect(untried, name).toEqual(PERMITTED_TO_THE_SIGNED_IN_ROLE);
      expect(mismatches(attempts), name).toEqual([]);
      expect(attempts.filter((attempt) => !refusedAsTheSignedInRoleIs(attempt)).map(said), name).toEqual([]);
      // The instrument meets both sides of its rule: refusals at the object in os, at the schema beside it.
      expect(attempts.some((attempt) => attempt.schema === "os") && attempts.some((attempt) => attempt.schema !== "os"), name).toBe(true);
      expect(attempts.map(named), name).toEqual(expect.arrayContaining(ON_THE_NEW_SIDE));
      expect(attempts.map(named), name).toEqual(expect.arrayContaining(["call os.fn_actor()", "call os.liveness_beat()", "select os.principals", "select os.liveness"]));
      expect(await answersTo(client, [...MAKING, ...ROLES.new.flatMap(becoming)]), name).toEqual([...REFUSED_TO_MAKE, ...ROLES.new.flatMap(refusedToBecome)]);
      expect(await valueOf(client, "select os.fn_is_ceo()::pg_catalog.text"), name).toBe("false");
      expect(await answersTo(client, [
        FORMS.call("os.action_decide", ["uuid", "text", "boolean", "text"]),
        FORMS.call("os.memory_decide", ["uuid", "boolean", "text"]),
        FORMS.call("os.ruling_write", ["text", "integer", "text", "text", "boolean", "boolean", "text[]", "text[]"]),
        FORMS.call("os.screen_decide", ["uuid", "boolean", "text"]),
        FORMS.call("os.choice_decide", ["uuid", "integer", "text"]),
        FORMS.call("os.verdict_write", ["uuid", "uuid", "integer", "text", "text"]),
      ]), name).toEqual([
        "42501 os.action_decide: only the CEO may answer",
        "42501 os.memory_decide: only the CEO may decide",
        "42501 os.ruling_write: only the CEO may write a ruling",
        "42501 os.screen_decide: only the CEO may answer",
        "42501 os.choice_decide: only the CEO may answer",
        "42501 os.verdict_write: only the CEO may give a verdict",
      ]);
      expect(await whoIs(client), name).toBe("authenticated authenticator");
    });
  });
}

export function theNamedExceptions(step: Step): void {
  step("C.8 supabase_read_only_user reads both rows and the ledger; its writes are refused with 25006, and with 42501 after begin read write — and C.7's own attempts, made as it, name its reads: the instrument sees what is not refused", LOOK_MS, async () => {
    const inTheLedger = await onTheInstance(ledgerRows);
    expect(inTheLedger).toBeGreaterThan(0);
    await asOutside({ login: "supabase_read_only_user" }, async (reader) => {
      expect(await valueOf(reader, READ_BOTH_ROWS)).toBe(BOTH_ROWS);
      expect(await ledgerRows(reader)).toBe(inTheLedger);
      expect(await answersTo(reader, WRITES)).toEqual([
        "25006 cannot execute INSERT in a read-only transaction",
        "25006 cannot execute UPDATE in a read-only transaction",
        "25006 cannot execute DELETE in a read-only transaction",
        "25006 cannot execute TRUNCATE TABLE in a read-only transaction",
      ]);
      expect(await answersTo(reader, WRITES, "begin read write")).toEqual(WRITES.map(() => "42501 permission denied for table sep_rows"));
      const { attempts, untried } = await triedOnTheNewSide(reader, "supabase_read_only_user", "begin read write");
      expect([untried, mismatches(attempts)]).toEqual([[], []]);
      const allowed = attempts.filter((attempt) => attempt.answered === ALLOWED);
      expect(allowed.map(named)).toEqual(expect.arrayContaining(["select os.sep_notes", "select os.sep_rows", "select os_chain.ledger", "read os.sep_numbers"]));
      expect(allowed.filter((attempt) => attempt.operation !== "select" && attempt.operation !== "read").map(said)).toEqual([]);
      // What it is refused, it is refused at the object the attempt names — the schema stands open to it — but for the
      // view whose owner reads nothing of the table it rests on: refused at that table.
      expect(attempts.filter((attempt) => attempt.answered !== ALLOWED && !isRefusedAtTheObject(attempt)).map(said)).toEqual([THE_VIEWS_OWNER_READS_NOTHING]);
    });
  });

  step("C.8 supabase_etl_admin, through the superuser, reads both rows and the ledger — and the same question as supabase_functions_admin is refused (42501): the instrument tells the two apart", LOOK_MS, async () => {
    expect(await readsThroughTheSuperuser("supabase_etl_admin")).toBe(`supabase_etl_admin: rows=${BOTH_ROWS} ledger=true`);
    expect(await readsThroughTheSuperuser("supabase_functions_admin")).toBe("supabase_functions_admin: refused 42501");
  });

  step("C.8 postgres reads both rows and the ledger without set role, may set role os_owner, and is refused set role os_engine (42501)", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await whoIs(installer)).toBe("postgres postgres");
      expect(await valueOf(installer, READ_BOTH_ROWS)).toBe(BOTH_ROWS);
      expect(await ledgerRows(installer)).toBeGreaterThan(0);
      expect(await answersTo(installer, ['set role "os_owner"', 'set role "os_engine"'])).toEqual([ALLOWED, '42501 permission denied to set role "os_engine"']);
    });
  });
}

export function theNewSidesFixtureRemoved(step: Step): void {
  step("the new side's fixture is removed: os holds no relation and no function of the test's", LOOK_MS, async () => {
    await removeTheNewSidesFixture();
    const left = await onTheInstance((installer) =>
      columnOf(
        installer,
        `select c.relname::text from pg_catalog.pg_class c where c.relnamespace = 'os'::regnamespace and c.relname like 'sep\\_%'
         union all select p.proname::text from pg_catalog.pg_proc p where p.pronamespace = 'os'::regnamespace and p.proname like 'sep\\_%'`,
      ),
    );
    expect(left).toEqual([]);
  });
}
