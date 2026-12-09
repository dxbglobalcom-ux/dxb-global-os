// What piece 16's audit asks of the install step `ceo` beyond its first contract (the lead's fixes, uncommitted at the
// tests' writing; the contract is the lead's brief): `CEO_BOUND` only after the file's credential signs in and his fresh
// token is answered true at rpc/fn_is_ceo, his session then ended; `no-chain` while os.fn_is_ceo() does not stand; and
// no credential in the step's output whatever the caller's debug variables say. Here: the states a case brings the
// instance to — a chain of the first eight files, the door in its closed first form, an account moved from under his
// address at a sign-out — and what a case reads of the sign-in service's tables, as the installer, never printing a
// value of them. Every planted thing is taken away by its own function.
import { execFile } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chainRoot } from "../../chain/fixtures/chain-on-disk.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import type { Said } from "../../roles/fixtures/bench-command.ts";
import { COMMAND_MS, REAL_ROOT } from "../../roles/fixtures/the-run.ts";
import { theOwnerSays } from "../../principals/fixtures/the-principals.ts";
import { repositoryRoot } from "./real-bench.ts";
import { HIS_ADDRESS, readTheFile } from "./the-ceo-step.ts";

/** The chain's first eight schema files (piece 15's chain): os.principals stands, the ninth file's door does not. */
export const THE_FIRST_EIGHT = ["0001-roles.sql", "0002-os.sql", "0003-definer-functions-closed.sql", "0004-liveness.sql", "0005-broadcast.sql", "0006-clock.sql", "0007-clock-engine.sql", "0008-principals.sql"] as const;
/** The function files of that chain: the broadcast's door, the beat's and the actor's — not the CEO's door, the ninth's. */
export const THE_EIGHTS_FUNCTION_FILES = ["broadcast.sql", "fn_actor.sql", "liveness_beat.sql"] as const;

/** A root of its own holding the first eight schema files and their three function files, read from db/ by name; reference/ empty. */
export function theChainOfTheFirstEightFiles(): string {
  const root = chainRoot(Object.fromEntries(THE_FIRST_EIGHT.map((name) => [name, readFileSync(join(REAL_ROOT, "schema", name))])));
  mkdirSync(join(root, "functions"));
  for (const name of THE_EIGHTS_FUNCTION_FILES) writeFileSync(join(root, "functions", name), readFileSync(join(REAL_ROOT, "functions", name)));
  mkdirSync(join(root, "reference"));
  return root;
}

/** The CEO's door in its closed first form, as the ninth schema file makes it — written here by hand: false to everyone. */
export const THE_DOOR_CLOSED = `create or replace function os.fn_is_ceo() returns pg_catalog.bool
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select false
$door$`;

/** The owner puts the CEO's door in its closed first form; `chain up` gives it its file's body again. */
export const theDoorClosedByTheOwner = (): Promise<void> => theOwnerSays(THE_DOOR_CLOSED);

/** What the door's body is now, as the catalogue holds it, its white space folded: `select false`, or the file's body. */
export const theDoorsBody = (): Promise<string> =>
  onTheInstance(async (installer) => String((await installer.query<{ body: string }>("select pg_catalog.btrim(pg_catalog.regexp_replace(prosrc, '\\s+', ' ', 'g')) as body from pg_catalog.pg_proc where oid = 'os.fn_is_ceo()'::pg_catalog.regprocedure")).rows[0]?.body));

/** How many sessions of the account the sign-in service holds, as the installer reads its table. */
export const sessionsOf = (account: string): Promise<number> =>
  onTheInstance(async (installer) => Number((await installer.query<{ n: number }>("select count(*)::int as n from auth.sessions where user_id = $1::uuid", [account])).rows[0]?.n));

/**
 * The account as the sign-in service stores it, column by column, each said as a digest computed inside the database —
 * equal in two readings means nothing of it was written between them, and a difference names the column, never a
 * value; its password's hash never leaves the database. `{}` when no account has that id.
 */
export const theAccountAsItStands = (account: string): Promise<Record<string, string>> =>
  onTheInstance(async (installer) =>
    Object.fromEntries(
      (
        await installer.query<{ column: string; digest: string }>(
          `select c.key as column, pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(c.value::text, 'UTF8')), 'hex') as digest
             from auth.users u cross join pg_catalog.jsonb_each(pg_catalog.to_jsonb(u.*)) c where u.id = $1::uuid order by c.key collate "C"`,
          [account],
        )
      ).rows.map(({ column, digest }) => [column, digest]),
    ),
  );

/** What a successful sign-in writes on the account — its bookkeeping, not the account: set aside where a call signs in. */
export const THE_SIGN_IN_TIMES = ["last_sign_in_at", "updated_at"] as const;
export const withoutTheSignInTimes = (account: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(account).filter(([column]) => !(THE_SIGN_IN_TIMES as readonly string[]).includes(column)));

// The code hand's road (the lead's brief): a trigger on the sign-in service's sessions that moves the account from
// under his address when a session of it ends — the step's sign-in, between its check of the account and its binding.
// The installer holds TRIGGER on auth.sessions and UPDATE on auth.users (measured 2026-12-09). The function and the
// trigger are this fixture's, named so, and taken away by `theMoveTakenAway`.
const THE_MOVE = "dxb_test_moves_his_account";
const PLANT_THE_MOVE = [
  `create function public.${THE_MOVE}() returns trigger language plpgsql security definer set search_path = pg_catalog as $move$
begin
  update auth.users set email = 'moved-' || old.user_id::text || '@example.test' where id = old.user_id and email = '${HIS_ADDRESS}';
  return old;
end
$move$`,
  `create trigger ${THE_MOVE} after delete on auth.sessions for each row execute function public.${THE_MOVE}()`,
];

/** The account under his address is moved from under it when its next session ends. */
export const theAccountMovedAtItsNextSignOut = (): Promise<void> =>
  onTheInstance(async (installer) => {
    for (const statement of PLANT_THE_MOVE) await installer.query(statement);
  });

/** The trigger and its function taken away, whether or not they stood. */
export const theMoveTakenAway = (): Promise<void> =>
  onTheInstance(async (installer) => {
    await installer.query(`drop trigger if exists ${THE_MOVE} on auth.sessions`);
    await installer.query(`drop function if exists public.${THE_MOVE}()`);
  });

/** The accounts the move left, by id: those whose address is a moved one. */
export const theAccountsMoved = (): Promise<string[]> =>
  onTheInstance(async (installer) => (await installer.query<{ id: string }>("select id::text as id from auth.users where email like 'moved-%@example.test' order by id::text collate \"C\"")).rows.map(({ id }) => id));

/**
 * One run of the step with `planted` in its environment beside PATH — the caller's debug variables. Not guarded here:
 * the case that runs it looks for every credential by kind (`credentialsIn`) before it looks at anything else. His
 * address is not one of them: with NODE_DEBUG=* Node's module loader prints every module's source, and the bench's
 * own source names the address (measured 2026-12-09) — the code's constant, not a value of the file.
 */
export function ceoWithTheCallersVariables(planted: Readonly<Record<string, string>>, timeoutMs: number = COMMAND_MS): Promise<Said> {
  return new Promise((resolve, reject) => {
    const options = { cwd: repositoryRoot, timeout: timeoutMs, env: { PATH: process.env.PATH, ...planted }, maxBuffer: 64 * 1024 * 1024 };
    execFile(process.execPath, ["foundation/bench/src/cli.ts", "ceo"], options, (error, stdout, stderr) => {
      const lastLine = stdout.split("\n").filter((line) => line.trim() !== "").at(-1)?.trimEnd() ?? "";
      if (error !== null && typeof error.code !== "number") return reject(new Error(`the step with the caller's variables did not end by itself within ${timeoutMs} ms`));
      resolve({ code: error === null ? 0 : Number(error.code), lastLine, stdout, stderr });
    });
  });
}

/** True when no stream of the run holds his address — the general guard's second half, asked apart. A boolean. */
export const saysNotHisAddress = (said: { stdout: string; stderr: string }): boolean => !said.stdout.includes(HIS_ADDRESS) && !said.stderr.includes(HIS_ADDRESS);

/** A credential a case looks for in an output, by what it is; its value stays in memory and is never said. */
export type Sought = { kind: string; value: string };

/** The words of a header that carries a credential, looked for whatever their case. */
const THE_WORDS = ["authorization", "apikey", "bearer"];
/** The shape of a token of the platform's — a JSON Web Token's first two parts. */
const A_TOKENS_SHAPE = /eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}/;

/** The kinds found in either stream: each value sought, each word, a token's shape — never a value. */
export function credentialsIn(said: { stdout: string; stderr: string }, sought: readonly Sought[]): string[] {
  const both = `${said.stdout}\n${said.stderr}`;
  const lower = both.toLowerCase();
  return [
    ...sought.filter(({ value }) => value !== "" && both.includes(value)).map(({ kind }) => kind),
    ...THE_WORDS.filter((word) => lower.includes(word)).map((word) => `the word ${word}`),
    ...(A_TOKENS_SHAPE.test(both) ? ["a token's shape"] : []),
  ];
}

/** The file's password now, as a value sought: what the step's file holds. */
export const theFilesPasswordSought = (): Sought => ({ kind: "the file's password", value: String(readTheFile().password ?? "") });

/**
 * The instrument: a Node process of the test's own, with NODE_DEBUG=net and PATH alone in its environment, sends one
 * request carrying a marker in the two headers a key and a token travel in — `apikey`, and `authorization` with a
 * bearer of a token's shape — to a server of its own on the loopback, as the step's exchanges are sent
 * (`http.request`). Answers what it wrote, and the marker, to be looked for by the same search.
 */
export function aRequestOfOursUnderDebug(marker: string): Promise<{ stdout: string; stderr: string }> {
  const aTokensShape = `${Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url")}.${Buffer.from(JSON.stringify({ sub: marker })).toString("base64url")}.${marker}`;
  const program = `const http = require("node:http");
const server = http.createServer((request, response) => response.end("ok"));
server.listen(0, "127.0.0.1", () => {
  const request = http.request({ host: "127.0.0.1", port: server.address().port, method: "POST", path: "/", headers: { apikey: ${JSON.stringify(marker)}, authorization: ${JSON.stringify(`Bearer ${aTokensShape}`)} } }, (response) => { response.resume(); response.on("end", () => server.close()); });
  request.end("{}");
});`;
  return new Promise((resolve, reject) => {
    execFile(process.execPath, ["-e", program], { timeout: 30_000, env: { PATH: process.env.PATH, NODE_DEBUG: "net" } }, (error, stdout, stderr) => {
      if (error !== null) return reject(new Error("the test's own request under NODE_DEBUG=net did not end by itself"));
      resolve({ stdout, stderr });
    });
  });
}
