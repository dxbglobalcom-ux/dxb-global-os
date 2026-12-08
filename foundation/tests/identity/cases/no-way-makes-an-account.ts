import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { aPasswordDrawnNow, accountsUnder, anAddress, asked, hisSession, say, theAccounts, type Request } from "../fixtures/the-platform.ts";

// Piece 16's SPEC §5 T1.1 (MEASURED.md §A's table): every way the platform's sign-in service offers over HTTP to come
// to an account — each its own case, its answer spelled whole: the status, the service's own code and its words, as
// the service gave them on the bench's own stack with sign-up closed (settled 2026-12-08, gotrue v2.192.0; two answers
// differ from MEASURED.md's table, which was read with sign-up open: the phone sign-up now meets the closed sign-up
// first, and the anonymous sign-up still meets its own closed provider). Each case asks the accounts the service holds
// before and after it and under every address it used: a way refused in words but making an account is red. The
// invitation and the admin API are the install's road (the-install-road.ts); a token signed with the platform's secret
// makes no account and is held as OPEN (open-on-the-bench.ts). The last case says, after them all, that the service
// holds exactly the accounts it held when the set-up ended, and what its own settings say.

/** The service's answers, word for word. */
const SIGN_UP_CLOSED = "422 signup_disabled Signups not allowed for this instance";
const OTP_FOR_NOBODY = "422 otp_disabled Signups not allowed for otp";
const ANONYMOUS_CLOSED = "422 anonymous_provider_disabled Anonymous sign-ins are disabled";
const PHONE_PROVIDER_CLOSED = "400 phone_provider_disabled Unsupported phone provider";
const OAUTH_CLOSED = "400 validation_failed Unsupported provider: provider is not enabled";
const ID_TOKEN_CLOSED = '400 provider_disabled Provider (issuer "https://accounts.google.com") is not enabled';
const SSO_CLOSED = "404 saml_provider_disabled SAML 2.0 is disabled";
const WEB3_CLOSED = "422 web3_provider_disabled Web3 provider is disabled";
const PASSKEYS_CLOSED = "404 passkey_disabled Passkeys are disabled";
const LINKING_CLOSED = "404 manual_linking_disabled Manual linking is disabled";
const OAUTH_SERVER_CLOSED = "404 feature_disabled OAuth server is disabled";
/** What the service answers a path it has no route for: the instrument that tells a closed route from a missing one. */
const NO_SUCH_ROUTE = "404 404 page not found";
/** What it answers a recovery or a resend, whoever the address is: nothing. */
const NOTHING_SAID = "200 {}";

/** A number no account holds, in the two forms the service may keep it in. */
const A_PHONE = "+15555550123";

/** `asks` runs between two readings of the accounts the service holds: equal means none made, none removed. Answers what it answered. */
async function noAccountMadeBy<T>(asks: () => Promise<T>, addresses: readonly string[] = []): Promise<T> {
  const before = await theAccounts();
  const answered = await asks();
  expect(await theAccounts(), "the accounts the sign-in service holds, before and after").toEqual(before);
  for (const address of addresses) expect(await accountsUnder(address), "the accounts under an address the case asked with").toEqual([]);
  return answered;
}

const sayingEach = (requests: readonly Request[]): Promise<string[]> => Promise.all(requests.map(say));

const PASSKEY_PATHS: readonly (readonly ["GET" | "POST", string])[] = [
  ["POST", "/auth/v1/passkeys/registration/options"],
  ["POST", "/auth/v1/passkeys/registration/verify"],
  ["POST", "/auth/v1/passkeys/authentication/options"],
  ["POST", "/auth/v1/passkeys/authentication/verify"],
  ["POST", "/auth/v1/passkeys"],
  ["GET", "/auth/v1/passkeys"],
];

export function noWayMakesAnAccount(aCase: Step, accountsWhenTheSetUpEnded: () => readonly string[]): void {
  aCase(`T1.1 e-mail sign-up with the public key — the anon key, and its new publishable form, as apikey — is refused: ${SIGN_UP_CLOSED}; no account stands under either address, the accounts as they were`, LOOK_MS, async () => {
    const [byAnon, byPublishable] = [anAddress("sign-up-anon"), anAddress("sign-up-publishable")];
    const password = aPasswordDrawnNow();
    const answers = await noAccountMadeBy(
      () =>
        sayingEach([
          { method: "POST", path: "/auth/v1/signup", apikey: "the anon key", body: { email: byAnon, password } },
          { method: "POST", path: "/auth/v1/signup", apikey: "the publishable key", body: { email: byPublishable, password } },
        ]),
      [byAnon, byPublishable],
    );
    expect(answers).toEqual([SIGN_UP_CLOSED, SIGN_UP_CLOSED]);
  });

  aCase(`T1.1 e-mail sign-up with no key at all — no apikey, no bearer: the gateway checks none (MEASURED.md §A.1) — is refused: ${SIGN_UP_CLOSED}; no account under the address`, LOOK_MS, async () => {
    const address = anAddress("sign-up-no-key");
    const answer = await noAccountMadeBy(() => say({ method: "POST", path: "/auth/v1/signup", apikey: "none", body: { email: address, password: aPasswordDrawnNow() } }), [address]);
    expect(answer).toBe(SIGN_UP_CLOSED);
  });

  aCase(`T1.1 the one-time code that would make the account (/otp, create_user true) is refused: ${SIGN_UP_CLOSED}; asked not to make one, for an address nobody holds: ${OTP_FOR_NOBODY}; no account under either address`, LOOK_MS, async () => {
    const [creating, notCreating] = [anAddress("otp"), anAddress("otp-not-creating")];
    const answers = await noAccountMadeBy(
      () =>
        sayingEach([
          { method: "POST", path: "/auth/v1/otp", body: { email: creating, create_user: true } },
          { method: "POST", path: "/auth/v1/otp", body: { email: notCreating, create_user: false } },
        ]),
      [creating, notCreating],
    );
    expect(answers).toEqual([SIGN_UP_CLOSED, OTP_FOR_NOBODY]);
  });

  aCase(`T1.1 the magic link (/magiclink) for an address nobody holds is refused: ${SIGN_UP_CLOSED}; no account under it`, LOOK_MS, async () => {
    const address = anAddress("magic-link");
    expect(await noAccountMadeBy(() => say({ method: "POST", path: "/auth/v1/magiclink", body: { email: address } }), [address])).toBe(SIGN_UP_CLOSED);
  });

  aCase(`T1.1 an anonymous sign-up (/signup with nothing) is refused: ${ANONYMOUS_CLOSED}; no anonymous account stands`, LOOK_MS, async () => {
    expect(await noAccountMadeBy(() => say({ method: "POST", path: "/auth/v1/signup", body: {} }))).toBe(ANONYMOUS_CLOSED);
    expect(await onTheInstance((installer) => columnOf(installer, "select id::text from auth.users where is_anonymous"))).toEqual([]);
  });

  aCase(`T1.1 a phone sign-up (/signup with a number and a password) is refused: ${SIGN_UP_CLOSED}; a code to a number (/otp): ${PHONE_PROVIDER_CLOSED}; no account holds the number, in either form`, LOOK_MS, async () => {
    const answers = await noAccountMadeBy(() =>
      sayingEach([
        { method: "POST", path: "/auth/v1/signup", body: { phone: A_PHONE, password: aPasswordDrawnNow() } },
        { method: "POST", path: "/auth/v1/otp", body: { phone: A_PHONE } },
      ]),
    );
    expect(answers).toEqual([SIGN_UP_CLOSED, PHONE_PROVIDER_CLOSED]);
    expect(await onTheInstance((installer) => columnOf(installer, "select id::text from auth.users where phone in ($1, $2)", [A_PHONE, A_PHONE.slice(1)]))).toEqual([]);
  });

  aCase(`T1.1 OAuth (/authorize with a provider) is refused: ${OAUTH_CLOSED}`, LOOK_MS, async () => {
    expect(await noAccountMadeBy(() => say({ method: "GET", path: "/auth/v1/authorize?provider=github" }))).toBe(OAUTH_CLOSED);
  });

  aCase(`T1.1 the id-token grant (/token, grant_type id_token, a provider's token) is refused: ${ID_TOKEN_CLOSED}`, LOOK_MS, async () => {
    const body = { provider: "google", id_token: "not.a.real-token" };
    expect(await noAccountMadeBy(() => say({ method: "POST", path: "/auth/v1/token?grant_type=id_token", body }))).toBe(ID_TOKEN_CLOSED);
  });

  aCase(`T1.1 SSO (/sso for a domain) is refused: ${SSO_CLOSED}`, LOOK_MS, async () => {
    expect(await noAccountMadeBy(() => say({ method: "POST", path: "/auth/v1/sso", body: { domain: "example.test" } }))).toBe(SSO_CLOSED);
  });

  aCase(`T1.1 web3 (/token, grant_type web3) is refused on both chains: ${WEB3_CLOSED}`, LOOK_MS, async () => {
    const asking = (chain: string): Request => ({ method: "POST", path: "/auth/v1/token?grant_type=web3", body: { chain, message: "a message", signature: "a signature" } });
    expect(await noAccountMadeBy(() => sayingEach([asking("solana"), asking("ethereum")]))).toEqual([WEB3_CLOSED, WEB3_CLOSED]);
  });

  aCase(`T1.1 passkeys are refused on each of their routes — registration and authentication, options and verify, and /passkeys both ways: ${PASSKEYS_CLOSED} — the route's own refusal: a path that is no route is answered "${NO_SUCH_ROUTE}"`, LOOK_MS, async () => {
    const answers = await noAccountMadeBy(() => sayingEach(PASSKEY_PATHS.map(([method, path]) => ({ method, path, ...(method === "POST" ? { body: {} } : {}) }))));
    expect(answers).toEqual(PASSKEY_PATHS.map(() => PASSKEYS_CLOSED));
    expect(await say({ method: "POST", path: "/auth/v1/no-such-route-of-identity", body: {} })).toBe(NO_SUCH_ROUTE);
  });

  aCase(`T1.1 manual linking — he, signed in, asks to link an identity of a provider to his account — is refused: ${LINKING_CLOSED}`, LOOK_MS, async () => {
    const his = await hisSession();
    const path = "/auth/v1/user/identities/authorize?provider=github&skip_http_redirect=true";
    expect(await noAccountMadeBy(() => say({ method: "GET", path, bearer: his }))).toBe(LINKING_CLOSED);
  });

  aCase(`T1.1 the OAuth server's client registration (/oauth/clients/register) is refused: ${OAUTH_SERVER_CLOSED}`, LOOK_MS, async () => {
    const body = { client_name: "identity", redirect_uris: ["https://example.test/back"] };
    expect(await noAccountMadeBy(() => say({ method: "POST", path: "/auth/v1/oauth/clients/register", body }))).toBe(OAUTH_SERVER_CLOSED);
  });

  aCase(`T1.1 recovery for an address nobody holds (/recover) is answered ${NOTHING_SAID} and makes no account — nor does a resend of a sign-up's mail to such an address (/resend); no account under either address`, LOOK_MS, async () => {
    const [recovered, resent] = [anAddress("recover"), anAddress("resend")];
    const answers = await noAccountMadeBy(
      () =>
        sayingEach([
          { method: "POST", path: "/auth/v1/recover", body: { email: recovered } },
          { method: "POST", path: "/auth/v1/resend", body: { type: "signup", email: resent } },
        ]),
      [recovered, resent],
    );
    expect(answers).toEqual([NOTHING_SAID, NOTHING_SAID]);
  });

  aCase("T1.1 after every way above, the sign-in service holds exactly the accounts it held when the set-up ended — his alone — and its own settings say sign-up is disabled: disable_signup true; of its external providers only email is on; SAML and passkeys off", LOOK_MS, async () => {
    const atTheStart = accountsWhenTheSetUpEnded();
    expect(atTheStart, "the accounts when the set-up ended: his one").toHaveLength(1);
    expect(await theAccounts()).toEqual(atTheStart);
    const settings = await asked({ method: "GET", path: "/auth/v1/settings" });
    expect(settings.status).toBe(200);
    const said = settings.body as { disable_signup?: unknown; external?: Record<string, unknown>; saml_enabled?: unknown; passkeys_enabled?: unknown };
    expect({ disable_signup: said.disable_signup, saml_enabled: said.saml_enabled, passkeys_enabled: said.passkeys_enabled }).toEqual({ disable_signup: true, saml_enabled: false, passkeys_enabled: false });
    expect(Object.entries(said.external ?? {}).filter(([, on]) => on !== false).map(([provider]) => provider)).toEqual(["email"]);
  });
}
