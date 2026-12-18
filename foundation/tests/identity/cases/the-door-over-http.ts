import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { THE_CEOS, rowsAlone, theOwnerSays, thePrincipals } from "../../principals/fixtures/the-principals.ts";
import { aSecretOfNobodys, anAccountMade, claimsOf, hisSession, say, signed, signedIn, theAccountRemoved, thePlatform, type Key, type Request, type Token } from "../fixtures/the-platform.ts";
import { writeProbes } from "../fixtures/the-decision.ts";

// Piece 16's SPEC §5 T1.4: the endpoint, positive and negative — rpc/fn_is_ceo of the data API, which serves the schema
// os and no other (SPEC §2 decisions 1, 2). A session of his — his own password, the sign-in service's token — is
// answered true; and while the owner holds his row unbound the same session is answered false, so the answer is the
// binding's and not the token's alone. A second account, made by the test with the admin key and signed in with its own
// password, is answered false. At all six writing doors the same account is refused before the
// arguments are judged. The anon key, and no bearer at all, are refused at the schema (the data API says 401 for
// its anonymous role). All seven calls with the admin key stop at the schema too (403), despite its power to pass row security
// (MEASURED.md §B). His token cannot expire within a case — the service issues them for an hour (`jwt_expiry` 3600,
// since piece 16's audit: no door looks at the session behind a token, so a token is believed until it expires) — so
// his own claims, their two times moved an hour into the past, are signed with the platform's signing secret (the
// bench's public one, SPEC §2 decision 9; that such a token is believed while it lives is OPEN, open-on-the-bench.ts):
// the API refuses it as expired. His claims, unexpired, signed with a secret no platform holds, are refused by the API.

const THE_DOOR = "/rest/v1/rpc/fn_is_ceo";
const asking = (bearer: Key | Token | "none", apikey: Key | "none" = "the anon key"): Request => ({ method: "POST", path: THE_DOOR, apikey, bearer, body: {} });

const TRUE = "200 true";
const FALSE = "200 false";
const INVALID = [
  "400 22023 os.memory_decide: give a proposal, an answer and a reason for a refusal",
  "400 22023 os.ruling_write: give a key and base, with words, reach and refusal choice unless withdrawing",
  "400 22023 os.screen_decide: name a question and give an answer with words for a refusal",
  "400 22023 os.choice_decide: name a question and pick a version or say why none",
  "400 22023 os.verdict_write: name a request and version with words and an optional level",
  "400 22023 os.action_decide: name an exact request and give words for a refusal",
];
const REFUSED = [
  "403 42501 os.memory_decide: only the CEO may decide",
  "403 42501 os.ruling_write: only the CEO may write a ruling",
  "403 42501 os.screen_decide: only the CEO may answer",
  "403 42501 os.choice_decide: only the CEO may answer",
  "403 42501 os.verdict_write: only the CEO may give a verdict",
  "403 42501 os.action_decide: only the CEO may answer",
];

const writingAs = (bearer: Token) => Promise.all(writeProbes.map(probe => say(probe({ bearer }))));
const ANONYMOUS_AT_THE_SCHEMA = "401 42501 permission denied for schema os";
const ADMIN_AT_THE_SCHEMA = "403 42501 permission denied for schema os";
const EXPIRED = "401 PGRST303 JWT expired";
const NOBODYS_SECRET = "401 PGRST301 No suitable key or wrong key type";

/** The same credentials and headers meet the same refusal before any function runs. */
async function expectAllRefused(requests: Request[], refusals: string[]): Promise<void> {
  for (const calls of [requests, ...writeProbes.map(probe => requests.map(probe))]) {
    expect(await Promise.all(calls.map(say)), calls[0]?.path).toEqual(refusals);
  }
}

/** The sign-in the CEO's row holds now, as the owner reads it. */
const theCeosSignIn = async (): Promise<string | null> => rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS)?.sign_in ?? null;

export function theDoorOverHttp(aCase: Step): void {
  aCase(`T1.4 he — a session of his own password — gets ${TRUE} from os.fn_is_ceo() and 400 22023 for a missing proposal, key, question or request at memory_decide, ruling_write, screen_decide, choice_decide, verdict_write and action_decide. While unbound he gets ${FALSE} and 403 42501. Bound again, ${TRUE} and 400 22023`, LOOK_MS, async () => {
    const his = await hisSession();
    const bound = await theCeosSignIn();
    expect(claimsOf(his).sub, "his session is the sign-in his row holds").toBe(bound);
    expect(await say(asking(his))).toBe(TRUE);
    expect(await writingAs(his)).toEqual(INVALID);
    try {
      await theOwnerSays("update os.principals set sign_in = null where id = $1::pg_catalog.uuid", [THE_CEOS]);
      expect(await say(asking(his)), "his session while his row is unbound").toBe(FALSE);
      expect(await writingAs(his)).toEqual(REFUSED);
    } finally {
      await theOwnerSays("update os.principals set sign_in = $1::pg_catalog.uuid where id = $2::pg_catalog.uuid", [bound, THE_CEOS]);
    }
    expect(await theCeosSignIn()).toBe(bound);
    expect(await say(asking(his))).toBe(TRUE);
    expect(await writingAs(his)).toEqual(INVALID);
  });

  aCase(`T1.4 a second account — made by the test with the admin key, signed in with its own password: a session of the platform's whose sign-in is its own — gets ${FALSE} from os.fn_is_ceo() and 403 42501 at memory_decide, ruling_write, screen_decide, choice_decide, verdict_write and action_decide before validation, then the account is removed`, LOOK_MS, async () => {
    const second = await anAccountMade("second");
    try {
      const session = await signedIn(second);
      expect(claimsOf(session).sub, "the second account's session is its own").toBe(second.id);
      expect(await say(asking(session))).toBe(FALSE);
      expect(await writingAs(session)).toEqual(REFUSED);
    } finally {
      expect(await theAccountRemoved(second.id)).toMatch(/^200 /);
    }
  });

  aCase(`T1.4 the public key and no bearer are refused at the schema for fn_is_ceo, memory_decide, ruling_write, screen_decide, choice_decide, verdict_write and action_decide — the anon key as bearer; no bearer, the anon key as apikey; no bearer and no key; the publishable key as apikey alone: each ${ANONYMOUS_AT_THE_SCHEMA}`, LOOK_MS, async () => {
    const requests = [asking("the anon key"), asking("none"), asking("none", "none"), asking("none", "the publishable key")];
    await expectAllRefused(requests, [ANONYMOUS_AT_THE_SCHEMA, ANONYMOUS_AT_THE_SCHEMA, ANONYMOUS_AT_THE_SCHEMA, ANONYMOUS_AT_THE_SCHEMA]);
  });

  aCase(`T1.4 the admin key is refused at the schema for fn_is_ceo, memory_decide, ruling_write, screen_decide, choice_decide, verdict_write and action_decide — the service key as bearer, with the anon key as apikey and with itself; the secret key as apikey alone: each ${ADMIN_AT_THE_SCHEMA}`, LOOK_MS, async () => {
    const requests = [asking("the service key"), asking("the service key", "the service key"), asking("none", "the secret key")];
    await expectAllRefused(requests, [ADMIN_AT_THE_SCHEMA, ADMIN_AT_THE_SCHEMA, ADMIN_AT_THE_SCHEMA]);
  });

  aCase(`T1.4 an expired token of his — his own session's claims, issued and expired an hour and two ago, signed with the platform's secret — is refused by the API on all seven calls: ${EXPIRED}; his claims unexpired, signed with a secret no platform holds: ${NOBODYS_SECRET}`, LOOK_MS, async () => {
    const claims = claimsOf(await hisSession());
    const now = Math.floor(Date.now() / 1000);
    const expired = signed({ ...claims, iat: now - 7_200, exp: now - 3_600 }, thePlatform().signingSecret);
    const ofNobody = signed({ ...claims, iat: now, exp: now + 600 }, aSecretOfNobodys());
    const requests = [asking(expired), asking(ofNobody)];
    await expectAllRefused(requests, [EXPIRED, NOBODYS_SECRET]);
  });
}
