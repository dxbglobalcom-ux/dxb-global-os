import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { PASSWORD_REFUSED, howRefused } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { type Attempt, attempted, mismatches, named, predictedFor, said, sentAndUntried } from "../fixtures/attempts-catalogue.ts";
import { ROLES, SCHEMAS } from "../fixtures/attempts-classes.ts";
import { BOTH_ROWS, ON_THE_NEW_SIDE, READ_BOTH_ROWS, makeTheNewSidesFixture, removeTheNewSidesFixture } from "../fixtures/attempts-fixtures.ts";
import { ALLOWED, FORMS, answerTo, answersTo, becoming, isRefusedAtTheObject, refusedAtTheSchema, refusedToBecome, rolledBack, whoIs } from "../fixtures/attempts-forms.ts";
import { type Outside, asOutside, nameOf, readsThroughTheSuperuser, roleOf, withTheLocalPassword } from "../fixtures/attempts-outside.ts";

// Piece 7's SPEC §6.C.7 and §6.C.8: the other direction. Every identity of the old runtime and of the platform that
// comes in over TCP is refused everything on the new side — its fixture, the ledger, the bridge of os_broadcast, a
// table of its own there, and each role of the chain: the five and the bridge's (piece 9's SPEC §4.1); the three that
// read it whole are each shown reading it, and what they still may not do.

/** §6.C.7: refused everything. */
const REFUSED_EVERYTHING: readonly Outside[] = [
  { login: "authenticator" },
  { login: "authenticator", as: "anon" },
  { login: "authenticator", as: "authenticated" },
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

const MAKING = ["create table os.sep_stray (n integer)", "create table os_chain.sep_stray (n integer)", "create table os_broadcast.sep_stray (n integer)"];
const REFUSED_TO_MAKE = [refusedAtTheSchema("os"), refusedAtTheSchema("os_chain"), refusedAtTheSchema("os_broadcast")];

/** The roles the chain makes, none of which an identity outside becomes: the five, and the one that owns the bridge. */
const OF_THE_CHAIN: readonly string[] = [...ROLES.new, ...ROLES.bridge];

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

  step("every role outside the new side that may log in is accounted for: eight identities refused everything, three that read it whole, the superuser — and the two the bench's password does not let in (28P01)", LOOK_MS, async () => {
    const mayLogIn = await onTheInstance((installer) =>
      columnOf(installer, "select rolname::text from pg_catalog.pg_authid where rolcanlogin and rolname <> all($1::text[])", [[...ROLES.new]]),
    );
    const accounted = new Set([...REFUSED_EVERYTHING.map((who) => who.login), ...READ_IT_WHOLE, THE_SUPERUSER, ...NOT_OVER_TCP]);
    expect(mayLogIn.sort()).toEqual([...accounted].sort());
    for (const role of NOT_OVER_TCP) expect(`${role} ${await howRefused(withTheLocalPassword(role))}`).toBe(`${role} ${PASSWORD_REFUSED}`);
  });

  step("C.7 the other direction: authenticator — as itself and as anon, authenticated, service_role — pgbouncer and the platform's three admins are each refused at the schema (42501) every operation on the fixture and the ledger and a call of the bridge os_broadcast.send, a table in os, in os_chain and in os_broadcast, and each of the five roles and os_broadcaster", 2 * LOOK_MS, async () => {
    for (const who of REFUSED_EVERYTHING) {
      const name = nameOf(who);
      await asOutside(who, async (client) => {
        const { attempts, untried } = await triedOnTheNewSide(client, roleOf(who));
        // Nothing of the new side is permitted to it: so nothing is left untried.
        expect(untried, name).toEqual([]);
        expect(mismatches(attempts), name).toEqual([]);
        expect(attempts.filter((attempt) => attempt.answered !== refusedAtTheSchema(attempt.schema)).map(said), name).toEqual([]);
        expect(attempts.map(named), name).toEqual(expect.arrayContaining(ON_THE_NEW_SIDE));
        expect(await answersTo(client, [...MAKING, ...OF_THE_CHAIN.flatMap(becoming)]), name).toEqual([...REFUSED_TO_MAKE, ...OF_THE_CHAIN.flatMap(refusedToBecome)]);
        expect(await whoIs(client), name).toBe(`${roleOf(who)} ${who.login}`);
      });
    }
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
      // What it is refused, it is refused at the object: the schema stands open to it.
      expect(attempts.filter((attempt) => attempt.answered !== ALLOWED && !isRefusedAtTheObject(attempt.answered)).map(said)).toEqual([]);
    });
  });

  step("C.8 supabase_etl_admin, through the superuser, reads both rows and the ledger — and the same question as supabase_functions_admin is refused (42501): the instrument tells the two apart", LOOK_MS, async () => {
    expect(await readsThroughTheSuperuser("supabase_etl_admin")).toBe(`supabase_etl_admin: rows=${BOTH_ROWS} ledger=true`);
    expect(await readsThroughTheSuperuser("supabase_functions_admin")).toBe("supabase_functions_admin: refused 42501");
  });

  step("C.8 postgres reads both rows and the ledger without set role, may set role os_owner and os_broadcaster — and as os_broadcaster, which is not the owner, is refused at the schema os (42501) the read it was allowed as itself — and is refused set role os_engine (42501)", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await whoIs(installer)).toBe("postgres postgres");
      expect(await valueOf(installer, READ_BOTH_ROWS)).toBe(BOTH_ROWS);
      expect(await ledgerRows(installer)).toBeGreaterThan(0);
      expect(await answersTo(installer, ['set role "os_owner"', 'set role "os_broadcaster"', 'set role "os_engine"'])).toEqual([ALLOWED, ALLOWED, '42501 permission denied to set role "os_engine"']);
      // One form, one connection, one transaction: allowed while the session is the installer's, refused once it is the bridge's role.
      const theRead = FORMS.select(THE_TABLE);
      const asBoth = await rolledBack(installer, async () => {
        const asItself = await answerTo(installer, theRead);
        await installer.query('set local role "os_broadcaster"');
        return [asItself, await whoIs(installer), await answerTo(installer, theRead)];
      });
      expect(asBoth).toEqual([ALLOWED, "os_broadcaster postgres", refusedAtTheSchema("os")]);
      expect(await whoIs(installer)).toBe("postgres postgres");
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
