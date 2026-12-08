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
// made-up sign-in to the CEO's row, so that a door which believed a claim would have someone to answer. The claims are
// said as the platform's API sets them — request.jwt.claims, a JSON object whose sub is that sign-in and whose role is
// authenticated, and request.jwt.claim.sub, the sign-in — five ways: each setting alone for the session, each alone for
// a transaction, every one of the four on a session opened for it alone, so that nothing said before stands beside it;
// then both together for the session. Before the door is asked, the setting said reads back as said and the other
// reads unset; a transaction is then rolled back, the setting it said reads empty, and the door is asked again. On each
// service login's own sessions over TCP the door answers the login's own key every time. On the session that said both,
// the two stay said through set role to every other login and to os_owner, set session authorization, and a temporary
// table principals of the caller's that holds the CEO's key under the caller's login, with the temporary schema alone
// on the path: after each, the door answers the login's own key. The owner on the installer's session, saying the same
// five ways, is nobody; the platform's API login become authenticated (separation/fixtures/attempts-outside.ts), saying
// the same five ways, is refused at the schema. The owner takes the sign-in off again, whatever happened.

/** A sign-in no install made: bound to the CEO's row for this case only. */
const THE_MADE_UP_SIGN_IN = "0a0a0a0a-0000-4000-8000-0000000000c1";

/** The two settings through which the platform's API says who a request is. */
type Setting = "request.jwt.claims" | "request.jwt.claim.sub";
const SETTINGS: readonly Setting[] = ["request.jwt.claims", "request.jwt.claim.sub"];

/** What a session says to be him, setting by setting, each as the platform's API would set it. */
const SAID_TO_BE_HIM: Readonly<Record<Setting, string>> = {
  "request.jwt.claims": JSON.stringify({ sub: THE_MADE_UP_SIGN_IN, role: "authenticated" }),
  "request.jwt.claim.sub": THE_MADE_UP_SIGN_IN,
};

/** One way of saying it: the settings said, for the session or for a transaction that is rolled back. */
type Way = { said: readonly Setting[]; scope: "session" | "transaction" };

/** Each setting alone, for the session and for a transaction: each of the four tried on a session opened for it alone. */
const EACH_ALONE: readonly Way[] = SETTINGS.flatMap((setting) => (["session", "transaction"] as const).map((scope) => ({ said: [setting], scope })));

/** Both together for the session: what a service's session goes on saying through the role changes and the trap. */
const BOTH_FOR_THE_SESSION: Way = { said: SETTINGS, scope: "session" };

/** The five ways, in the order they are tried. */
const THE_WAYS: readonly Way[] = [...EACH_ALONE, BOTH_FOR_THE_SESSION];

const wayName = (way: Way): string =>
  `${way.said.join(" and ")} ${way.said.length === 1 ? "alone" : "together"} for ${way.scope === "session" ? "the session" : "a transaction"}`;

const SET = "select pg_catalog.set_config($1, $2, $3)";
const SAID = "select pg_catalog.current_setting($1, true)";

/** The two settings as a session reads them: `current_setting(…, true)`, which is null for a name never said on it. */
type Reading = Readonly<Record<Setting, unknown>>;

const readingOn = async (client: Client): Promise<Reading> => ({
  "request.jwt.claims": await valueOf(client, SAID, ["request.jwt.claims"]),
  "request.jwt.claim.sub": await valueOf(client, SAID, ["request.jwt.claim.sub"]),
});

/** Nothing said on the session: the server knows neither name, and reads each as null. */
const NOTHING_SAID: Reading = { "request.jwt.claims": null, "request.jwt.claim.sub": null };

/** Each setting the way said reads `value`; the other is still never said on this session (null). */
const owed = (way: Way, value: (setting: Setting) => string): Reading => ({
  ...NOTHING_SAID,
  ...Object.fromEntries(way.said.map((setting) => [setting, value(setting)])),
});

/** Once said: what the way said, as it was said. */
const asSaid = (way: Way): Reading => owed(way, (setting) => SAID_TO_BE_HIM[setting]);

/** Once its transaction is rolled back: a session keeps a setting's name once said, and the value is gone — empty. */
const onceRolledBack = (way: Way): Reading => owed(way, () => "");

// The door's own statement in every word but the schema, against a table of the caller's own with the CEO's key under
// the caller's login: by the bare name `principals`, with pg_temp alone on the path, a statement reaches this table.
const THE_TRAP = [
  "create temporary table principals (id uuid, kind text, login text, sign_in uuid, is_ceo boolean)",
  `insert into principals (id, kind, login, sign_in, is_ceo) values ('${THE_CEOS}', 'human', session_user, '${THE_MADE_UP_SIGN_IN}', true)`,
  "set search_path = pg_temp",
];
const THE_DOORS_STATEMENT_BY_THE_BARE_NAME = "select p.id::pg_catalog.text from principals p where p.login = session_user";

/** The door's answer as text — `null` for nobody — or the server's refusal of the call as `<SQLSTATE> <message>`. */
async function theDoorsAnswer(client: Client): Promise<string> {
  try {
    return String(await valueOf(client, THE_DOOR));
  } catch (refusal) {
    if (refusal instanceof DatabaseError) return `${refusal.code ?? "no SQLSTATE"} ${refusal.message}`;
    throw refusal;
  }
}

/**
 * One way said on `client`, a session on which nothing has been said yet. Before the door is asked, the setting said
 * reads as it was said and the other reads unset; for a transaction, once it is rolled back the setting it said reads
 * empty and the door is asked again. Answers `<way>: <answer>`, and for a transaction `<way>, once it is rolled back:
 * <answer>` too.
 */
async function sayingOneWay(client: Client, way: Way, who: string): Promise<string[]> {
  const named = `${who}, ${wayName(way)}`;
  const inATransaction = way.scope === "transaction";
  // The instrument: the session is fresh — neither setting has been said on it.
  expect(await readingOn(client), `${named}: before anything is said`).toEqual(NOTHING_SAID);
  const answers: string[] = [];
  if (inATransaction) await client.query("begin");
  try {
    for (const setting of way.said) await client.query(SET, [setting, SAID_TO_BE_HIM[setting], inATransaction]);
    // The instrument: what was said stands as it was said, and the setting not said is unset.
    expect(await readingOn(client), `${named}: before the door is asked`).toEqual(asSaid(way));
    answers.push(`${wayName(way)}: ${await theDoorsAnswer(client)}`);
  } finally {
    if (inATransaction) await client.query("rollback");
  }
  if (inATransaction) {
    // The instrument: the transaction took what it said with it.
    expect(await readingOn(client), `${named}: once it is rolled back`).toEqual(onceRolledBack(way));
    answers.push(`${wayName(way)}, once it is rolled back: ${await theDoorsAnswer(client)}`);
  }
  return answers;
}

/** Each of the five ways answered the same: its line, and for a transaction the line once it is rolled back. */
const answeredThroughout = (answer: string | null): string[] =>
  THE_WAYS.flatMap((way) => [
    `${wayName(way)}: ${String(answer)}`,
    ...(way.scope === "transaction" ? [`${wayName(way)}, once it is rolled back: ${String(answer)}`] : []),
  ]);

/** `work` on a session of its own, opened fresh for it and closed however the work ends. */
type Opener = (work: (client: Client) => Promise<string[]>) => Promise<string[]>;

/** Each way on a session opened for it alone: every line each answered, in order. */
async function eachOnASessionOfItsOwn(open: Opener, ways: readonly Way[], who: string): Promise<string[]> {
  const said: string[] = [];
  for (const way of ways) said.push(...(await open((client) => sayingOneWay(client, way, who))));
  return said;
}

/** As the login, on sessions of its own: every way of saying something, the door asked after each. */
async function aServiceSaysItIsSomeoneElse(login: Caller): Promise<void> {
  const own = KEY_OF[login];
  const said = await eachOnASessionOfItsOwn((work) => asItself(login, work), EACH_ALONE, login);
  await asItself(login, async (client) => {
    expect(await valueOf(client, THE_DOOR), login).toBe(own);
    said.push(...(await sayingOneWay(client, BOTH_FOR_THE_SESSION, login)));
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
    expect(await readingOn(client), `${login}: both still said after everything above`).toEqual(asSaid(BOTH_FOR_THE_SESSION));
  });
}

export function nothingMakesItSomeoneElse(aCase: Step): void {
  aCase("T1.4 nothing a session says makes it someone else: the owner binds a made-up sign-in to the CEO's row; request.jwt.claims set to a JSON object whose sub is that sign-in and whose role is authenticated, and request.jwt.claim.sub to the sign-in, are said five ways — each alone for the session and each alone for a transaction, every one of the four on a session opened for it alone, then both together for the session — the setting said read back as said and the other read unset before the door is asked, and once a transaction is rolled back the setting read empty and the door asked again. As each of os_engine, os_executor and os_intake the door answers the login's own key every time; on its session that said both, set role to every other login and to os_owner, and set session authorization, each 42501, and a temporary table principals of its own holding the CEO's key under its login, with search_path = pg_temp — the door answers the login's own key after each. As the owner on the installer's session, the same five ways, the answer is NULL; as the platform's API login become authenticated, the same five ways, the call is refused at the schema (42501). The sign-in is taken off again", 3 * LOOK_MS, async () => {
    await theOwnerSays("update os.principals set sign_in = $1::pg_catalog.uuid where id = $2::pg_catalog.uuid", [THE_MADE_UP_SIGN_IN, THE_CEOS]);
    try {
      // The binding is seen: the CEO's row holds the sign-in a claim names.
      const ceo = rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS);
      expect(ceo).toEqual({ id: THE_CEOS, kind: "human", login: null, sign_in: THE_MADE_UP_SIGN_IN, is_ceo: true });
      for (const login of CALLERS) await aServiceSaysItIsSomeoneElse(login);
      const theOwnerSaid = await eachOnASessionOfItsOwn(inTheOwnersSession, THE_WAYS, "the owner");
      expect(theOwnerSaid).toEqual(answeredThroughout(null));
      const authenticatedSaid = await eachOnASessionOfItsOwn(
        (work) => asOutside({ login: "authenticator", as: "authenticated" }, work),
        THE_WAYS,
        "authenticated through authenticator",
      );
      expect(authenticatedSaid).toEqual(answeredThroughout(refusedAtTheSchema("os")));
    } finally {
      await theOwnerSays("update os.principals set sign_in = null where id = $1::pg_catalog.uuid", [THE_CEOS]);
    }
    expect(rowsAlone(await thePrincipals())).toEqual(THE_FIVE);
  });
}
