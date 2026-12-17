// What the data API serves when the chain's schema setting does not stand (piece 16's audit, Sol and Astra (b): "when
// the API's schema setting is lost, public and graphql_public come back" — SPEC §7 had said only that os stops being
// served). The bench's fix (foundation/bench/supabase/config.toml, the lead's): the list the API falls back to — the
// config file's, read when the stack starts — is `graphql_public` alone, which serves the platform's GraphQL
// placeholder and nothing else, and the requests' search path no longer holds `public`. It is the list before the
// chain has run, and the list after `authenticator`'s pgrst.db_schemas is reset and the API told to reload. Spelled as
// the bench's own stack answered on 2026-12-09 (postgrest v14.14), for the anon key and for a signed-in client alike.
import { writeProbes } from "./the-decision.ts";
import { asked, hintOf, say, spelled, type Request } from "./the-platform.ts";

/** The profiles the fallback does not serve: the platform's default one, the chain's, and two of the platform's own. */
export const NOT_SERVED = ["public", "os", "extensions", "auth"] as const;
export const notServed = (profile: string): string => `406 PGRST106 Invalid schema: ${profile}`;
/** The data API's hint beside each refusal: the one schema it serves. */
export const ONLY_THE_PLACEHOLDERS = "Only the following schemas are exposed: graphql_public";
/** The API's own description of what it serves: its root and the placeholder's one function. */
export const THE_PLACEHOLDERS_PATHS = ["/", "/rpc/graphql"];
/** What the placeholder answers any query: the extension it stands for is not there. */
export const THE_PLACEHOLDER_SAYS = "200 pg_graphql extension is not enabled.";
/** His door asked with no profile: looked for in the one schema served, and not found there. */
export const HIS_DOOR_NOT_FOUND = "404 PGRST202 Could not find the function graphql_public.fn_is_ceo without parameters in the schema cache";

/** Who asks: the public key alone, or a signed-in client's bearer beside it. */
export type Asker = Pick<Request, "apikey" | "bearer">;

/** What the API serves to `who`, every answer spelled — the same shape for any list it serves. */
export type Served = { profiles: string[]; hints: (string | undefined)[]; paths: string[]; placeholder: string; door: string };

/** The fallback as written above: each profile refused to a read and to all four calls, the hint, the two paths, the placeholder's answer, his door not found. */
export const THE_FALLBACK: Served = {
  profiles: NOT_SERVED.flatMap((profile) => [notServed(profile), notServed(profile), notServed(profile), notServed(profile), notServed(profile)]),
  hints: NOT_SERVED.flatMap(() => [ONLY_THE_PLACEHOLDERS, ONLY_THE_PLACEHOLDERS, ONLY_THE_PLACEHOLDERS, ONLY_THE_PLACEHOLDERS, ONLY_THE_PLACEHOLDERS]),
  paths: THE_PLACEHOLDERS_PATHS,
  placeholder: THE_PLACEHOLDER_SAYS,
  door: HIS_DOOR_NOT_FOUND,
};

/** The placeholder's answer spelled: its status and the words of each error it gives, or the answer as `spelled` says it. */
async function thePlaceholderSays(who: Asker): Promise<string> {
  const answer = await asked({ method: "POST", path: "/rest/v1/rpc/graphql", ...who, body: { query: "{ __typename }" } });
  const errors = (answer.body as { errors?: unknown } | null)?.errors;
  if (!Array.isArray(errors)) return spelled(answer);
  return `${answer.status} ${errors.map((error) => String((error as { message?: unknown }).message)).join("; ")}`;
}

/** What the API serves `who` now: each profile asked to read (Accept-Profile) and to call all four functions (Content-Profile), its description, the placeholder, his door. */
export async function whatTheApiServes(who: Asker): Promise<Served> {
  const asks: Request[] = NOT_SERVED.flatMap((profile): Request[] => [
    { method: "GET", path: "/rest/v1/principals?select=*", ...who, headers: { "Accept-Profile": profile } },
    { method: "POST", path: "/rest/v1/rpc/fn_is_ceo", ...who, body: {}, headers: { "Content-Profile": profile } },
    ...writeProbes.map(probe => probe({ ...who, headers: { "Content-Profile": profile } })),
  ]);
  const answers = await Promise.all(asks.map(asked));
  const description = await asked({ method: "GET", path: "/rest/v1/", ...who });
  return {
    profiles: answers.map(spelled),
    hints: answers.map(hintOf),
    paths: Object.keys((description.body as { paths?: Record<string, unknown> } | null)?.paths ?? {}).sort(),
    placeholder: await thePlaceholderSays(who),
    door: await say({ method: "POST", path: "/rest/v1/rpc/fn_is_ceo", ...who, body: {} }),
  };
}

/**
 * Waits FOR the API to answer `request` with `wanted` — asked every tenth of a second, `withinMs` at most. Answers what
 * it said last and how long the wait took; the caller's expectation names what was waited for.
 */
export async function untilTheApiSays(request: Request, wanted: string, withinMs: number): Promise<{ said: string; afterMs: number }> {
  const began = performance.now();
  let said = await say(request).catch(() => "no answer");
  while (said !== wanted && performance.now() - began < withinMs) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    said = await say(request).catch(() => "no answer");
  }
  return { said, afterMs: performance.now() - began };
}
