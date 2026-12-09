import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { THE_CEOS, rowsAlone, thePrincipals } from "../../principals/fixtures/the-principals.ts";
import { aPasswordDrawnNow, accountsUnder, anAddress, asked, claimsOf, hisSignIn, say, signedIn, spelled, theAccountRemoved, theAccounts, type Key, type Request } from "../fixtures/the-platform.ts";

// Piece 16's SPEC §5 T1.2 (§1: "what still makes an account is the platform's admin key and the installer's own login —
// the install step's road"; MEASURED.md §A rows A5, A6). The sign-in service's admin API makes an account three ways —
// create, invite, and a sign-up link — and with sign-up closed it is the one road over HTTP. The public key, in either
// of its forms, is refused each of the three, and so is a request with no bearer; the admin key is answered each, and
// the account each made is then removed by the same key. His own sign-in — e-mail and password, which `[auth.email]
// enable_signup = true` (foundation/bench/supabase/config.toml) keeps on — still works, and its session is the account
// bound to his row. Since piece 16's audit (Fable A1) the bench's mail hook refuses every mail: the admin key's
// invitation, which sends one, is refused with it and makes no account; create and the sign-up link send none.

const NOT_THE_ADMIN = "403 not_admin User not allowed";
/** The bench's mail hook refusing the invitation's mail (config.toml, `[auth.hook.send_email]`), word for word. */
const THE_HOOK_REFUSES = "500 unexpected_failure Error running hook URI: pg-functions://postgres/pg_catalog/jsonb_array_length";
const NO_BEARER = "401 no_authorization This endpoint requires a valid Bearer token";

/** The three ways the admin API makes an account, each for its own address. */
const theThreeWays = (address: (way: string) => string): Request[] => [
  { method: "POST", path: "/auth/v1/admin/users", body: { email: address("create"), password: aPasswordDrawnNow(), email_confirm: true } },
  { method: "POST", path: "/auth/v1/invite", body: { email: address("invite") } },
  { method: "POST", path: "/auth/v1/admin/generate_link", body: { type: "signup", email: address("link"), password: aPasswordDrawnNow() } },
];

const addressOf = (request: Request): string => String((request.body as { email: string }).email);
const under = (key: Key | "none"): Pick<Request, "apikey" | "bearer"> => (key === "none" ? { apikey: "the anon key", bearer: "none" } : { apikey: key, bearer: key });

export function theInstallRoad(aCase: Step): void {
  aCase(`T1.2 the public key is refused the admin API's three ways to an account — create, invite, a sign-up link: as bearer, the anon key and its publishable form are each answered ${NOT_THE_ADMIN}; with no bearer each is answered ${NO_BEARER}; no account stands under any of the nine addresses, the accounts as they were`, LOOK_MS, async () => {
    const before = await theAccounts();
    const asks = (["the anon key", "the publishable key", "none"] as const).map((key) => ({ key, requests: theThreeWays((way) => anAddress(`admin-${way}`)) }));
    const answers: Record<string, string[]> = {};
    for (const { key, requests } of asks) answers[key] = await Promise.all(requests.map((request) => say({ ...request, ...under(key) })));
    expect(answers).toEqual({ "the anon key": [NOT_THE_ADMIN, NOT_THE_ADMIN, NOT_THE_ADMIN], "the publishable key": [NOT_THE_ADMIN, NOT_THE_ADMIN, NOT_THE_ADMIN], none: [NO_BEARER, NO_BEARER, NO_BEARER] });
    for (const { requests } of asks) for (const request of requests) expect(await accountsUnder(addressOf(request)), addressOf(request)).toEqual([]);
    expect(await theAccounts()).toEqual(before);
  });

  aCase(`T1.2 the admin key is answered where no mail is sent — create and a sign-up link: 200, one account under each address (the created one confirmed); its invitation, which sends a mail, is refused by the bench's mail hook — ${THE_HOOK_REFUSES} — and no account stands under its address; each account made is then removed by the same key, answered 200, and the accounts are again as they were`, LOOK_MS, async () => {
    const before = await theAccounts();
    const requests = theThreeWays((way) => anAddress(`by-the-admin-key-${way}`));
    try {
      const answers = await Promise.all(requests.map((request) => asked({ ...request, apikey: "the service key", bearer: "the service key" })));
      expect(answers.map(spelled).map((said, at) => (at === 1 ? said : said.split(" ")[0]))).toEqual(["200", THE_HOOK_REFUSES, "200"]);
      expect(await Promise.all(requests.map((request) => accountsUnder(addressOf(request)).then((made) => made.length)))).toEqual([1, 0, 1]);
      const [created] = answers.map(({ body }) => body as { email_confirmed_at?: unknown });
      expect(typeof created?.email_confirmed_at, "the created account is confirmed").toBe("string");
    } finally {
      // Whatever the case saw, every account standing under one of its addresses is removed by the same key.
      const made = (await Promise.all(requests.map((request) => accountsUnder(addressOf(request))))).flat();
      const removed: string[] = [];
      for (const id of made) removed.push((await theAccountRemoved(id)).split(" ")[0] ?? "");
      expect(removed, "each removal's status").toEqual(made.map(() => "200"));
    }
    for (const request of requests) expect(await accountsUnder(addressOf(request)), addressOf(request)).toEqual([]);
    expect(await theAccounts()).toEqual(before);
  });

  aCase("T1.2 his own sign-in still works — his address and the password the bench keeps, by the password grant: a session, whose token says the sign-in bound to the CEO's row, the role authenticated, the audience authenticated, and his address", LOOK_MS, async () => {
    const his = await hisSignIn();
    const claims = claimsOf(await signedIn(his));
    const ceo = rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS);
    expect(typeof ceo?.sign_in, "the CEO's row is bound").toBe("string");
    expect({ sub: claims.sub, role: claims.role, aud: claims.aud }).toEqual({ sub: ceo?.sign_in, role: "authenticated", aud: "authenticated" });
    expect(claims.email === his.email, "the session's address is his").toBe(true);
  });
}
