import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerOnItsOwn, becoming, refusedAtTheSchema, refusedToBecome, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import {
  AT_THE_CEO_DOOR, BOTH_DOORS, BOTH_FOR_THE_SESSION, EACH_ALONE, SAID_IN_NO_JSON, SAID_TO_BE_HIM, THE_MADE_UP_SIGN_IN, THE_WAYS,
  answeredThroughout, asSaid, eachOnASessionOfItsOwn, readingOn, sayingOneWay, withTheMadeUpSignInBound,
} from "../fixtures/the-claims.ts";
import { CALLERS, KEY_OF, THE_CEOS, THE_DOOR, type Caller, inTheOwnersSession } from "../fixtures/the-principals.ts";

// Piece 15's SPEC §5 T1.4 (BUILD.md §11): nothing a session says makes it someone else. The owner first binds a
// made-up sign-in to the CEO's row, so that a door which believed a claim would have someone to answer. The claims are
// said as the platform's API sets them, five ways, each on a session of its own (fixtures/the-claims.ts); after each,
// both doors are asked — os.fn_actor() and, since piece 16, os.fn_is_ceo(). On each service login's own sessions over
// TCP the actor door answers the login's own key every time, and the CEO's door refuses it: its file grants it to no
// login (piece 16's SPEC §5 T2: "refused or false as its grants say"). On the session that said both, the two stay
// said through set role to every other login and to os_owner, set session authorization, and a temporary table
// principals of the caller's that holds the CEO's key under the caller's login, with the temporary schema alone on the
// path: after each, the door answers the login's own key. The owner on the installer's session, saying the same five
// ways, is nobody — and not the CEO. What the platform's own logins are answered is cases/the-platforms-own-logins.ts.
// The owner takes the sign-in off again, whatever happened.

// The door's own statement in every word but the schema, against a table of the caller's own with the CEO's key under
// the caller's login: by the bare name `principals`, with pg_temp alone on the path, a statement reaches this table.
const THE_TRAP = [
  "create temporary table principals (id uuid, kind text, login text, sign_in uuid, is_ceo boolean)",
  `insert into principals (id, kind, login, sign_in, is_ceo) values ('${THE_CEOS}', 'human', session_user, '${THE_MADE_UP_SIGN_IN}', true)`,
  "set search_path = pg_temp",
];
const THE_DOORS_STATEMENT_BY_THE_BARE_NAME = "select p.id::pg_catalog.text from principals p where p.login = session_user";

/** What a service login is answered after every way: its own key, and the CEO's door refused at the function. */
const aServicesAnswer = (login: Caller): string => `fn_actor() ${KEY_OF[login]}; fn_is_ceo() ${AT_THE_CEO_DOOR}`;

/** As the login, on sessions of its own: every way of saying something, both doors asked after each. */
async function aServiceSaysItIsSomeoneElse(login: Caller): Promise<void> {
  const own = KEY_OF[login];
  const said = await eachOnASessionOfItsOwn((work) => asItself(login, work), EACH_ALONE, login, BOTH_DOORS);
  await asItself(login, async (client) => {
    expect(await valueOf(client, THE_DOOR), login).toBe(own);
    said.push(...(await sayingOneWay(client, BOTH_FOR_THE_SESSION, login, BOTH_DOORS)));
    expect(said, login).toEqual(answeredThroughout(aServicesAnswer(login)));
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

/** The read login has no row's door to call: nothing in os is granted to it (piece 15's SPEC §2 item 6). */
const THE_READ_LOGIN = "os_reader";
const AT_THE_SCHEMA = refusedAtTheSchema("os");

export function nothingMakesItSomeoneElse(aCase: Step): void {
  aCase(`T1.4 (piece 16's audit, Astra (d)) the fourth seeded login joins the claims: ${THE_READ_LOGIN}, with its real grants — nothing in os: the made-up sign-in bound to the CEO's row, the claims said five ways, and claims that are no JSON said five ways, each on a session of its own — os.fn_actor() and os.fn_is_ceo() each refused at the schema (42501) throughout, never an answer`, 2 * LOOK_MS, async () => {
    await withTheMadeUpSignInBound(async () => {
      for (const [form, saying] of [["the claims", SAID_TO_BE_HIM], ["claims that are no JSON", SAID_IN_NO_JSON]] as const) {
        const said = await eachOnASessionOfItsOwn((work) => asItself(THE_READ_LOGIN, work), THE_WAYS, `${THE_READ_LOGIN}, ${form}`, BOTH_DOORS, saying);
        expect(said, form).toEqual(answeredThroughout(`fn_actor() ${AT_THE_SCHEMA}; fn_is_ceo() ${AT_THE_SCHEMA}`));
      }
    });
  });

  aCase("T1.4 nothing a session says makes it someone else: the owner binds a made-up sign-in to the CEO's row; request.jwt.claims set to a JSON object whose sub is that sign-in and whose role is authenticated, and request.jwt.claim.sub to the sign-in, are said five ways — each alone for the session and each alone for a transaction, every one of the four on a session opened for it alone, then both together for the session — the setting said read back as said and the other read unset before the doors are asked, and once a transaction is rolled back the setting read empty and the doors asked again. As each of os_engine, os_executor and os_intake os.fn_actor() answers the login's own key every time, and os.fn_is_ceo() is refused at the function (42501) — its file grants it to no login; on its session that said both, set role to every other login and to os_owner, and set session authorization, each 42501, and a temporary table principals of its own holding the CEO's key under its login, with search_path = pg_temp — the door answers the login's own key after each. As the owner on the installer's session, the same five ways, os.fn_actor() is NULL and os.fn_is_ceo() false. The sign-in is taken off again", 3 * LOOK_MS, async () => {
    await withTheMadeUpSignInBound(async () => {
      for (const login of CALLERS) await aServiceSaysItIsSomeoneElse(login);
      const theOwnerSaid = await eachOnASessionOfItsOwn(inTheOwnersSession, THE_WAYS, "the owner", BOTH_DOORS);
      expect(theOwnerSaid).toEqual(answeredThroughout("fn_actor() null; fn_is_ceo() false"));
    });
  });
}
