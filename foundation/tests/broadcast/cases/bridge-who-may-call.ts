import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerOnItsOwn, becoming, refusedAtTheSchema, refusedToBecome, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { BRIDGE, THE_BRIDGE, aPrivateBroadcast, asTheRole, become, sending, theMessages, writtenBy } from "../fixtures/the-bridge.ts";

// Piece 9's SPEC §5 T1.3: the owner of os may call the bridge and nobody else may; no login becomes the role that
// owns it. A login's attempt is its own session over TCP; the platform's three client roles are the installer's
// session set to each. A refusal at the schema is the same with and without EXECUTE on the function behind it, so
// what each holds is also read from the catalogue. The installer alone gets past the schema — on the bench it is a
// member of pg_read_all_data, which carries USAGE on every schema (measured 2026-11-29) — and meets the function's ACL.

/** The platform's client roles a session of the installer's may become on the bench (`set role`, measured 2026-11-28). */
const BECOME_BY_THE_INSTALLER = ["anon", "authenticated", "service_role"];

/** A send that would land if its caller were let in: the caller's name is in the payload. */
const aSendBy = (caller: string): string => sending(BRIDGE, "os:t1-who-may-call", "look", `{"by":"${caller}"}`);

/** The server's refusal at the bridge itself, word for word: what a role that reaches its schema and holds no EXECUTE meets. */
const REFUSED_AT_THE_BRIDGE = "42501 permission denied for function send";

/** What the catalogue says each of these holds, as `<role> usage=<t|f> execute=<t|f>`: USAGE on the bridge's schema, EXECUTE on the bridge. `public` is PUBLIC. */
const HELD_ON_THE_BRIDGE = `
select r || ' usage=' || pg_catalog.has_schema_privilege(r, 'os_broadcast', 'usage')::text
         || ' execute=' || pg_catalog.has_function_privilege(r, '${THE_BRIDGE}', 'execute')::text
  from unnest($1::text[]) with ordinality as asked(r, at) order by at`;

/** The bridge called on the installer's session — as itself, then set to each role it may become: `<role> <answer>`. */
const attemptsOfTheInstaller = (): Promise<string[]> =>
  onTheInstance(async (installer) => {
    expect(await whoIs(installer)).toBe(`${INSTALLER} ${INSTALLER}`);
    const answers = [`${INSTALLER} ${await answerOnItsOwn(installer, aSendBy(INSTALLER))}`];
    for (const role of BECOME_BY_THE_INSTALLER) {
      await become(installer, role);
      answers.push(`${role} ${await answerOnItsOwn(installer, aSendBy(role))}`);
      await installer.query("reset role");
    }
    return answers;
  });

export function bridgeWhoMayCall(aCase: Step): void {
  aCase("T1.3 the owner of os may call the bridge: as os_owner, os_broadcast.send lands one row — a private broadcast on its topic, the payload with the row's id", LOOK_MS, async () => {
    const written = await writtenBy(() => asTheRole("os_owner", (owner) => owner.query(aSendBy("os_owner"))));
    expect(written).toEqual([aPrivateBroadcast("os:t1-who-may-call", "look", { by: "os_owner", id: written[0]?.id })]);
  });

  aCase("T1.3 nobody else may call the bridge: each of the four logins on its own session, and anon, authenticated and service_role each on the installer's session set to it, is 42501 at the schema; the installer as itself, which reaches every schema, is 42501 at the function; by the catalogue none of them, nor PUBLIC, holds EXECUTE on the bridge, and none but the installer USAGE on os_broadcast — os_owner holds both, os_broadcaster EXECUTE alone; no row was written", LOOK_MS, async () => {
    const before = await theMessages();
    for (const login of THE_FOUR) {
      expect(await asItself(login, (client) => answerOnItsOwn(client, aSendBy(login))), login).toBe(refusedAtTheSchema("os_broadcast"));
    }
    expect(await attemptsOfTheInstaller()).toEqual([
      `${INSTALLER} ${REFUSED_AT_THE_BRIDGE}`,
      ...BECOME_BY_THE_INSTALLER.map((role) => `${role} ${refusedAtTheSchema("os_broadcast")}`),
    ]);
    const asked = ["os_owner", "os_broadcaster", ...THE_FOUR, "public", ...BECOME_BY_THE_INSTALLER, INSTALLER];
    expect(await onTheInstance((installer) => columnOf(installer, HELD_ON_THE_BRIDGE, [asked]))).toEqual([
      // The instrument is seen to say yes, to each of the two questions.
      "os_owner usage=true execute=true",
      "os_broadcaster usage=false execute=true",
      "os_engine usage=false execute=false",
      "os_executor usage=false execute=false",
      "os_intake usage=false execute=false",
      "os_reader usage=false execute=false",
      "public usage=false execute=false",
      "anon usage=false execute=false",
      "authenticated usage=false execute=false",
      "service_role usage=false execute=false",
      `${INSTALLER} usage=true execute=false`,
    ]);
    expect(await theMessages()).toEqual(before);
  });

  aCase("T1.3 no login becomes os_broadcaster: for each of the four logins on its own session, set role and set session authorization to it are each 42501, and the session is still the login's", LOOK_MS, async () => {
    for (const login of THE_FOUR) {
      await asItself(login, async (client) => {
        for (const [form, statement] of becoming("os_broadcaster").entries()) {
          expect(await answerOnItsOwn(client, statement), `${login}: ${statement}`).toBe(refusedToBecome("os_broadcaster")[form]);
        }
        expect(await whoIs(client)).toBe(`${login} ${login}`);
      });
    }
  });
}
