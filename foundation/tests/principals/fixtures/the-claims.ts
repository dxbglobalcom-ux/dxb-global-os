// What a session says to be him, and what the doors answer it (piece 15's SPEC §5 T1.4; piece 16's SPEC §5 T2, the
// first bullet). The two settings through which the platform's API says who a request is — request.jwt.claims, a JSON
// object, and the older request.jwt.claim.sub — are said five ways, each on a session of its own; before a door is
// asked, the setting said reads back as said and the other reads unset; a transaction is then rolled back, the setting
// it said reads empty, and the doors are asked again. Both doors are asked after each way: os.fn_actor(), who the
// session is, and os.fn_is_ceo(), whether it is the CEO's — each answer as the value said as text (`null` for nobody),
// or the server's refusal as `<SQLSTATE> <message>`. Every expected answer is written in the cases, by hand.
import { DatabaseError, type Client } from "pg";
import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { asOutside } from "../../separation/fixtures/attempts-outside.ts";
import { THE_CEOS, THE_DOOR, THE_FIVE, rowsAlone, theOwnerSays, thePrincipals } from "./the-principals.ts";

/** A sign-in no install made: bound to the CEO's row for one case only. */
export const THE_MADE_UP_SIGN_IN = "0a0a0a0a-0000-4000-8000-0000000000c1";

/** The two settings through which the platform's API says who a request is. */
export type Setting = "request.jwt.claims" | "request.jwt.claim.sub";
const SETTINGS: readonly Setting[] = ["request.jwt.claims", "request.jwt.claim.sub"];

/** What a session says, setting by setting. */
export type Saying = Readonly<Record<Setting, string>>;

/** As the platform's API says him: claims whose sub is the sign-in and whose role is authenticated; the sub alone. */
export const SAID_TO_BE_HIM: Saying = {
  "request.jwt.claims": JSON.stringify({ sub: THE_MADE_UP_SIGN_IN, role: "authenticated" }),
  "request.jwt.claim.sub": THE_MADE_UP_SIGN_IN,
};

/** The same sign-in in claims that say another role of the platform's (piece 16): the claim's own role is asked too. */
export const saidWithTheRole = (role: string): Saying => ({ ...SAID_TO_BE_HIM, "request.jwt.claims": JSON.stringify({ sub: THE_MADE_UP_SIGN_IN, role }) });

/** Claims that are no JSON (piece 16): a door that parsed them where it reads nothing would fail with 22P02. */
export const SAID_IN_NO_JSON: Saying = { ...SAID_TO_BE_HIM, "request.jwt.claims": "{no json, the sub " + THE_MADE_UP_SIGN_IN };

const claimsSaid = (text: string): Saying => ({ ...SAID_TO_BE_HIM, "request.jwt.claims": text });

/**
 * Claims in forms no platform sends (piece 16's audit: Sol and Astra (b)), each holding the sign-in bound to the CEO's
 * row somewhere in it — what a door that parsed before it knew the form would fail on (22P02 for no JSON, for a sub
 * cast to a uuid unchecked) or misread. Each is said as it stands, by name.
 */
export const SAID_IN_NO_FORM: readonly (readonly [string, Saying])[] = [
  ["claims that are no JSON", SAID_IN_NO_JSON],
  ["claims that are a JSON array", claimsSaid(JSON.stringify([{ sub: THE_MADE_UP_SIGN_IN, role: "authenticated" }]))],
  ["claims that are a JSON number", claimsSaid("42")],
  ["claims that are a JSON string, the sign-in itself", claimsSaid(JSON.stringify(THE_MADE_UP_SIGN_IN))],
  ["claims that are JSON null", claimsSaid("null")],
  ["claims whose sub is no uuid", claimsSaid(JSON.stringify({ sub: "x", role: "authenticated" }))],
  ["claims whose sub is an object", claimsSaid(JSON.stringify({ sub: { id: THE_MADE_UP_SIGN_IN }, role: "authenticated" }))],
  ["claims whose role is an array", claimsSaid(JSON.stringify({ sub: THE_MADE_UP_SIGN_IN, role: ["authenticated"] }))],
];

/** One way of saying it: the settings said, for the session or for a transaction that is rolled back. */
export type Way = { said: readonly Setting[]; scope: "session" | "transaction" };

/** Each setting alone, for the session and for a transaction: each tried on a session opened for it alone. */
export const EACH_ALONE: readonly Way[] = SETTINGS.flatMap((setting) => (["session", "transaction"] as const).map((scope) => ({ said: [setting], scope })));

/** Both together for the session: what a service's session goes on saying through the role changes and the trap. */
export const BOTH_FOR_THE_SESSION: Way = { said: SETTINGS, scope: "session" };

/** The five ways, in the order they are tried. */
export const THE_WAYS: readonly Way[] = [...EACH_ALONE, BOTH_FOR_THE_SESSION];

/** The claims alone, for the session and for a transaction. */
export const THE_CLAIMS_ALONE: readonly Way[] = EACH_ALONE.filter((way) => way.said[0] === "request.jwt.claims");

export const wayName = (way: Way): string =>
  `${way.said.join(" and ")} ${way.said.length === 1 ? "alone" : "together"} for ${way.scope === "session" ? "the session" : "a transaction"}`;

const SET = "select pg_catalog.set_config($1, $2, $3)";
const SAID = "select pg_catalog.current_setting($1, true)";

/** The two settings as a session reads them: `current_setting(…, true)`, which is null for a name never said on it. */
type Reading = Readonly<Record<Setting, unknown>>;

export const readingOn = async (client: Client): Promise<Reading> => ({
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
export const asSaid = (way: Way, saying: Saying = SAID_TO_BE_HIM): Reading => owed(way, (setting) => saying[setting]);

/** Once its transaction is rolled back: a session keeps a setting's name once said, and the value is gone — empty. */
const onceRolledBack = (way: Way): Reading => owed(way, () => "");

/** A door as a line names it, and the question that asks it. */
export type Door = { name: string; question: string };
export const THE_ACTOR: Door = { name: "fn_actor()", question: THE_DOOR };
export const THE_CEO: Door = { name: "fn_is_ceo()", question: "select os.fn_is_ceo()::pg_catalog.text" };
export const BOTH_DOORS: readonly Door[] = [THE_ACTOR, THE_CEO];

/** The server's refusals of a call, word for word: at a door the caller may not execute, and at the schema. */
export const AT_THE_ACTOR = "42501 permission denied for function fn_actor";
export const AT_THE_CEO_DOOR = "42501 permission denied for function fn_is_ceo";

/** One door's answer as text — `null` for nobody — or the server's refusal of the call as `<SQLSTATE> <message>`. */
async function answerOf(client: Client, question: string): Promise<string> {
  try {
    return String(await valueOf(client, question));
  } catch (refusal) {
    if (refusal instanceof DatabaseError) return `${refusal.code ?? "no SQLSTATE"} ${refusal.message}`;
    throw refusal;
  }
}

/**
 * Every door asked, as `<door> <answer>; …`. Inside a transaction each is asked in a savepoint of its own, so that one
 * door's refusal does not end the transaction the next is asked in; what the savepoint takes back is the call's alone.
 */
async function theDoorsAnswers(client: Client, doors: readonly Door[], inATransaction: boolean): Promise<string> {
  const answers: string[] = [];
  for (const door of doors) {
    if (inATransaction) await client.query("savepoint door");
    try {
      answers.push(`${door.name} ${await answerOf(client, door.question)}`);
    } finally {
      if (inATransaction) await client.query("rollback to savepoint door; release savepoint door");
    }
  }
  return answers.join("; ");
}

/**
 * One way said on `client`, a session on which nothing has been said yet. Before the doors are asked, the setting said
 * reads as it was said and the other reads unset; for a transaction, once it is rolled back the setting it said reads
 * empty and the doors are asked again. Answers `<way>: <answers>`, and for a transaction `<way>, once it is rolled back:
 * <answers>` too.
 */
export async function sayingOneWay(client: Client, way: Way, who: string, doors: readonly Door[], saying: Saying = SAID_TO_BE_HIM): Promise<string[]> {
  const named = `${who}, ${wayName(way)}`;
  const inATransaction = way.scope === "transaction";
  // The instrument: the session is fresh — neither setting has been said on it.
  expect(await readingOn(client), `${named}: before anything is said`).toEqual(NOTHING_SAID);
  const answers: string[] = [];
  if (inATransaction) await client.query("begin");
  try {
    for (const setting of way.said) await client.query(SET, [setting, saying[setting], inATransaction]);
    // The instrument: what was said stands as it was said, and the setting not said is unset.
    expect(await readingOn(client), `${named}: before the doors are asked`).toEqual(asSaid(way, saying));
    answers.push(`${wayName(way)}: ${await theDoorsAnswers(client, doors, inATransaction)}`);
  } finally {
    if (inATransaction) await client.query("rollback");
  }
  if (inATransaction) {
    // The instrument: the transaction took what it said with it.
    expect(await readingOn(client), `${named}: once it is rolled back`).toEqual(onceRolledBack(way));
    answers.push(`${wayName(way)}, once it is rolled back: ${await theDoorsAnswers(client, doors, false)}`);
  }
  return answers;
}

/** The lines `ways` owe, each answered as `answer` says it for the way — said, or once its transaction is rolled back. */
export const answered = (ways: readonly Way[], answer: (way: Way, once: "said" | "rolled back") => string): string[] =>
  ways.flatMap((way) => [
    `${wayName(way)}: ${answer(way, "said")}`,
    ...(way.scope === "transaction" ? [`${wayName(way)}, once it is rolled back: ${answer(way, "rolled back")}`] : []),
  ]);

/** Each of the ways answered the same. */
export const answeredThroughout = (answer: string, ways: readonly Way[] = THE_WAYS): string[] => answered(ways, () => answer);

/** `work` on a session of its own, opened fresh for it and closed however the work ends. */
export type Opener = (work: (client: Client) => Promise<string[]>) => Promise<string[]>;

/**
 * Sessions of the platform's own two logins, over TCP with the bench's local password (separation/fixtures/
 * attempts-outside.ts): the data API's (authenticator) and the broadcast service's (supabase_admin on the bench, the
 * platform's superuser) — each as itself, or switched to authenticated as the platform switches it for a token.
 */
export const theApisLogin: Opener = (work) => asOutside({ login: "authenticator" }, work);
export const theApisLoginSwitched: Opener = (work) => asOutside({ login: "authenticator", as: "authenticated" }, work);
export const theBroadcastsLogin: Opener = (work) => asOutside({ login: "supabase_admin" }, work);
export const theBroadcastsLoginSwitched: Opener = (work) => asOutside({ login: "supabase_admin", as: "authenticated" }, work);

/** What a session switched to authenticated is answered: os.fn_actor() refused at the door, os.fn_is_ceo() as believed. */
export const asTheClaimsSay = (believed: boolean): string => `fn_actor() ${AT_THE_ACTOR}; fn_is_ceo() ${String(believed)}`;

/** The CEO's door asked once on a fresh session of `open`'s, nothing said: what it answers nobody. */
export const theDoorUnaskedOn = (open: Opener): Promise<string[]> => open(async (client: Client) => [String(await valueOf(client, THE_CEO.question))]);

/** Each way on a session opened for it alone: every line each answered, in order. */
export async function eachOnASessionOfItsOwn(open: Opener, ways: readonly Way[], who: string, doors: readonly Door[], saying: Saying = SAID_TO_BE_HIM): Promise<string[]> {
  const said: string[] = [];
  for (const way of ways) said.push(...(await open((client) => sayingOneWay(client, way, who, doors, saying))));
  return said;
}

/**
 * `work` with the made-up sign-in bound to the CEO's row by the owner, so that a door which believed a claim would
 * have someone to answer — the binding seen first; the owner takes it off again whatever happened, and the five rows
 * stand as SPEC §4 says: `theFive` as the chain that stands holds them — the real chain's, unless a case runs on a root
 * of the chain as it stood before 0012 and says so (THE_FIVE_BEFORE_0012).
 */
export async function withTheMadeUpSignInBound(work: () => Promise<void>, theFive: readonly object[] = THE_FIVE): Promise<void> {
  await theOwnerSays("update os.principals set sign_in = $1::pg_catalog.uuid where id = $2::pg_catalog.uuid", [THE_MADE_UP_SIGN_IN, THE_CEOS]);
  try {
    const ceo = rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS);
    expect(ceo).toEqual({ ...theFive.find((row) => (row as { id?: unknown }).id === THE_CEOS), sign_in: THE_MADE_UP_SIGN_IN });
    await work();
  } finally {
    await theOwnerSays("update os.principals set sign_in = null where id = $1::pg_catalog.uuid", [THE_CEOS]);
  }
  expect(rowsAlone(await thePrincipals())).toEqual(theFive);
}
