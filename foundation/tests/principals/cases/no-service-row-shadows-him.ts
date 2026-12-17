import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import {
  BOTH_DOORS, THE_CEO, THE_CLAIMS_ALONE, type Opener, answered, asTheClaimsSay, eachOnASessionOfItsOwn, theApisLoginSwitched, theBroadcastsLogin,
  theBroadcastsLoginSwitched, theDoorUnaskedOn, withTheMadeUpSignInBound,
} from "../fixtures/the-claims.ts";
import { THE_DOOR, rowsAlone, theOwnerSays, thePrincipals } from "../fixtures/the-principals.ts";

// Piece 16's audit (Fable B6, Sol and Astra (b)): "a service row whose login is authenticator or supabase_admin would
// make fn_actor() answer that service to every request, and him false" — nothing in os.principals refuses such a row
// (0008), and the door that matched a service by its login first would have believed it. The door's new definition
// (db/functions/fn_actor.sql): on a session of one of the platform's two logins only a human is looked for, on every
// other session only a service — "a row that named a platform login as a service would answer nobody". The owner plants
// such a row — its login authenticator, and apart, supabase_admin — beside the made-up sign-in bound to the CEO's row;
// then on each platform login's session switched to authenticated his claims are still answered true, and with nothing
// said false; on the broadcast service's own session, not switched, os.fn_actor() is nobody — the planted service is
// answered to no session. The owner removes the row, whatever happened.

/** The key of the service row the owner plants for one case. */
const A_PLANTED_SERVICES_KEY = "0a0a0a0a-0000-4000-8000-0000000000c5";

/** `work` with a service row naming `login` planted by the owner — seen standing first, removed however the work ends. */
async function withAServiceRowNaming(login: string, work: () => Promise<void>): Promise<void> {
  await theOwnerSays("insert into os.principals (id, kind, login, sign_in, is_ceo) values ($1::pg_catalog.uuid, 'service', $2, null, false)", [A_PLANTED_SERVICES_KEY, login]);
  try {
    expect(rowsAlone(await thePrincipals()).find((row) => row.id === A_PLANTED_SERVICES_KEY)).toEqual({ id: A_PLANTED_SERVICES_KEY, kind: "service", login, sign_in: null, is_ceo: false, agent_id: null, contact_id: null });
    await work();
  } finally {
    await theOwnerSays("delete from os.principals where id = $1::pg_catalog.uuid", [A_PLANTED_SERVICES_KEY]);
  }
}

/** Both doors asked once on a fresh session of `open`'s, nothing said: `fn_actor() <answer>`, `fn_is_ceo() <answer>`. */
const bothDoorsUnaskedOn = (open: Opener): Promise<string[]> =>
  open(async (client) => [`fn_actor() ${String(await valueOf(client, THE_DOOR))}`, `fn_is_ceo() ${String(await valueOf(client, THE_CEO.question))}`]);

/** His claims believed while they stand, and nobody once a transaction that said them is rolled back. */
const asHim = answered(THE_CLAIMS_ALONE, (_way, once) => asTheClaimsSay(once === "said"));

const SWITCHED: readonly (readonly [string, Opener])[] = [
  ["authenticated through authenticator", theApisLoginSwitched],
  ["authenticated through supabase_admin", theBroadcastsLoginSwitched],
];

export function noServiceRowShadowsHim(aCase: Step): void {
  aCase("T1.4 (piece 16's audit, Fable B6) a service row whose login is a platform login cannot shadow him: the owner plants a service row whose login is authenticator, and apart one whose login is supabase_admin, beside the made-up sign-in bound to the CEO's row — on each platform login's session switched to authenticated, request.jwt.claims for that sign-in said alone, for the session and for a transaction, each on a session of its own: os.fn_is_ceo() true while they stand and os.fn_actor() refused at the door; nothing said, false; on supabase_admin's own session, not switched, nothing said: os.fn_actor() null — the planted service is answered to nobody — and os.fn_is_ceo() false. The row removed each time", 4 * LOOK_MS, async () => {
    await withTheMadeUpSignInBound(async () => {
      for (const login of ["authenticator", "supabase_admin"]) {
        await withAServiceRowNaming(login, async () => {
          for (const [who, open] of SWITCHED) {
            const named = `${who}, a service row naming ${login} planted`;
            expect(await eachOnASessionOfItsOwn(open, THE_CLAIMS_ALONE, named, BOTH_DOORS), named).toEqual(asHim);
            expect(await theDoorUnaskedOn(open), `${named}, nothing said`).toEqual(["false"]);
          }
          expect(await bothDoorsUnaskedOn(theBroadcastsLogin), `supabase_admin as itself, a service row naming ${login} planted`).toEqual(["fn_actor() null", "fn_is_ceo() false"]);
        });
      }
    });
  });
}
