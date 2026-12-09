import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asked, hisSession, hisSignIn, say, spelled, type Key, type Request } from "../fixtures/the-platform.ts";

// Piece 16's audit, Fable A1: "the e-mail provider stays on for his password, and with it the one-time code and
// recovery for an existing address — a 6-digit code that lives an hour, guessed at /auth/v1/verify by any client with
// the public key or none, is a real session of his". The bench's fix (foundation/bench/supabase/config.toml, the
// lead's): a send-mail hook that refuses every mail — a function of PostgreSQL's own that cannot take what the service
// sends it — so the service's own transaction fails and nothing is kept: each road to a code for HIS address is
// answered 500, and his account holds no code, no time of a sending, no one-time token. A wrong code is refused at
// /verify; his password still signs him in. Spelled as the bench's own stack answered on 2026-12-09 (gotrue v2.192.0).

/** The hook's refusal, word for word: the service ran the hook and it failed. */
const THE_HOOK_REFUSES = "500 unexpected_failure Error running hook URI: pg-functions://postgres/pg_catalog/jsonb_array_length";
/** What /verify answers a code nobody was given. */
const NO_SUCH_CODE = "403 otp_expired Token has expired or is invalid";
/** A code of the length the bench's service gives (otp_length 10) that it never gave. */
const A_WRONG_CODE = "0123456789";

/** What his account holds of a code, read by the installer — said as booleans and a count, never a value. */
const HIS_CODES = `
select (u.recovery_token = '') as recovery_token_empty, (u.recovery_sent_at is null) as recovery_sent_at_null,
       (u.confirmation_token = '') as confirmation_token_empty, (u.reauthentication_token = '') as reauthentication_token_empty,
       (select count(*) from auth.one_time_tokens t where t.user_id = u.id)::int as one_time_tokens
  from auth.users u where lower(u.email) = lower($1)`;
const NOTHING_KEPT = { recovery_token_empty: true, recovery_sent_at_null: true, confirmation_token_empty: true, reauthentication_token_empty: true, one_time_tokens: 0 };

const whatHisAccountKeeps = async (): Promise<unknown[]> => {
  const { email } = await hisSignIn();
  return onTheInstance(async (installer) => (await installer.query(HIS_CODES, [email])).rows);
};

/** The public key as a page sends it, and no key at all — the gateway checks none (MEASURED.md §A.1). */
const THE_TWO_WAYS: readonly (Key | "none")[] = ["the anon key", "none"];

export function hisAddressTakesNoCode(aCase: Step): void {
  aCase(`T1.1 (piece 16's audit, Fable A1) no code is made for HIS address: with the anon key and with no key, the one-time code (/otp, create_user false and by default), the magic link (/magiclink) and recovery (/recover) — and, he signed in, a re-authentication code (GET /reauthenticate) — are each refused by the mail hook: ${THE_HOOK_REFUSES}; his account keeps nothing — read by the installer before and after: recovery_token empty, recovery_sent_at null, confirmation_token and reauthentication_token empty, no row of his in auth.one_time_tokens`, LOOK_MS, async () => {
    const { email } = await hisSignIn();
    expect(await whatHisAccountKeeps(), "before").toEqual([NOTHING_KEPT]);
    const roads = THE_TWO_WAYS.flatMap((apikey): Request[] => [
      { method: "POST", path: "/auth/v1/otp", apikey, body: { email, create_user: false } },
      { method: "POST", path: "/auth/v1/otp", apikey, body: { email } },
      { method: "POST", path: "/auth/v1/magiclink", apikey, body: { email } },
      { method: "POST", path: "/auth/v1/recover", apikey, body: { email } },
    ]);
    const answers: string[] = [];
    for (const road of roads) answers.push(await say(road));
    answers.push(await say({ method: "GET", path: "/auth/v1/reauthenticate", bearer: await hisSession() }));
    expect(answers).toEqual([...roads.map(() => THE_HOOK_REFUSES), THE_HOOK_REFUSES]);
    expect(await whatHisAccountKeeps(), "after").toEqual([NOTHING_KEPT]);
  });

  aCase(`T1.1 (piece 16's audit, Fable A1) a code guessed for HIS address is refused at /verify — a wrong code of the service's length, as an e-mail code, a magic link's and a recovery's, with the anon key and with no key: each ${NO_SUCH_CODE}; his own password still signs him in — the password grant answered 200, a session`, LOOK_MS, async () => {
    const his = await hisSignIn();
    const guesses = THE_TWO_WAYS.flatMap((apikey): Request[] =>
      ["email", "magiclink", "recovery"].map((type) => ({ method: "POST", path: "/auth/v1/verify", apikey, body: { type, email: his.email, token: A_WRONG_CODE } })),
    );
    const answers: string[] = [];
    for (const guess of guesses) answers.push(await say(guess));
    expect(answers).toEqual(guesses.map(() => NO_SUCH_CODE));
    expect(spelled(await asked({ method: "POST", path: "/auth/v1/token?grant_type=password", body: { email: his.email, password: his.password } }))).toBe("200 (a session)");
  });
}
