import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { sqlstateOf } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerOnItsOwn, refusedAtTheSchema, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { CALLERS, KEY_OF, THE_DOOR, inTheOwnersSession } from "../fixtures/the-principals.ts";

// Piece 15's SPEC §5 T1.3: the door answers the caller. Each of the three logins that hold USAGE on os calls it on its
// own session over TCP and is answered its own key of §4; the read login is refused at the schema; the owner, on the
// installer's session, is nobody. Who holds no EXECUTE is shown by an attempt where the bench lets a session become
// the role — the installer as itself, and anon, authenticated and service_role on the installer's session set to each
// (measured for piece 8, liveness/cases/who-may-call.ts) — and by has_function_privilege where no session can be it:
// PUBLIC. The installer and the three roles are asked so too. Since piece 16 authenticated may enter os and holds there
// only what a door's file grants it — this door's file grants it nothing — so it is refused at the door itself.

/** The door with an argument: a name the caller would like to say. */
const THE_DOOR_TOLD_A_NAME = "select os.fn_actor('x')";

/** No function of that name takes an argument (PostgreSQL's undefined_function). */
const NO_SUCH_FUNCTION = "42883";

/** The server's refusal at the door itself, word for word: what a role that may use os and holds no EXECUTE meets. */
const REFUSED_AT_THE_DOOR = "42501 permission denied for function fn_actor";

/** The platform's API roles a session of the installer's may become on the bench (`set role`). */
const BECOME_BY_THE_INSTALLER = ["anon", "authenticated", "service_role"];

/** Where each of them is refused the door: anon and service_role at the schema, authenticated at the door (piece 16). */
const REFUSED_AS_BECOME: Readonly<Record<string, string>> = {
  anon: refusedAtTheSchema("os"),
  authenticated: REFUSED_AT_THE_DOOR,
  service_role: refusedAtTheSchema("os"),
};

/** What the catalogue says of EXECUTE on the door for each of these, as `<role> <t|f>`; `public` is PUBLIC. */
const EXECUTE_ON_THE_DOOR = `
select r || ' ' || pg_catalog.has_function_privilege(r, 'os.fn_actor()', 'execute')::pg_catalog.text
  from unnest($1::text[]) with ordinality as asked(r, at) order by at`;

/** The same question of a function PUBLIC does hold: the instrument is seen to say yes for `public` where it is so. */
const PUBLIC_EXECUTES_THE_CLOCK = "select pg_catalog.has_function_privilege('public', 'pg_catalog.clock_timestamp()', 'execute')";

/** The door called on the installer's session — as itself, then set to each role it may become: `<role> <answer>`. */
const attemptsOfTheInstaller = (): Promise<string[]> =>
  onTheInstance(async (installer) => {
    expect(await whoIs(installer)).toBe(`${INSTALLER} ${INSTALLER}`);
    const answers = [`${INSTALLER} ${await answerOnItsOwn(installer, THE_DOOR)}`];
    for (const role of BECOME_BY_THE_INSTALLER) {
      await installer.query(`set role ${role}`);
      expect(await whoIs(installer)).toBe(`${role} ${INSTALLER}`);
      answers.push(`${role} ${await answerOnItsOwn(installer, THE_DOOR)}`);
      await installer.query("reset role");
    }
    return answers;
  });

export function theDoorAnswersTheCaller(aCase: Step): void {
  aCase("T1.3 the door answers the caller: as each of os_engine, os_executor and os_intake, on its own session, select os.fn_actor() is that login's key of SPEC §4 — three different answers; os_reader is refused at the schema (42501); as the owner on the installer's session the answer is NULL; os.fn_actor('x') is 42883. No EXECUTE — by an attempt: the installer as itself, refused at the door; anon and service_role, each on the installer's session set to it, refused at the schema; authenticated, which may enter os since piece 16, refused at the door; by has_function_privilege: PUBLIC, which no session can be, and all of these — the three callers alone hold it", LOOK_MS, async () => {
    const answered: unknown[] = [];
    for (const login of CALLERS) {
      const answer = await asItself(login, (client) => valueOf(client, THE_DOOR));
      expect(answer, login).toBe(KEY_OF[login]);
      answered.push(answer);
    }
    expect(new Set(answered).size).toBe(3);
    expect(await asItself("os_reader", (reader) => answerOnItsOwn(reader, THE_DOOR))).toBe(refusedAtTheSchema("os"));
    const theOwnersAnswer = await inTheOwnersSession(async (owner) => {
      expect(await whoIs(owner)).toBe(`os_owner ${INSTALLER}`);
      return valueOf(owner, THE_DOOR);
    });
    expect(theOwnersAnswer).toBeNull();
    for (const login of CALLERS) expect(await asItself(login, (client) => sqlstateOf(client, THE_DOOR_TOLD_A_NAME)), login).toBe(NO_SUCH_FUNCTION);
    expect(await attemptsOfTheInstaller()).toEqual([
      `${INSTALLER} ${REFUSED_AT_THE_DOOR}`,
      ...BECOME_BY_THE_INSTALLER.map((role) => `${role} ${REFUSED_AS_BECOME[role]}`),
    ]);
    const asked = [...CALLERS, "os_reader", "public", ...BECOME_BY_THE_INSTALLER, INSTALLER];
    await onTheInstance(async (installer) => {
      expect(await valueOf(installer, PUBLIC_EXECUTES_THE_CLOCK)).toBe(true);
      expect(await columnOf(installer, EXECUTE_ON_THE_DOOR, [asked])).toEqual([
        "os_engine true",
        "os_executor true",
        "os_intake true",
        "os_reader false",
        "public false",
        "anon false",
        "authenticated false",
        "service_role false",
        `${INSTALLER} false`,
      ]);
    });
  });
}
