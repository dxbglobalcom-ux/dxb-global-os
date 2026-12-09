// The clients of piece 16's topic cases (its SPEC §5 T1.6, T1.7, T1.9): the platform's own library over the instance's
// API, as his screen will use it — the data API asked in the schema os, the broadcast joined privately. Four kinds:
// his (a new session by his own password each time, the bench's credential read through its package), the second
// account's (made by the test with the admin key), one that holds the anon key alone, and one that holds the admin key.
// Every key, password and token is held in memory only; no client is made while a proxy variable is set, and words of
// an error kept here are cut of any run of a credential's shape (fixtures/the-platform.ts). Every client made here is
// closed here — its channels removed, its socket shut — and stays in the register of open clients until that removal
// was answered "ok", so the module's last clean-up finds one that a failing case left. A case stands in a scene: these clients, os_engine's own session
// for the trial door of broadcast/fixtures/delivery-senders.ts (a door of os_owner that calls os.broadcast — the way a
// door of os sends a "look"), and the installer's session that reads the rows the sends wrote.
import type { Client } from "pg";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { rowIdOf, throughTheDoor, type Channel, type Message, type Send } from "../../broadcast/fixtures/delivery-senders.ts";
import { subscribe, type Subscriber } from "../../broadcast/fixtures/delivery-subscriber.ts";
import { ASKED_WITHIN_MS, claimsOf, hisSignIn, refusingAProxy, thePlatform, withoutACredential, type Account, type Token } from "./the-platform.ts";

// A client keeps no session anywhere and refreshes none: what it is ends with it.
const NOTHING_KEPT = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };

/** Every request a client sends is answered within the bound, or fails: no case waits on the platform without one. */
const boundedFetch: typeof fetch = (input, init) => fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(ASKED_WITHIN_MS) });

const open = new Set<SupabaseClient>();

function aClientHolding(key: string): SupabaseClient {
  refusingAProxy();
  const client = createClient(thePlatform().url, key, { auth: NOTHING_KEPT, global: { fetch: boundedFetch } });
  open.add(client);
  return client;
}

/** A client of the account's: signed in with its password, its session's token given to its broadcast connection too. */
async function signedInClient(account: { email: string; password: string }, whose: string): Promise<{ client: SupabaseClient; session: Token }> {
  const client = aClientHolding(thePlatform().anon);
  const { data, error } = await client.auth.signInWithPassword(account);
  if (error !== null || data.session === null) throw new Error(`${whose} account could not sign in: ${withoutACredential(error?.message ?? "no session came")}`);
  const session = { token: data.session.access_token };
  await client.realtime.setAuth(session.token);
  return { client, session };
}

/** What a client's question to the door was answered — asked in the schema os, as his screen asks it: its status, and the value or the refusal's code and words. */
export async function askedTheDoor(client: SupabaseClient): Promise<string> {
  const { data, error, status } = await client.schema("os").rpc("fn_is_ceo");
  return error === null ? `${status} ${JSON.stringify(data)}` : `${status} ${error.code} ${withoutACredential(error.message)}`;
}

/** A session's sign-in and its session id, read off its claims in memory: who it is, and which of his sessions. */
export function whoseSession(session: Token): { sub: unknown; sessionId: unknown; role: unknown } {
  const claims = claimsOf(session);
  return { sub: claims.sub, sessionId: claims.session_id, role: claims.role };
}

/** Every channel of the client removed and its socket shut; one whose removal was not answered "ok" stays in the register. */
async function close(client: SupabaseClient): Promise<void> {
  const answers = await client.removeAllChannels();
  const failed = answers.filter((answer) => answer !== "ok");
  if (failed.length > 0) throw new Error(`a client's channels were not removed: ${answers.length} asked, answered ${failed.join(", ")}`);
  open.delete(client);
}

async function closeAll(clients: Iterable<SupabaseClient>): Promise<void> {
  const closings = await Promise.allSettled([...clients].map(close));
  const reasons = closings.flatMap((closing) => (closing.status === "rejected" ? [String(closing.reason instanceof Error ? closing.reason.message : closing.reason)] : []));
  if (reasons.length > 0) throw new Error(reasons.join("; "));
}

/** Every client still open is closed: what the module asks at its end, whatever its cases did. */
export const everyClientIsClosed = (): Promise<void> => closeAll(open);
export const clientsOpen = (): number => open.size;

export type TopicScene = {
  /** A new session of his, signed in with his own password: the client, and the session's token held in memory. */
  his(): Promise<{ client: SupabaseClient; session: Token }>;
  /** The second account, signed in with its own password. */
  theSecondAccounts(): Promise<{ client: SupabaseClient; session: Token }>;
  /** A client that holds the anon key alone: what anyone who has the page has. */
  anonymous(): SupabaseClient;
  /** A client that holds the admin key: what the install holds. */
  holdingTheAdminKey(): SupabaseClient;
  /** The client joins the topic as a surface does, privately — or publicly — listening to every event of it. */
  joined(client: SupabaseClient, who: string, topic: string, as?: Channel): Subscriber;
  /** The trial door called by os_engine on its own session: a "look" through os.broadcast. */
  throughTheDoor: Send;
  /** The id of the one row the message's send wrote, as the installer reads it. */
  rowIdOf(message: Message): Promise<string>;
};

/**
 * `work` in a scene of its own: os_engine's session, the installer's, and the clients it makes — each closed however
 * the work ends; a closing that failed fails the work that had not failed, and is otherwise left to the last clean-up.
 */
export const inATopicScene = (second: Account, work: (scene: TopicScene) => Promise<void>): Promise<void> =>
  asItself("os_engine", (engine: Client) =>
    onTheInstance(async (installer: Client) => {
      const mine: SupabaseClient[] = [];
      const kept = (client: SupabaseClient): SupabaseClient => {
        mine.push(client);
        return client;
      };
      const keptSignedIn = (made: { client: SupabaseClient; session: Token }): { client: SupabaseClient; session: Token } => {
        mine.push(made.client);
        return made;
      };
      let theWorkFailed = false;
      try {
        await work({
          his: async () => keptSignedIn(await signedInClient(await hisSignIn(), "his")),
          theSecondAccounts: async () => keptSignedIn(await signedInClient(second, "the second")),
          anonymous: () => kept(aClientHolding(thePlatform().anon)),
          holdingTheAdminKey: () => kept(aClientHolding(thePlatform().service)),
          joined: (client, who, topic, as = "private") => subscribe(client, who, topic, as),
          throughTheDoor: throughTheDoor(engine),
          rowIdOf: (message) => rowIdOf(installer, message),
        });
      } catch (failure) {
        theWorkFailed = true;
        throw failure;
      } finally {
        const closed = closeAll(mine);
        await (theWorkFailed ? closed.catch(() => undefined) : closed);
      }
    }),
  );
