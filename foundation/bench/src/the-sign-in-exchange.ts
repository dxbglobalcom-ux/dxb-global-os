// The install step's exchanges with the platform's sign-in service and its data API (piece 16's SPEC §4), as a program
// of its own: the one part of the step that carries a credential over HTTP — the stack's two keys, his password, a
// session's token. `the-sign-in-service.ts` runs it through `run()`: PATH and HOME are its whole environment and no
// flag of the caller's reaches it, so no variable of the caller's shell steers or shows its requests. Made in the
// step's own process, they were printed whole — the admin key and his session's token in their `authorization`
// headers — by NODE_DEBUG=net (measured 2026-12-09, Node 22.23.3), and the process's global agent went to whatever
// proxy NODE_USE_ENV_PROXY names (measured 2026-12-08); every request here still goes through an agent of its own.
// It reads one ask on its standard input — never an argument — and writes one line of JSON on its standard output and
// nothing else: what was answered, as a boolean or an id, or a refusal whose words name the request by its method and
// path and say a status and one of the service's known codes at most. The keys it reads from the platform's tool
// itself and holds in its memory only: they never leave it. Not imported by any module: it is run. The answers relied
// on were measured on the bench's gotrue v2.192.0 and postgrest v14.14 (2026-12-08 and 2026-12-09).
import { Agent, request } from "node:http";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { setTimeout as sleep } from "node:timers/promises";
import { BENCH, benchDirectory } from "./bench.ts";
import { run } from "./run.ts";
import { isAnAccountsId } from "./the-ceos-file.ts";

/** A refusal the exchange answers: its words hold nothing secret. */
class Refused extends Error {
  name = "Refused";
}

/** What it is asked, one per run (`the-sign-in-service.ts` says each). */
type Ask =
  | { ask: "settings" }
  | { ask: "make"; email: string; password: string }
  | { ask: "remove"; id: string }
  | { ask: "signs-in"; email: string; password: string; id: string; door: boolean };

/** The stack's two keys, held in this process's memory only. */
type Keys = { readonly publicKey: string; readonly adminKey: string };

/** The platform's tool is the package's own dependency, as the make runs it; it is not on PATH. */
const SUPABASE = join(benchDirectory, "node_modules/.bin/supabase");
/** The tool reads Docker and answers; not timed here — the bound is room for a busy machine. */
const STATUS_MS = 30_000;
/** One request to the loopback API; not timed — the bound is room for a busy machine. */
const ASK_MS = 10_000;
/** The most of an answer that is read: the answers here are under a few kilobytes. */
const MOST_READ = 1024 * 1024;
/** The most of an ask that is read: an address and a password. */
const MOST_ASKED = 64 * 1024;
/** How long the data API is waited for to serve the door after `chain up` — measured 314 ms (SPEC §9) — asked every quarter second. */
const THE_DOOR_WITHIN_MS = 30_000;
const THE_API = `http://${BENCH.bind}:${BENCH.apiPort}`;

/**
 * The services' own codes the step may meet — gotrue's `error_code` and postgrest's `code` (gotrue v2.192.0, postgrest
 * v14.14): only these are said in a refusal's words; any other is said `another-code`.
 */
const KNOWN_CODES = new Set([
  "bad_json", "bad_jwt", "conflict", "email_address_invalid", "email_exists", "email_not_confirmed", "email_provider_disabled",
  "invalid_credentials", "no_authorization", "not_admin", "over_request_rate_limit", "request_timeout", "session_not_found",
  "signup_disabled", "unexpected_failure", "user_already_exists", "user_banned", "user_not_found", "validation_failed",
  "weak_password", "PGRST000", "PGRST001", "PGRST002", "PGRST106", "PGRST202", "PGRST301", "PGRST302", "PGRST303", "42501", "42883",
]);

/** The data API's answers that say it does not serve the door yet: the schema not in its list, the door not in its cache, the cache being read. */
const NOT_SERVED_YET = new Set(["406 PGRST106", "404 PGRST202", "503 PGRST002"]);

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** A key or a token as a header carries it: visible ASCII and nothing else. */
const isAKey = (value: unknown): value is string => typeof value === "string" && /^[\x21-\x7e]+$/.test(value);

/** An address or a password as an ask carries it. */
const isAText = (value: unknown): value is string => typeof value === "string" && value.length > 0 && value.length <= 1024;

/** The text as JSON — or nothing when it is none. */
function parsed(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/** The ask on the standard input, judged whole: one of the four, each part of its form — or a refusal. */
async function theAsk(): Promise<Ask> {
  let text = "";
  for await (const chunk of process.stdin.setEncoding("utf8")) {
    text += String(chunk);
    if (text.length > MOST_ASKED) throw new Refused("the exchange was asked more than an ask holds");
  }
  const asked = parsed(text);
  if (isObject(asked)) {
    const { ask, email, password, id, door } = asked;
    if (ask === "settings") return { ask };
    if (ask === "make" && isAText(email) && isAText(password)) return { ask, email, password };
    if (ask === "remove" && isAnAccountsId(id)) return { ask, id };
    if (ask === "signs-in" && isAText(email) && isAText(password) && isAnAccountsId(id) && typeof door === "boolean") return { ask, email, password, id, door };
  }
  throw new Refused("the exchange was asked something it does not do");
}

/**
 * The stack's two keys, from the platform's tool — `supabase status` of the bench's directory, run as the bench runs
 * every program. Its answer must name the bench's own API address. What it printed is never passed on, also when it
 * fails: it holds the keys and the signing secret, and everything but the two keys is dropped here.
 */
async function theKeys(): Promise<Keys> {
  let printed: string;
  try {
    printed = await run(SUPABASE, ["status", "--workdir", benchDirectory, "-o", "json"], { timeoutMs: STATUS_MS });
  } catch {
    throw new Refused("the platform's tool did not say the stack's status");
  }
  const said = parsed(printed);
  if (!isObject(said)) throw new Refused("the platform's tool said a status that is no JSON object");
  if (said.API_URL !== THE_API) throw new Refused(`the stack's status names an API address that is not the bench's ${THE_API}`);
  const { ANON_KEY: publicKey, SERVICE_ROLE_KEY: adminKey } = said;
  if (!isAKey(publicKey) || !isAKey(adminKey)) throw new Refused("the stack's status names no public key or no admin key");
  return { publicKey, adminKey };
}

/** Whose word a request carries: the public key alone, as a page does; the admin key; or a session's token beside the public key — at the door, with the profile `os`. */
type Whose = "public" | "admin" | { session: string } | { session: string; door: true };

function headersOf(keys: Keys, whose: Whose): Record<string, string> {
  if (whose === "admin") return { apikey: keys.adminKey, authorization: `Bearer ${keys.adminKey}` };
  if (whose === "public") return { apikey: keys.publicKey };
  const session = { apikey: keys.publicKey, authorization: `Bearer ${whose.session}` };
  return "door" in whose ? { ...session, "content-profile": "os" } : session;
}

/** What a request was answered: its status and text, and the request in words — its method and path. */
type Answered = { status: number; text: string; asked: string };

/**
 * One request to the bench's API, on the loopback address, through an agent of its own, bounded in time and in what it
 * reads. No answer in time, a connection that failed, an answer cut short or too long: a refusal.
 */
function ask(keys: Keys, method: "GET" | "POST" | "DELETE", path: string, whose: Whose, body?: unknown): Promise<Answered> {
  const asked = `${method} ${path}`;
  const sent = body === undefined ? undefined : JSON.stringify(body);
  const length = sent === undefined ? {} : { "content-type": "application/json", "content-length": String(Buffer.byteLength(sent)) };
  const agent = new Agent();
  const answered = new Promise<Answered>((resolve, reject) => {
    const refused = (how: string): void => reject(new Refused(`${asked} ${how}`));
    try {
      const outgoing = request(
        { host: BENCH.bind, port: BENCH.apiPort, method, path, agent, headers: { ...headersOf(keys, whose), ...length }, signal: AbortSignal.timeout(ASK_MS) },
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

/** The service's own code of an answer — gotrue's `error_code`, postgrest's `code` — when it is one of the known; `another-code` for any other; nothing for none. */
function codeOf(answered: Answered): string | undefined {
  const said = parsed(answered.text);
  const code = isObject(said) ? (said.error_code ?? said.code) : undefined;
  if (code === undefined || code === null) return undefined;
  return typeof code === "string" && KNOWN_CODES.has(code) ? code : "another-code";
}

/** The refusal of an answer that did not come with `status`: the request, the status it came with and its known code. */
function refusalOf(answered: Answered, status: number, why = ""): Refused {
  const code = codeOf(answered);
  return new Refused(`${answered.asked} was answered HTTP ${answered.status}${code === undefined ? "" : ` ${code}`}, not ${status}${why}`);
}

/** The answer's JSON object, when it came with `status` and is one. */
function objectOf(answered: Answered, status: number): Record<string, unknown> {
  if (answered.status !== status) throw refusalOf(answered, status);
  const object = parsed(answered.text);
  if (!isObject(object)) throw new Refused(`${answered.asked} was answered HTTP ${status} with no JSON object`);
  return object;
}

/** Whether the service's own settings say sign-up is disabled: `GET /auth/v1/settings` → `disable_signup` (MEASURED §A). */
async function theSettings(keys: Keys): Promise<Record<string, unknown>> {
  const settings = objectOf(await ask(keys, "GET", "/auth/v1/settings", "public"), 200);
  if (typeof settings.disable_signup !== "boolean") throw new Refused("GET /auth/v1/settings said no disable_signup");
  return { disable_signup: settings.disable_signup };
}

/** One account made with the admin key, its address confirmed at once; the service must answer the account asked for. */
async function made(keys: Keys, email: string, password: string): Promise<Record<string, unknown>> {
  const account = objectOf(await ask(keys, "POST", "/auth/v1/admin/users", "admin", { email, password, email_confirm: true }), 200);
  if (!isAnAccountsId(account.id) || account.email !== email || typeof account.email_confirmed_at !== "string") {
    throw new Refused("POST /auth/v1/admin/users answered an account that is not the one asked for");
  }
  return { id: account.id };
}

/** The account of `id` removed with the admin key. */
async function removed(keys: Keys, id: string): Promise<Record<string, unknown>> {
  const answered = await ask(keys, "DELETE", `/auth/v1/admin/users/${id}`, "admin");
  if (answered.status !== 200) throw refusalOf(answered, 200);
  return {};
}

/**
 * What the door `os.fn_is_ceo()` answers the session — over the data API, waited for while the API says it does not
 * serve the door yet, at most THE_DOOR_WITHIN_MS: true or false, or a refusal.
 */
async function theDoorsAnswer(keys: Keys, session: string): Promise<boolean> {
  const deadline = performance.now() + THE_DOOR_WITHIN_MS;
  for (;;) {
    const answered = await ask(keys, "POST", "/rest/v1/rpc/fn_is_ceo", { session, door: true }, {});
    const said = parsed(answered.text);
    if (answered.status === 200 && typeof said === "boolean") return said;
    const notYet = NOT_SERVED_YET.has(`${answered.status} ${codeOf(answered) ?? ""}`);
    if (!notYet) throw answered.status === 200 ? new Refused(`${answered.asked} was answered HTTP 200 with no boolean`) : refusalOf(answered, 200);
    if (performance.now() >= deadline) throw refusalOf(answered, 200, ` after ${THE_DOOR_WITHIN_MS} ms of waiting for the data API to serve the door`);
    await sleep(250);
  }
}

/**
 * Whether the credentials sign in as he signs in — the password grant, with the public key: `signsIn` false when the
 * service answers them invalid; true when they sign in as the account of `id`, and then, when asked, what the door
 * answers that session. The session is signed out (scope local) whatever came of it, so that a proof leaves no session
 * and no refresh token behind; its token is held for these requests alone.
 */
async function signedIn(keys: Keys, email: string, password: string, id: string, door: boolean): Promise<Record<string, unknown>> {
  const answered = await ask(keys, "POST", "/auth/v1/token?grant_type=password", "public", { email, password });
  if (answered.status === 400 && codeOf(answered) === "invalid_credentials") return { signsIn: false };
  const { access_token: session, user } = objectOf(answered, 200);
  if (!isAKey(session)) throw new Refused(`${answered.asked} answered a session with no access token`);
  let failure: unknown;
  let doorSaid: boolean | undefined;
  try {
    if (!isObject(user) || user.id !== id) throw new Refused(`${answered.asked} signed in an account that is not the one asked for`);
    if (door) doorSaid = await theDoorsAnswer(keys, session);
  } catch (thrown) {
    failure = thrown;
  }
  const signedOut = await ask(keys, "POST", "/auth/v1/logout?scope=local", { session }).catch((thrown: unknown) =>
    thrown instanceof Error ? thrown : new Refused("POST /auth/v1/logout?scope=local could not be sent"),
  );
  // What failed first is what is said; the sign-out was asked all the same.
  if (failure !== undefined) throw failure;
  if (signedOut instanceof Error) throw signedOut;
  if (signedOut.status !== 204) throw refusalOf(signedOut, 204);
  return doorSaid === undefined ? { signsIn: true } : { signsIn: true, door: doorSaid };
}

async function answerTo(asked: Ask): Promise<Record<string, unknown>> {
  const keys = await theKeys();
  if (asked.ask === "settings") return theSettings(keys);
  if (asked.ask === "make") return made(keys, asked.email, asked.password);
  if (asked.ask === "remove") return removed(keys, asked.id);
  return signedIn(keys, asked.email, asked.password, asked.id, asked.door);
}

// The run: one ask, one line. Anything thrown that is not a refusal of the exchange's own is said by its kind alone.
let said: { answered: Record<string, unknown> } | { refused: string };
try {
  said = { answered: await answerTo(await theAsk()) };
} catch (failure) {
  said = { refused: failure instanceof Refused ? failure.message : `the exchange failed (${failure instanceof Error ? failure.name : typeof failure})` };
}
process.stdout.write(`${JSON.stringify(said)}\n`);
