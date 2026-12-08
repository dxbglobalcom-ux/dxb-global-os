// The platform's sign-in service as the bench reaches it (piece 16's SPEC §4): over the bench's own API, on the loopback
// address, with the two keys the platform's tool says the stack holds — the public key, which every page holds, and the
// admin key, which makes and removes accounts. No file of the bench's holds either (MEASURED §B): both are read from the
// tool's status when the step runs and kept in this process's memory only. The caller's environment steers no request:
// each goes out through an agent of its own, never the process's global one, which NODE_USE_ENV_PROXY hands to whatever
// proxy the caller names (measured 2026-12-08, Node 22.23.3: `fetch` and the global agent went to a planted proxy, an
// agent of the request's own did not). A refusal names a request by its method and path, and says a status and the
// service's error code at most — never a header, a body, a key, a token or a password. The answers relied on were
// measured on the bench's gotrue v2.192.0 the same day.
import { Agent, request } from "node:http";
import { join } from "node:path";
import { BENCH, benchDirectory } from "./bench.ts";
import { run } from "./run.ts";
import { isAnAccountsId } from "./the-ceos-file.ts";

/** The service, or the platform's tool, did not answer as it must: the message says how, and holds nothing secret. */
export class TheServiceRefused extends Error {
  name = "TheServiceRefused";
}

/** The stack's two keys, held in memory only. */
export type TheSignInService = { readonly publicKey: string; readonly adminKey: string };

/** The platform's tool is the package's own dependency, as the make runs it; it is not on PATH. */
const SUPABASE = join(benchDirectory, "node_modules/.bin/supabase");
/** The tool reads Docker and answers; not timed here — the bound is the tests' own room for a busy machine. */
const STATUS_MS = 30_000;
/** One request to the loopback API; not timed — the bound is room for a busy machine. */
const ASK_MS = 10_000;
/** The most of an answer that is read: the service's answers here are under a few kilobytes. */
const MOST_READ = 1024 * 1024;
const THE_API = `http://${BENCH.bind}:${BENCH.apiPort}`;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** A key or a token as a header carries it: visible ASCII and nothing else. */
const isAKey = (value: unknown): value is string => typeof value === "string" && /^[\x21-\x7e]+$/.test(value);

/** The text as a JSON object — or nothing when it is none. */
function asAnObject(text: string): Record<string, unknown> | undefined {
  try {
    const parsed: unknown = JSON.parse(text);
    return isObject(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The stack's two keys, from the platform's tool — `supabase status` of the bench's directory, run as the bench runs
 * every program: an argument array, PATH and HOME and nothing else of the caller's. Its answer must name the bench's own
 * API address. What it printed is never passed on, also when it fails: it holds the keys and the signing secret, and
 * everything but the two keys is dropped here.
 */
export async function theSignInService(): Promise<TheSignInService> {
  let printed: string;
  try {
    printed = await run(SUPABASE, ["status", "--workdir", benchDirectory, "-o", "json"], { timeoutMs: STATUS_MS });
  } catch {
    throw new TheServiceRefused("the platform's tool did not say the stack's status");
  }
  const said = asAnObject(printed);
  if (said === undefined) throw new TheServiceRefused("the platform's tool said a status that is no JSON object");
  if (said.API_URL !== THE_API) throw new TheServiceRefused(`the stack's status names an API address that is not the bench's ${THE_API}`);
  const { ANON_KEY: publicKey, SERVICE_ROLE_KEY: adminKey } = said;
  if (!isAKey(publicKey) || !isAKey(adminKey)) throw new TheServiceRefused("the stack's status names no public key or no admin key");
  return { publicKey, adminKey };
}

/** Whose word a request carries: the public key alone, as a page does; the admin key; or a session's token beside the public key. */
type Whose = "public" | "admin" | { session: string };

function headersOf(service: TheSignInService, whose: Whose): Record<string, string> {
  if (whose === "admin") return { apikey: service.adminKey, authorization: `Bearer ${service.adminKey}` };
  if (whose === "public") return { apikey: service.publicKey };
  return { apikey: service.publicKey, authorization: `Bearer ${whose.session}` };
}

/** What a request was answered: its status and text, and the request in words — its method and path. */
type Answered = { status: number; text: string; asked: string };

/**
 * One request to the bench's API, on the loopback address, through an agent of its own, bounded in time and in what it
 * reads. No answer in time, a connection that failed, an answer cut short or too long: TheServiceRefused.
 */
function ask(service: TheSignInService, method: "GET" | "POST" | "DELETE", path: string, whose: Whose, body?: unknown): Promise<Answered> {
  const asked = `${method} ${path}`;
  const sent = body === undefined ? undefined : JSON.stringify(body);
  const length = sent === undefined ? {} : { "content-type": "application/json", "content-length": String(Buffer.byteLength(sent)) };
  const agent = new Agent();
  const answered = new Promise<Answered>((resolve, reject) => {
    const refused = (how: string): void => reject(new TheServiceRefused(`${asked} ${how}`));
    try {
      const outgoing = request(
        { host: BENCH.bind, port: BENCH.apiPort, method, path, agent, headers: { ...headersOf(service, whose), ...length }, signal: AbortSignal.timeout(ASK_MS) },
        (answer) => {
          let text = "";
          answer.setEncoding("utf8");
          answer.on("data", (chunk: string) => {
            text += chunk;
            if (text.length <= MOST_READ) return;
            refused(`was answered more than ${MOST_READ} characters`);
            answer.destroy();
          });
          answer.on("error", () => undefined);
          answer.on("close", () => (answer.complete ? resolve({ status: answer.statusCode ?? 0, text, asked }) : refused("was answered in part")));
        },
      );
      outgoing.on("error", () => refused(`was given no answer within ${ASK_MS} ms, or its connection failed`));
      outgoing.end(sent);
    } catch {
      refused("could not be sent");
    }
  });
  return answered.finally(() => agent.destroy());
}

/** The service's own error code of an answer — the `error_code` of its JSON — when it is one word of that kind. */
function errorCodeOf(answered: Answered): string | undefined {
  const code = asAnObject(answered.text)?.error_code;
  return typeof code === "string" && /^[a-z0-9_]{1,64}$/.test(code) ? code : undefined;
}

/** The answer came with `status` — or TheServiceRefused, with the status it came with and the service's error code. */
function assertAnswered(answered: Answered, status: number): void {
  if (answered.status === status) return;
  const code = errorCodeOf(answered);
  throw new TheServiceRefused(`${answered.asked} was answered HTTP ${answered.status}${code === undefined ? "" : ` ${code}`}, not ${status}`);
}

/** The answer's JSON object, when it came with `status` and is one. */
function objectOf(answered: Answered, status: number): Record<string, unknown> {
  assertAnswered(answered, status);
  const object = asAnObject(answered.text);
  if (object === undefined) throw new TheServiceRefused(`${answered.asked} was answered HTTP ${status} with no JSON object`);
  return object;
}

/** Whether the service's own settings say sign-up is disabled: `GET /auth/v1/settings` → `disable_signup` (MEASURED §A). */
export async function signUpIsDisabled(service: TheSignInService): Promise<boolean> {
  const settings = objectOf(await ask(service, "GET", "/auth/v1/settings", "public"), 200);
  if (typeof settings.disable_signup !== "boolean") throw new TheServiceRefused("GET /auth/v1/settings said no disable_signup");
  return settings.disable_signup;
}

/**
 * One account made with the admin key — the address, the password, the address confirmed at once — and its id. The
 * service must answer the account asked for: an id, the same address, a time it was confirmed.
 */
export async function makeAnAccount(service: TheSignInService, email: string, password: string): Promise<string> {
  const made = objectOf(await ask(service, "POST", "/auth/v1/admin/users", "admin", { email, password, email_confirm: true }), 200);
  if (!isAnAccountsId(made.id) || made.email !== email || typeof made.email_confirmed_at !== "string") {
    throw new TheServiceRefused("POST /auth/v1/admin/users answered an account that is not the one asked for");
  }
  return made.id;
}

/** The account of `id` removed with the admin key. */
export async function removeAnAccount(service: TheSignInService, id: string): Promise<void> {
  if (!isAnAccountsId(id)) throw new TheServiceRefused("an account is removed by an account's id, and this is none");
  assertAnswered(await ask(service, "DELETE", `/auth/v1/admin/users/${id}`, "admin"), 200);
}

/** An address and its password: what a password sign-in is asked with. */
export type Credentials = { readonly email: string; readonly password: string };

/**
 * Whether the credentials sign in as he signs in — the password grant, with the public key: true when they do, as the
 * account of `id`; false when the service answers them invalid. The session it gave is signed out at once (scope
 * local), so that a proof leaves no session and no refresh token behind; its token is held for that one request.
 */
export async function signsIn(service: TheSignInService, { email, password }: Credentials, id: string): Promise<boolean> {
  const answered = await ask(service, "POST", "/auth/v1/token?grant_type=password", "public", { email, password });
  if (answered.status === 400 && errorCodeOf(answered) === "invalid_credentials") return false;
  const { access_token: session, user } = objectOf(answered, 200);
  if (!isAKey(session)) throw new TheServiceRefused(`${answered.asked} answered a session with no access token`);
  assertAnswered(await ask(service, "POST", "/auth/v1/logout?scope=local", { session }), 204);
  if (!isObject(user) || user.id !== id) throw new TheServiceRefused(`${answered.asked} signed in an account that is not the one asked for`);
  return true;
}
