// The clients of piece 9's SPEC §5 T2: real ones — the platform's own library over the instance's API, as a surface
// will use it. The instance's address and its two keys are read at run time from the bench's own stack (`supabase
// status` of foundation/bench, by the binary the bench package installs) and are kept in this process's memory only:
// never printed, never written, never part of an error's text. The one test user is made in the instance's own auth,
// with a password drawn for this run. Every client made here is closed here — its channels removed, its socket shut.
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { BENCH } from "@dxb-foundation/bench";
import { repositoryRoot } from "../../bench/fixtures/real-bench.ts";

const BENCH_DIRECTORY = join(repositoryRoot, "foundation/bench");
const SUPABASE = join(BENCH_DIRECTORY, "node_modules/.bin/supabase");

/** `supabase status` reads Docker and answers; it was not timed — the bound is room for a busy machine. */
const STATUS_MS = 30_000;

// A client keeps no session anywhere and refreshes none: what it is ends with it.
const NOTHING_KEPT = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

type Instance = { url: string; anonKey: string; serviceKey: string };
type User = { email: string; password: string };

let instance: Instance | undefined;
let user: User | undefined;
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

/** One user, made through the instance's own auth by its service key and confirmed at once; the password is this run's. */
export async function theTestUserIsMade(): Promise<void> {
  const { url, serviceKey } = theInstance();
  const drawn = { email: `delivery-${randomBytes(4).toString("hex")}@example.test`, password: randomBytes(18).toString("base64url") };
  const made = await createClient(url, serviceKey, NOTHING_KEPT).auth.admin.createUser({ ...drawn, email_confirm: true });
  if (made.error !== null) throw new Error(`the instance's auth made no user: ${made.error.message}`);
  user = drawn;
}

/** A client that holds the anon key and nothing else: what anyone who has the page has. */
function anonymous(): SupabaseClient {
  const { url, anonKey } = theInstance();
  const client = createClient(url, anonKey, NOTHING_KEPT);
  open.add(client);
  return client;
}

/** A client of the test user's: signed in with the password, its session's token given to its realtime connection. */
async function signedIn(): Promise<SupabaseClient> {
  if (user === undefined) throw new Error("no test user was made: the set-up makes one before any client signs in");
  const client = anonymous();
  const { data, error } = await client.auth.signInWithPassword(user);
  if (error !== null || data.session === null) throw new Error(`the test user could not sign in: ${error?.message ?? "no session came"}`);
  await client.realtime.setAuth(data.session.access_token);
  return client;
}

/** Every channel of the client removed and its socket shut; the client is no longer open. */
async function close(client: SupabaseClient): Promise<void> {
  open.delete(client);
  await client.removeAllChannels();
}

/** Every client still open is closed: what the module asks at its end, whatever its cases did. */
export const everyClientIsClosed = async (): Promise<void> => void (await Promise.all([...open].map(close)));

/** How many clients are open now. */
export const clientsOpen = (): number => open.size;

export type Clients = { signedIn(): Promise<SupabaseClient>; anonymous(): SupabaseClient };

/** `work` with clients of its own: each one it makes is closed however the work ends. */
export async function withClients<T>(work: (clients: Clients) => Promise<T>): Promise<T> {
  const mine: SupabaseClient[] = [];
  const kept = (client: SupabaseClient): SupabaseClient => {
    mine.push(client);
    return client;
  };
  try {
    return await work({ signedIn: async () => kept(await signedIn()), anonymous: () => kept(anonymous()) });
  } finally {
    await Promise.all(mine.map(close));
  }
}
