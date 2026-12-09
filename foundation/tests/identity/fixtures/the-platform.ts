// The bench's platform as piece 16's cases ask it over HTTP (its SPEC §5 T1). The instance's API address, its keys and
// its signing secret are read at run time from the bench's own stack — `supabase status` of foundation/bench, by the
// binary the bench package installs, as broadcast/fixtures/the-clients.ts reads them — and are kept in this process's
// memory only: never printed, never written, never part of an error's text or of an assertion's message. His sign-in
// is the bench's file, read through its package (`ceoSignIn`), held the same way.
// What a request is answered is said by `spelled`: its status and the platform's own code and words — or, for a body
// that is no error, only its kind — never anything of the request, and never a token the answer carries.
// Since piece 16's audit (Sol and Astra (d), "the HTTP formatter keeps the raw text and the platform's message"): the
// words kept are the platform's `msg` or `message` alone, and every run of them — and of a text body — of a token's,
// a key's or a secret's shape is cut out first (`withoutACredential`); no other field of an error is kept. And the
// fixture's HTTP clients refuse to run while the caller's environment would route them through a proxy.
import { execFile } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { join } from "node:path";
import type { Client } from "pg";
import { expect } from "vitest";
import { BENCH, ceoSignIn } from "@dxb-foundation/bench";
import { repositoryRoot } from "../../bench/fixtures/real-bench.ts";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";

const BENCH_DIRECTORY = join(repositoryRoot, "foundation/bench");
const SUPABASE = join(BENCH_DIRECTORY, "node_modules/.bin/supabase");

/** `supabase status` reads Docker and answers; not timed — the bound is room for a busy machine. */
const STATUS_MS = 30_000;
/** One request to the instance's API is answered within this; measured under 0.1 s on the bench (2026-12-08) — the bound is room. */
export const ASKED_WITHIN_MS = 10_000;

type Platform = { url: string; anon: string; publishable: string; service: string; secret: string; signingSecret: string };
let platform: Platform | undefined;

/**
 * The variables by which the caller's environment could route an HTTP client of this process through a proxy — each in
 * both cases: what the fixture's requests carry (keys, passwords, tokens) would pass through it.
 */
export const THE_PROXY_VARIABLES = ["HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "NODE_USE_ENV_PROXY"].flatMap((name) => [name, name.toLowerCase()]);

/** The proxy variables the environment sets, by name — never their values, which may carry a credential of their own. */
export const proxyVariablesSet = (environment: NodeJS.ProcessEnv = process.env): string[] => THE_PROXY_VARIABLES.filter((name) => (environment[name] ?? "") !== "");

/** The fixture's HTTP clients refuse to run while a proxy variable is set: the error names the variables, not their values. */
export function refusingAProxy(): void {
  const set = proxyVariablesSet();
  if (set.length > 0) throw new Error(`the caller's environment would route this fixture's HTTP clients through a proxy (${set.join(", ")}): refused, they carry keys, passwords and tokens`);
}

/** The address and the keys, read from the bench's stack now. A stack on any other address than the bench's is refused. */
export async function thePlatformIsRead(): Promise<void> {
  // The set-up's one assertion of it, said plainly: no proxy variable stands in the caller's environment.
  expect(proxyVariablesSet(), "no variable of the caller's environment routes this fixture's HTTP clients through a proxy").toEqual([]);
  const said = await new Promise<Record<string, unknown>>((resolve, reject) => {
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
  const url = `http://${BENCH.bind}:${BENCH.apiPort}`;
  if (said.API_URL !== url) throw new Error("the stack that answered is not on the foundation's API address");
  const read = (name: string): string => {
    const value = said[name];
    if (typeof value !== "string" || value === "") throw new Error(`the bench's stack named no ${name}`);
    return value;
  };
  platform = { url, anon: read("ANON_KEY"), publishable: read("PUBLISHABLE_KEY"), service: read("SERVICE_ROLE_KEY"), secret: read("SECRET_KEY"), signingSecret: read("JWT_SECRET") };
}

export function thePlatform(): Platform {
  if (platform === undefined) throw new Error("the platform was not read: the set-up reads it before anything is asked");
  return platform;
}

/** A key of the stack's, by what it is: the public (anon) key and its new form, the admin (service) key and its new form. */
export type Key = "the anon key" | "the publishable key" | "the service key" | "the secret key";
const keyOf = (key: Key): string => {
  const { anon, publishable, service, secret } = thePlatform();
  return { "the anon key": anon, "the publishable key": publishable, "the service key": service, "the secret key": secret }[key];
};

/** A token held in memory: a session's, or one a case signed. Wrapped, so that it is never mistaken for a name or printed by one. */
export type Token = { readonly token: string };

export type Request = {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  /** The `apikey` header, as a page sends it; `none` for no header. Default: the anon key. */
  apikey?: Key | "none";
  /** The bearer; `none` for no Authorization header. Default: none. */
  bearer?: Key | Token | "none";
  body?: unknown;
  headers?: Readonly<Record<string, string>>;
};

export type Answer = { status: number; body: unknown };

/** One request to the instance's API. Its headers hold a key or a token: no error here carries anything of it but its path. */
export async function asked(request: Request): Promise<Answer> {
  refusingAProxy();
  const { url } = thePlatform();
  const headers: Record<string, string> = { ...(request.headers ?? {}) };
  const apikey = request.apikey ?? "the anon key";
  if (apikey !== "none") headers.apikey = keyOf(apikey);
  const bearer = request.bearer ?? "none";
  if (bearer !== "none") headers.authorization = `Bearer ${typeof bearer === "string" ? keyOf(bearer) : bearer.token}`;
  if (request.body !== undefined) headers["content-type"] = "application/json";
  const init = { method: request.method, headers, body: request.body === undefined ? undefined : JSON.stringify(request.body), signal: AbortSignal.timeout(ASKED_WITHIN_MS) };
  const answer = await fetch(`${url}${request.path}`, init).catch(() => undefined);
  if (answer === undefined) throw new Error(`the instance's API gave no answer within ${ASKED_WITHIN_MS} ms to ${request.method} ${withoutACredential(request.path)}`);
  const text = await answer.text();
  let body: unknown = text;
  try {
    body = text === "" ? null : JSON.parse(text);
  } catch {
    // Not JSON: kept as the text it is.
  }
  return { status: answer.status, body };
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const textOf = (value: unknown): string | undefined => (typeof value === "string" ? value : typeof value === "number" ? String(value) : undefined);

/**
 * A run of a token's, a key's or a secret's shape: a JSON Web Token (its first part and one or two more), a key of the
 * platform's new form (`sb_publishable_…`, `sb_secret_…`), and any unbroken run of forty or more base64url characters —
 * a minted password is 43, a uuid's longest run 12.
 */
const A_CREDENTIALS_SHAPE = /eyJ[A-Za-z0-9_-]*(\.[A-Za-z0-9_-]*){1,2}|sb_(publishable|secret)_[A-Za-z0-9_-]+|[A-Za-z0-9_-]{40,}/g;

/** The text with every run of a credential's shape cut out: what a case may keep of words an answer carried. */
export const withoutACredential = (text: string): string => text.replace(A_CREDENTIALS_SHAPE, "(cut)");

/**
 * What an answer says, as a case spells it — from a fixed set of fields, never the raw body: an error of the sign-in
 * service — `<status> <error_code> <msg>`; of the data API — `<status> <code> <message>` (the code a text — the sign-in
 * service's `error_code` a text or a number — the words those two fields alone, each run of a credential's shape cut out); a body that is no error — `true`,
 * `false`, a number, `null` or `{}` as JSON, `(rows: <n>)` for an array, `(a session)` for a sign-in's, `(an object:
 * <its keys>)` otherwise; a text or a JSON string — the text, each run of a credential's shape cut out.
 */
export function spelled({ status, body }: Answer): string {
  if (isObject(body)) {
    const code = textOf(body.error_code) ?? (typeof body.code === "string" ? body.code : undefined);
    const words = textOf(body.msg) ?? textOf(body.message);
    if (code !== undefined && words !== undefined) return `${status} ${withoutACredential(code)} ${withoutACredential(words)}`;
    if (Object.keys(body).length === 0) return `${status} {}`;
    if ("access_token" in body) return `${status} (a session)`;
    return `${status} (an object: ${Object.keys(body).sort().join(", ")})`;
  }
  if (Array.isArray(body)) return `${status} (rows: ${body.length})`;
  if (typeof body === "string") return `${status} ${withoutACredential(body.trim())}`;
  if (typeof body === "boolean" || typeof body === "number" || body === null) return `${status} ${JSON.stringify(body)}`;
  return `${status} (an answer of no kind kept)`;
}

/** The hint the data API gave beside its refusal, when it gave one — a run of a credential's shape cut out. */
export const hintOf = ({ body }: Answer): string | undefined => {
  const hint = isObject(body) ? textOf(body.hint) : undefined;
  return hint === undefined ? undefined : withoutACredential(hint);
};

/** Asked, and spelled. */
export const say = async (request: Request): Promise<string> => spelled(await asked(request));

/**
 * What the data API answers the anon key at his door once it serves the schema os (SPEC §2 decision 2): refused at the
 * schema — the profile is served and the role is refused there. Before the API has reloaded after `chain up`, it
 * answers otherwise (a profile it does not serve, or a function it does not know yet).
 */
export const OS_SERVED = "401 42501 permission denied for schema os";

/**
 * Waits FOR the data API to serve the schema os — the anon key asks his door every tenth of a second, for `withinMs`
 * at most. Answers what it said last and how long the wait took; the caller's expectation names what was waited for.
 */
export async function untilTheApiServesOs(withinMs: number): Promise<{ said: string; afterMs: number }> {
  const began = performance.now();
  const asking: Request = { method: "POST", path: "/rest/v1/rpc/fn_is_ceo", apikey: "the anon key", bearer: "the anon key", body: {} };
  let said = await say(asking).catch(() => "no answer");
  while (said !== OS_SERVED && performance.now() - began < withinMs) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    said = await say(asking).catch(() => "no answer");
  }
  return { said, afterMs: performance.now() - began };
}

const base64url = (bytes: Buffer | string): string => Buffer.from(bytes).toString("base64url");

/** HS256 of a JWS signing input — `<header>.<payload>` as sent — under a key's bytes: HMAC-SHA-256, base64url (RFC 7515 §A.1). */
export const hs256 = (signingInput: string, key: string | Buffer): string => createHmac("sha256", key).update(signingInput).digest("base64url");

/** A token signed HS256 with `secret` — the form of the anon and service keys, and of a token anyone with the secret can make. */
export function signed(claims: Readonly<Record<string, unknown>>, secret: string): Token {
  const head = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64url(JSON.stringify(claims));
  return { token: `${head}.${body}.${hs256(`${head}.${body}`, secret)}` };
}

/** A token's claims, read in memory. */
export function claimsOf({ token }: Token): Record<string, unknown> {
  const [, body] = token.split(".");
  try {
    const claims: unknown = JSON.parse(Buffer.from(body ?? "", "base64url").toString("utf8"));
    if (isObject(claims)) return claims;
  } catch {
    // Said below, without the token.
  }
  throw new Error("a token's claims are no JSON object");
}

/** A secret drawn now: no platform holds it. */
export const aSecretOfNobodys = (): string => randomBytes(40).toString("base64url");

/** The account signs in with its password (the sign-in service's password grant): the session's token, or the refusal spelled. */
export async function signedIn(account: { email: string; password: string }): Promise<Token> {
  const answer = await asked({ method: "POST", path: "/auth/v1/token?grant_type=password", body: { email: account.email, password: account.password } });
  const token = isObject(answer.body) ? answer.body.access_token : undefined;
  if (answer.status !== 200 || typeof token !== "string") throw new Error(`the account could not sign in: ${spelled(answer)}`);
  return { token };
}

/** His sign-in as the bench keeps it for the standing instance, held in memory; a failure to read it says nothing of it. */
export async function hisSignIn(): Promise<{ email: string; password: string }> {
  try {
    const { email, password } = await ceoSignIn();
    return { email, password };
  } catch {
    throw new Error("the bench keeps no sign-in of his for the standing instance: `instance ceo` runs before this");
  }
}

/** A session of his, by his own password: a new session each time. */
export const hisSession = async (): Promise<Token> => signedIn(await hisSignIn());

export type Account = { id: string; email: string; password: string };

/** An address of the test's own making: nothing stands under it until a case makes it. */
export const anAddress = (what: string): string => `identity-${what}-${randomBytes(4).toString("hex")}@example.test`;

/** A password drawn now, for an account a case asks to be made. */
export const aPasswordDrawnNow = (): string => randomBytes(18).toString("base64url");

/** One account that is not his, made through the instance's own auth by its admin key, confirmed at once; the password is this run's. */
export async function anAccountMade(what: string): Promise<Account> {
  const drawn = { email: anAddress(what), password: randomBytes(18).toString("base64url") };
  const answer = await asked({ method: "POST", path: "/auth/v1/admin/users", bearer: "the service key", body: { ...drawn, email_confirm: true } });
  const id = isObject(answer.body) ? answer.body.id : undefined;
  if (answer.status !== 200 || typeof id !== "string") throw new Error(`the instance's auth made no account: ${spelled(answer)}`);
  return { id, ...drawn };
}

/** The account removed by the admin key: what the sign-in service answered. */
export const theAccountRemoved = (id: string): Promise<string> => say({ method: "DELETE", path: `/auth/v1/admin/users/${id}`, bearer: "the service key" });

/** Every account the sign-in service holds, by id, read by the installer from its table. */
export const accountsOn = (installer: Client): Promise<string[]> => columnOf(installer, "select id::text from auth.users order by id::text collate \"C\"");
export const theAccounts = (): Promise<string[]> => onTheInstance(accountsOn);

/** The accounts under an address, by id. */
export const accountsUnder = (address: string): Promise<string[]> =>
  onTheInstance((installer) => columnOf(installer, "select id::text from auth.users where lower(email) = lower($1) order by id::text collate \"C\"", [address]));
