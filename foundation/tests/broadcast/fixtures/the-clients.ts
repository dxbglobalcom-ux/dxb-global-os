// The clients of piece 9's SPEC §5 T2: real ones — the platform's own library over the instance's API, as a surface
// will use it. The instance's address and its two keys are read at run time from the bench's own stack (`supabase
// status` of foundation/bench, by the binary the bench package installs) and are kept in this process's memory only:
// never printed, never written, never part of an error's text. Since piece 16 a signed-in client is HIS: the account
// the bench's install step `ceo` made and bound to the CEO's row, signed in with the credential the bench keeps — read
// through its package (`ceoSignIn`), held in memory only, like the keys. Beside him one account that is not his is
// made in the instance's own auth by its admin key, with a password drawn for this run: the one the read rule must
// refuse. Sign-up is closed (piece 16): a client that asks to sign itself up is told so, and holds the anon key alone.
// Every client made here is closed here — its channels removed, its socket shut —
// and stays in the register of open clients until that removal was answered "ok": a closing that failed is said, and
// the module's last clean-up finds the client again. A request over HTTP is Node's own fetch, and answers its status.
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { BENCH, ceoSignIn } from "@dxb-foundation/bench";
import { repositoryRoot } from "../../bench/fixtures/real-bench.ts";

const BENCH_DIRECTORY = join(repositoryRoot, "foundation/bench");
const SUPABASE = join(BENCH_DIRECTORY, "node_modules/.bin/supabase");

/** `supabase status` reads Docker and answers; it was not timed — the bound is room for a busy machine. */
const STATUS_MS = 30_000;
/** A POST to the instance's API is answered within this; it was not timed — the bound is room for a busy machine. */
const POST_MS = 10_000;

// A client keeps no session anywhere and refreshes none: what it is ends with it.
const NOTHING_KEPT = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

type Instance = { url: string; anonKey: string; serviceKey: string };
type User = { email: string; password: string };

let instance: Instance | undefined;
/** His sign-in, as the bench keeps it; and the one account that is not his. */
let him: User | undefined;
let another: User | undefined;
const open = new Set<SupabaseClient>();

/** What the bench's stack says of itself, as JSON. Its output holds the keys: no error here carries any of it. */
function statusOfTheStack(): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const options = { cwd: repositoryRoot, timeout: STATUS_MS, env: { PATH: process.env.PATH } };
    execFile(SUPABASE, ["status", "--workdir", BENCH_DIRECTORY, "-o", "json"], options, (error, stdout) => {
      if (error !== null) return reject(new Error("the bench's stack did not say its status"));
      try {
        resolve(JSON.parse(stdout) as Record<string, unknown>);
      } catch {
        reject(new Error("the bench's stack said a status that is no JSON"));
      }
    });
  });
}

/** The instance's API address and keys, read from the bench now. A stack on any other address than the bench's is refused. */
export async function theInstanceIsRead(): Promise<void> {
  const said = await statusOfTheStack();
  const url = `http://${BENCH.bind}:${BENCH.apiPort}`;
  if (said.API_URL !== url) throw new Error("the stack that answered is not on the foundation's API address");
  const [anonKey, serviceKey] = [said.ANON_KEY, said.SERVICE_ROLE_KEY];
  if (typeof anonKey !== "string" || anonKey === "" || typeof serviceKey !== "string" || serviceKey === "") {
    throw new Error("the bench's stack named no anon key or no service key");
  }
  instance = { url, anonKey, serviceKey };
}

function theInstance(): Instance {
  if (instance === undefined) throw new Error("the instance was not read: the set-up reads it before any client is made");
  return instance;
}

/**
 * His sign-in as the bench's install step keeps it for the standing instance (piece 16's SPEC §4: `instance ceo`, run
 * by the set-up before this): read through the bench's package, never printed — a failure to read it says nothing of it.
 */
export async function hisSignInIsRead(): Promise<void> {
  try {
    const { email, password } = await ceoSignIn();
    him = { email, password };
  } catch {
    throw new Error("the bench keeps no sign-in of his for the standing instance: `instance ceo` runs before this");
  }
}

/**
 * True when the text holds nothing of his sign-in's password — false too when it was never read. A boolean, so that an
 * assertion on it never prints what it looked for, whatever the text holds.
 */
export const holdsNothingOfHisSignIn = (text: string): boolean => him !== undefined && him.password !== "" && !text.includes(him.password);

/** One account that is not his, made through the instance's own auth by its admin key and confirmed at once; the password is this run's. */
export async function anotherAccountIsMade(): Promise<void> {
  const { url, serviceKey } = theInstance();
  const drawn = { email: `not-his-${randomBytes(4).toString("hex")}@example.test`, password: randomBytes(18).toString("base64url") };
  const made = await createClient(url, serviceKey, NOTHING_KEPT).auth.admin.createUser({ ...drawn, email_confirm: true });
  if (made.error !== null) throw new Error(`the instance's auth made no account: ${made.error.message}`);
  another = drawn;
}

/** A client that holds the anon key and nothing else: what anyone who has the page has. */
function anonymous(): SupabaseClient {
  const { url, anonKey } = theInstance();
  const client = createClient(url, anonKey, NOTHING_KEPT);
  open.add(client);
  return client;
}

/** Whose account signs in: his, or the one that is not his. */
type Whose = "his" | "another's";

/** The account signs in on the client with its password: the access token of the session it was answered. */
async function aSessionsToken(client: SupabaseClient, whose: Whose): Promise<string> {
  const account = whose === "his" ? him : another;
  if (account === undefined) throw new Error(`no ${whose === "his" ? "sign-in of his was read" : "other account was made"}: the set-up does it before any client signs in`);
  const { data, error } = await client.auth.signInWithPassword(account);
  if (error !== null || data.session === null) throw new Error(`${whose} account could not sign in: ${error?.message ?? "no session came"}`);
  return data.session.access_token;
}

/** A client of the account's: signed in with the password, its session's token given to its realtime connection. */
async function signedInAs(whose: Whose): Promise<SupabaseClient> {
  const client = anonymous();
  await client.realtime.setAuth(await aSessionsToken(client, whose));
  return client;
}

export type SelfSignedUp = {
  client: SupabaseClient;
  /** What the instance's auth answered the sign-up: "a session", "no session", or `refused: <its reason>`. */
  answered: string;
  /** The address it drew and asked to be signed up under: an account under it is one the sign-up made. */
  address: string;
};

/**
 * A client that holds the anon key alone and signs itself up — an address and a password it drew itself, asked of
 * nobody. Answered a session, it gives that session's token to its realtime connection, as a signed-in client does.
 */
async function selfSignedUp(): Promise<SelfSignedUp> {
  const client = anonymous();
  const drawn = { email: `self-signed-up-${randomBytes(4).toString("hex")}@example.test`, password: randomBytes(18).toString("base64url") };
  const { data, error } = await client.auth.signUp(drawn);
  if (error !== null) return { client, answered: `refused: ${error.message}`, address: drawn.email };
  if (data.session === null) return { client, answered: "no session", address: drawn.email };
  await client.realtime.setAuth(data.session.access_token);
  return { client, answered: "a session", address: drawn.email };
}

/** Whose word a request to the instance's API carries as its bearer. Beside it every request gives the anon key as `apikey`, as a page does. */
export type Bearer = "his access token" | "the anon key" | "the service key";

async function theBearer(whose: Bearer): Promise<string> {
  const { url, anonKey, serviceKey } = theInstance();
  if (whose === "the anon key") return anonKey;
  if (whose === "the service key") return serviceKey;
  return aSessionsToken(createClient(url, anonKey, NOTHING_KEPT), "his");
}

/**
 * One POST of JSON to a path of the instance's API under that bearer: the HTTP status it was answered. Its headers
 * hold a key and a token: no error here carries anything of the request but its path.
 */
export async function postedToTheApi(path: string, bearer: Bearer, body: unknown): Promise<number> {
  const { url, anonKey } = theInstance();
  const headers = { "content-type": "application/json", apikey: anonKey, authorization: `Bearer ${await theBearer(bearer)}` };
  const request = { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(POST_MS) };
  const answer = await fetch(`${url}${path}`, request).catch(() => undefined);
  if (answer === undefined) throw new Error(`the instance's API gave no answer within ${POST_MS} ms to a POST of ${path}`);
  await answer.body?.cancel();
  return answer.status;
}

/**
 * Every channel of the client removed and its socket shut. The client is no longer open once every removal was
 * answered "ok"; one that was not is an error, and the client stays in the register for the last clean-up to find.
 */
async function close(client: SupabaseClient): Promise<void> {
  const answers = await client.removeAllChannels();
  const failed = answers.filter((answer) => answer !== "ok");
  if (failed.length > 0) throw new Error(`a client's channels were not removed: ${answers.length} asked, answered ${failed.join(", ")}`);
  open.delete(client);
}

/** Every one of the clients closed, each asked whatever the others answered; the closings that failed are one error, with each reason. */
async function closeAll(clients: Iterable<SupabaseClient>): Promise<void> {
  const closings = await Promise.allSettled([...clients].map(close));
  const reasons = closings.flatMap((closing) => (closing.status === "rejected" ? [String(closing.reason instanceof Error ? closing.reason.message : closing.reason)] : []));
  if (reasons.length > 0) throw new Error(reasons.join("; "));
}

/** Every client still open is closed: what the module asks at its end, whatever its cases did. */
export const everyClientIsClosed = (): Promise<void> => closeAll(open);

/** How many clients are open now. */
export const clientsOpen = (): number => open.size;

export type Clients = { signedIn(): Promise<SupabaseClient>; signedInAsAnother(): Promise<SupabaseClient>; anonymous(): SupabaseClient; selfSignedUp(): Promise<SelfSignedUp> };

/**
 * `work` with clients of its own: each one it makes is closed however the work ends. A closing that failed fails the
 * work that had not failed; beside a failure of the work's own it is left to the last clean-up, which finds the client.
 */
export async function withClients<T>(work: (clients: Clients) => Promise<T>): Promise<T> {
  const mine: SupabaseClient[] = [];
  const kept = (client: SupabaseClient): SupabaseClient => {
    mine.push(client);
    return client;
  };
  const keptAfterSigningUp = async (): Promise<SelfSignedUp> => {
    const signedUp = await selfSignedUp();
    kept(signedUp.client);
    return signedUp;
  };
  let theWorkFailed = false;
  try {
    return await work({
      signedIn: async () => kept(await signedInAs("his")),
      signedInAsAnother: async () => kept(await signedInAs("another's")),
      anonymous: () => kept(anonymous()),
      selfSignedUp: keptAfterSigningUp,
    });
  } catch (failure) {
    theWorkFailed = true;
    throw failure;
  } finally {
    const closed = closeAll(mine);
    await (theWorkFailed ? closed.catch(() => undefined) : closed);
  }
}
