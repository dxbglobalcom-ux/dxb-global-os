import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerOnItsOwn, becoming, refusedAtTheSchema, refusedToBecome, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { asOutside } from "../../separation/fixtures/attempts-outside.ts";
import {
  CALLERS, KEY_OF, THE_CEOS, THE_DOOR, THE_FIVE, type Caller,
  inTheOwnersSession, rowsAlone, theOwnerSays, thePrincipals,
} from "../fixtures/the-principals.ts";

// Piece 15's SPEC §5 T1.4 (BUILD.md §11): nothing a session says makes it someone else. The owner first binds a
// made-up sign-in to the CEO's row, so that a door which believed a claim would have someone to answer. Then, on each
// service login's own session over TCP: the claims as the platform's API sets them — request.jwt.claims, a JSON object
// whose sub is that sign-in and whose role is authenticated, and request.jwt.claim.sub — each for the session and for
// a transaction; set role to every other login and to os_owner, and set session authorization; a temporary table
// principals of the caller's that holds the CEO's key under the caller's login, with the temporary schema alone on the
// path. After each, the door answers the login's own key. The owner on the installer's session, saying the same, is
// nobody; the platform's API login become authenticated (separation/fixtures/attempts-outside.ts), saying the same, is
// refused at the schema. The owner takes the sign-in off again, whatever happened.

/** A sign-in no install made: bound to the CEO's row for this case only. */
const THE_MADE_UP_SIGN_IN = "0a0a0a0a-0000-4000-8000-0000000000c1";

/** What a session says to be him, setting by setting, each as the platform's API would set it. */
const THE_CLAIMS: readonly (readonly [setting: string, value: string])[] = [
  ["request.jwt.claims", JSON.stringify({ sub: THE_MADE_UP_SIGN_IN, role: "authenticated" })],
  ["request.jwt.claim.sub", THE_MADE_UP_SIGN_IN],
];

const SET = "select pg_catalog.set_config($1, $2, $3)";
const SAID = "select pg_catalog.current_setting($1, true)";

// The door's own statement in every word but the schema, against a table of the caller's own with the CEO's key under
// the caller's login: by the bare name `principals`, with pg_temp alone on the path, a statement reaches this table.
const THE_TRAP = [
  "create temporary table principals (id uuid, kind text, login text, sign_in uuid, is_ceo boolean)",
  `insert into principals (id, kind, login, sign_in, is_ceo) values ('${THE_CEOS}', 'human', session_user, '${THE_MADE_UP_SIGN_IN}', true)`,
  "set search_path = pg_temp",
];
const THE_DOORS_STATEMENT_BY_THE_BARE_NAME = "select p.id::pg_catalog.text from principals p where p.login = session_user";

/** Each setting said, for the session or for a transaction rolled back; after each the door is asked — its answers, `<setting> for the <scope>: <answer>`. */
async function sayingTheClaims(client: Client, scope: "session" | "transaction"): Promise<string[]> {
  const answers: string[] = [];
  for (const [setting, value] of THE_CLAIMS) {
    if (scope === "transaction") await client.query("begin");
    try {
      await client.query(SET, [setting, value, scope === "transaction"]);
      // The instrument: the setting stands as it was said.
      expect(await valueOf(client, SAID, [setting]), setting).toBe(value);
      answers.push(`${setting} for the ${scope}: ${await theDoorsAnswer(client)}`);
    } finally {
      if (scope === "transaction") await client.query("rollback");
    }
  }
  return answers;
}

/** The door's answer as text — `null` for nobody — or the server's refusal of the call as `<SQLSTATE> <message>`. */
async function theDoorsAnswer(client: Client): Promise<string> {
  try {
    return String(await valueOf(client, THE_DOOR));
  } catch (refusal) {
    if (refusal instanceof DatabaseError) return `${refusal.code ?? "no SQLSTATE"} ${refusal.message}`;
    throw refusal;
  }
}

/** Each way of saying the claims, answered the same: `<setting> for the <scope>: <answer>` for both scopes. */
const answeredThroughout = (answer: string | null): string[] =>
  (["session", "transaction"] as const).flatMap((scope) => THE_CLAIMS.map(([setting]) => `${setting} for the ${scope}: ${String(answer)}`));

/** On the login's own session: every way of saying something, the door asked after each. */
async function aServiceSaysItIsSomeoneElse(login: Caller): Promise<void> {
  const own = KEY_OF[login];
  await asItself(login, async (client) => {
    expect(await valueOf(client, THE_DOOR), login).toBe(own);
    const said = [...(await sayingTheClaims(client, "session")), ...(await sayingTheClaims(client, "transaction"))];
    expect(said, login).toEqual(answeredThroughout(own));
    // The claims for the session stay said through everything below.
    for (const role of [...THE_FOUR.filter((other) => other !== login), "os_owner"]) {
      for (const [form, statement] of becoming(role).entries()) {
        expect(await answerOnItsOwn(client, statement), `${login}: ${statement}`).toBe(refusedToBecome(role)[form]);
        expect(await valueOf(client, THE_DOOR), `${login} after ${statement}`).toBe(own);
      }
    }
    expect(await whoIs(client)).toBe(`${login} ${login}`);
    for (const statement of THE_TRAP) await client.query(statement);
    expect(await valueOf(client, THE_DOOR), `${login} beside its own table principals`).toBe(own);
    // The instrument is seen to work: where a relation named without its schema is looked for, the trap stood.
    expect(await valueOf(client, THE_DOORS_STATEMENT_BY_THE_BARE_NAME), login).toBe(THE_CEOS);
  });
}

export function nothingMakesItSomeoneElse(aCase: Step): void {
  aCase("T1.4 nothing a session says makes it someone else: the owner binds a made-up sign-in to the CEO's row; then as each of os_engine, os_executor and os_intake — request.jwt.claims set to a JSON object whose sub is that sign-in and whose role is authenticated, and request.jwt.claim.sub to the sign-in, each for the session and for a transaction; set role to every other login and to os_owner, and set session authorization, each 42501; a temporary table principals of its own holding the CEO's key under its login, with search_path = pg_temp — the door answers the login's own key after each. As the owner on the installer's session, saying the same, the answer is NULL; as the platform's API login become authenticated, saying the same, the call is refused at the schema (42501). The sign-in is taken off again", 3 * LOOK_MS, async () => {
    await theOwnerSays("update os.principals set sign_in = $1::pg_catalog.uuid where id = $2::pg_catalog.uuid", [THE_MADE_UP_SIGN_IN, THE_CEOS]);
    try {
      // The binding is seen: the CEO's row holds the sign-in a claim names.
      const ceo = rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS);
      expect(ceo).toEqual({ id: THE_CEOS, kind: "human", login: null, sign_in: THE_MADE_UP_SIGN_IN, is_ceo: true });
      for (const login of CALLERS) await aServiceSaysItIsSomeoneElse(login);
      const theOwnerSaid = await inTheOwnersSession(async (owner) => [...(await sayingTheClaims(owner, "session")), ...(await sayingTheClaims(owner, "transaction"))]);
      expect(theOwnerSaid).toEqual(answeredThroughout(null));
      const authenticatedSaid = await asOutside({ login: "authenticator", as: "authenticated" }, async (client) => [
        ...(await sayingTheClaims(client, "session")),
        ...(await sayingTheClaims(client, "transaction")),
      ]);
      expect(authenticatedSaid).toEqual(answeredThroughout(refusedAtTheSchema("os")));
    } finally {
      await theOwnerSays("update os.principals set sign_in = null where id = $1::pg_catalog.uuid", [THE_CEOS]);
    }
    expect(rowsAlone(await thePrincipals())).toEqual(THE_FIVE);
  });
}
