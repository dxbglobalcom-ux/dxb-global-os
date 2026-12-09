// The bench's install step of his sign-in (piece 16's SPEC §4, §2 item 7): one account under his address — a password
// minted as the logins' are, the address confirmed — made with the platform's admin key over the bench's loopback API
// (`the-sign-in-service.ts`); its file written whole (`the-ceos-file.ts`); then bound to the CEO's row of os.principals,
// in one transaction, as the owner of os, on the row flagged CEO whose sign-in is empty: exactly one row, or nothing
// kept. Only on an instance whose chain holds the table and the door that recognises him, and whose sign-in service
// says sign-up is disabled; never a rebinding: a row bound to a sign-in this step's file does not name for this
// instance refuses it. Run again, it makes nothing. An account under his address that no row is bound to — a run that
// died between the making and the binding — is taken up when the file names it for this instance and its password
// signs in, and is otherwise removed and made again. [choice] No account is bound before its password has signed in;
// and CEO_BOUND — on the first call and on every later one — is said only once the way is proven end to end: the
// file's password signs in as the account the row holds, and the door os.fn_is_ceo() answers that fresh session true
// over the bench's data API. Each proof signs out at once: the step leaves an account he can sign in with, and no
// session. A row the proof fails on stays as it is — never unbound, never repaired: the step is refused, and a later
// call proves again.
import { DatabaseError, escapeIdentifier } from "pg";
import type { Client } from "pg";
import { assertFoundationTarget } from "./guard.ts";
import { instanceStatus } from "./instance.ts";
import { readInstances } from "./instances.ts";
import { assertTheHostLock } from "./lock.ts";
import type { HostLock } from "./lock.ts";
import { overTcp } from "./make.ts";
import { oneLine, step } from "./run.ts";
import { CEO_ADDRESS, defaultCeoPath, readTheCeosFile, writeTheCeosFile } from "./the-ceos-file.ts";
import type { TheCeosFile } from "./the-ceos-file.ts";
import { minted } from "./the-logins-file.ts";
import { TheServiceRefused, makeAnAccount, removeAnAccount, signUpIsDisabled, signsIn, whatTheDoorAnswersHim } from "./the-sign-in-service.ts";
import type { Credentials } from "./the-sign-in-service.ts";

export { CEO_ADDRESS, defaultCeoPath };

type CeoRefusal = "no-instance" | "no-chain" | "no-ceo-row" | "sign-up-open" | "bound-to-another" | "platform-refused" | "no-secret";

/**
 * A refusal of the step — its six reasons of SPEC §4 — or of the reading of its file, `no-secret`. It says a fault, never
 * a secret. Two reasons say more than their names: `no-instance` is also the answer when what stands is not the bench's
 * made instance — a stack the bench's list does not explain, or a make that has not finished (the status `foreign`);
 * `bound-to-another` is also the answer when the step's file cannot name the row's sign-in — lost, of a mode other than
 * 600, not of the shape the step writes, or written for another instance. Two faults are no refusal of the step's own
 * and keep the contracts they have today: a lock timeout of the binding's transaction (SQLSTATE 55P03) is a general
 * failure — its line the server's message and SQLSTATE, exit 1 — and a target the guard refuses is the guard's
 * `TARGET_REFUSED reason=<reason>`, exit 4 (decisions.ts, answerOf).
 */
export class CeoRefused extends Error {
  readonly reason: CeoRefusal;
  constructor(reason: CeoRefusal) {
    super(`CEO_REFUSED ${reason}`);
    this.name = "CeoRefused";
    this.reason = reason;
  }
}

/**
 * What a test signs in as him with (SPEC §5 T1): his address and his password from the step's file, when it stands and
 * names the instance the bench recorded as made — the record the guard decides by. CeoRefused("no-secret") otherwise.
 * Never printed by the bench itself.
 */
export function ceoSignIn(ceoPath: string = defaultCeoPath()): { email: string; password: string } {
  const file = readTheCeosFile(ceoPath);
  const recorded = readInstances();
  if (file === undefined || recorded.length !== 1 || recorded[0]?.sysid !== file.sysid) throw new CeoRefused("no-secret");
  return { email: file.email, password: file.password };
}

// Whether the chain stands as far as his sign-in needs it: its table of who acts, and the door that recognises him
// (the third auditor's item 7). `no-chain` is said before anything of the platform is asked: nothing made, nothing bound.
const THE_CHAIN_STANDS =
  "select pg_catalog.to_regclass('os.principals') is not null and pg_catalog.to_regprocedure('os.fn_is_ceo()') is not null as stands";

// The CEO's row as the installer reads it — it reads every schema through the platform's pg_read_all_data: the sign-in
// it holds, and whether an account of that id stands under his address in the sign-in service's own table.
const THE_CEOS_ROW = `
select p.sign_in::pg_catalog.text as sign_in,
       exists (select 1 from auth.users u where u.id = p.sign_in and pg_catalog.lower(u.email::pg_catalog.text) = $1) as account_stands
  from os.principals p
 where p.is_ceo`;

// Every account under his address in the sign-in service's own table, and whether a row of os.principals is bound to it.
const THE_ACCOUNTS_UNDER_HIS_ADDRESS = `
select u.id::pg_catalog.text as id, exists (select 1 from os.principals p where p.sign_in = u.id) as bound
  from auth.users u
 where pg_catalog.lower(u.email::pg_catalog.text) = $1`;

// The account to bind, seen again in the binding's own transaction, as the installer — which may write the service's
// table, so may hold a row of it — before the role is set, and held to the commit: a removal of it waits (the third
// auditor's item 8).
const THE_ACCOUNT_STANDS = `
select u.id from auth.users u
 where u.id = $1::pg_catalog.uuid and pg_catalog.lower(u.email::pg_catalog.text) = $2
   for key share of u`;

// The binding, as the owner of os — the installer may SET that role and does not inherit it: the account's id on the
// row flagged CEO whose sign-in is empty.
const BIND = "update os.principals set sign_in = $1::pg_catalog.uuid where is_ceo and sign_in is null";
const HOW_MANY_CEO_ROWS = "select count(*)::pg_catalog.int4 as rows from os.principals where is_ceo";

type TheRow = { signIn: string | null; accountStands: boolean };
type AnAccount = { id: string; bound: boolean };

/** The CEO's row: `no-chain` when the table or the door does not stand, `no-ceo-row` when no row is flagged CEO. */
async function theCeosRow(conn: Client): Promise<TheRow> {
  const { rows: chain } = await conn.query<{ stands: boolean }>(THE_CHAIN_STANDS);
  if (chain[0]?.stands !== true) throw new CeoRefused("no-chain");
  const { rows } = await conn.query<{ sign_in: string | null; account_stands: boolean }>(THE_CEOS_ROW, [CEO_ADDRESS]);
  const [row] = rows;
  if (row === undefined) throw new CeoRefused("no-ceo-row");
  return { signIn: row.sign_in, accountStands: row.account_stands };
}

/** `work` of the platform's: its refusal said on stderr in its own words, which hold no secret, and the step refused `platform-refused`. */
async function byThePlatform<T>(work: () => T | Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (failure) {
    if (!(failure instanceof TheServiceRefused)) throw failure;
    process.stderr.write(`[bench] ${oneLine(failure.message)}\n`);
    throw new CeoRefused("platform-refused");
  }
}

/** The sign-in service's own settings say sign-up is disabled — or `sign-up-open`. */
async function theSignUpIsClosed(): Promise<void> {
  if (!(await signUpIsDisabled())) throw new CeoRefused("sign-up-open");
}

/**
 * The row bound already (SPEC §2 item 7: never a rebinding): the credentials the file holds for it, when the file names
 * its sign-in for this instance and its account stands under his address; `bound-to-another` when the file does not
 * name it. The row is not touched.
 */
function theBindingThatStands(signIn: string, accountStands: boolean, named: TheCeosFile | undefined): Credentials {
  if (named?.sign_in !== signIn) throw new CeoRefused("bound-to-another");
  if (!accountStands) throw new TheServiceRefused("the account the CEO's row is bound to does not stand under his address");
  return named;
}

/** The one account under his address, and whether a row is bound to it — or none; more than one is the platform's fault. */
async function theAccountUnderHisAddress(conn: Client): Promise<AnAccount | undefined> {
  const { rows } = await conn.query<AnAccount>(THE_ACCOUNTS_UNDER_HIS_ADDRESS, [CEO_ADDRESS]);
  if (rows.length > 1) throw new TheServiceRefused(`${rows.length} accounts stand under the CEO's address; the step makes one`);
  return rows[0];
}

/**
 * The account to bind and the credentials that sign in as it (SPEC §4). One a dead run left under his address is taken
 * up when the file names it for this instance and its password signs in, and removed otherwise; one bound to another
 * row refuses the step. Else a new one: made with the admin key, its file written whole, seen alone and unbound in the
 * instance's own table — the guarded one, so the API that made it is this instance's — and signed in with its
 * password. Each making and removal is done by a child that holds the host lock, asked of the kernel first; so is the
 * file's writing, by this process.
 */
async function anAccountToBind(conn: Client, lock: HostLock, sysid: string, named: TheCeosFile | undefined): Promise<{ id: string; credentials: Credentials }> {
  const left = await theAccountUnderHisAddress(conn);
  if (left?.bound === true) throw new CeoRefused("bound-to-another");
  if (left !== undefined) {
    if (named?.sign_in === left.id && (await signsIn(named, left.id))) return { id: left.id, credentials: named };
    await removeAnAccount(lock, left.id);
  }
  const credentials = { email: CEO_ADDRESS, password: minted() };
  const id = await makeAnAccount(lock, credentials.email, credentials.password);
  assertTheHostLock(lock);
  writeTheCeosFile({ sysid, ...credentials, sign_in: id });
  const made = await theAccountUnderHisAddress(conn);
  if (made?.id !== id || made.bound) throw new TheServiceRefused("the account the admin API made does not stand alone and unbound under his address in the instance");
  if (!(await signsIn(credentials, id))) throw new TheServiceRefused("the account the admin API made does not sign in with its password");
  return { id, credentials };
}

/**
 * The binding (SPEC §4), in one transaction that waits for a row no longer than 5 s — it runs under the host lock and
 * must not wait for ever behind another session's open transaction: exactly one row bound, or nothing kept. Before the
 * update the account is seen again under his address and held to the commit; gone, nothing is kept and the step is the
 * platform's refusal. An update that met no row found the row bound or taken away since it was read, and the step is
 * refused by what stands now. The server's refusal is passed on as its primary message and its SQLSTATE alone, as the
 * install step passes it.
 */
async function bind(conn: Client, id: string): Promise<void> {
  await conn.query("begin");
  try {
    await conn.query("set local lock_timeout = '5s'");
    const { rowCount: stands } = await conn.query(THE_ACCOUNT_STANDS, [id, CEO_ADDRESS]);
    if (stands !== 1) throw new TheServiceRefused("the account to bind no longer stands under his address in the instance; nothing was bound");
    await conn.query(`set local role ${escapeIdentifier("os_owner")}`);
    const { rowCount } = await conn.query(BIND, [id]);
    if (rowCount !== 1) {
      const { rows } = await conn.query<{ rows: number }>(HOW_MANY_CEO_ROWS);
      throw new CeoRefused(rows[0]?.rows === 0 ? "no-ceo-row" : "bound-to-another");
    }
    await conn.query("commit");
  } catch (failure) {
    await conn.query("rollback").catch(() => undefined);
    if (failure instanceof DatabaseError) throw new Error(`${failure.message} (${failure.code ?? "no SQLSTATE"})`);
    throw failure;
  }
}

/**
 * The way, end to end: the credentials sign in as the account the row holds, and the door os.fn_is_ceo() answers that
 * fresh session true over the bench's data API — or the platform's refusal, its fault in words. Nothing is changed.
 */
async function theWayIsProven(credentials: Credentials, signIn: string): Promise<void> {
  const answered = await whatTheDoorAnswersHim(credentials, signIn);
  if (answered === "does-not-sign-in") throw new TheServiceRefused("the step's file does not sign in as the account the CEO's row is bound to; the row is left as it is");
  if (!answered) throw new TheServiceRefused("the door os.fn_is_ceo() answered false to his fresh session; the row is left bound");
}

/**
 * The step (SPEC §4), under a held host lock: an instance stands; on one connection to it, guarded before its first
 * statement, the chain's table and door are seen and the CEO's row is read; the sign-in service says sign-up is
 * disabled; then a row bound already is proven as it stands, or an account is found or made, the row bound to it, and
 * the way proven. On a new instance the order is `instance up`, `chain up`, `instance logins`, `instance ceo`.
 */
export async function bindTheCeo(lock: HostLock): Promise<{ signIn: string; sysid: string }> {
  assertTheHostLock(lock);
  if ((await instanceStatus()).state !== "standing") throw new CeoRefused("no-instance");
  return overTcp(async (conn) => {
    const { sysid } = await assertFoundationTarget(conn);
    const { signIn: bound, accountStands } = await theCeosRow(conn);
    await step("the sign-in service and its settings", () => byThePlatform(theSignUpIsClosed));
    const file = readTheCeosFile();
    const named = file?.sysid === sysid ? file : undefined;
    const { signIn, credentials } =
      bound === null
        ? await aNewBinding(conn, lock, sysid, named)
        : { signIn: bound, credentials: await byThePlatform(() => theBindingThatStands(bound, accountStands, named)) };
    await step("his sign-in and the door", () => byThePlatform(() => theWayIsProven(credentials, signIn)));
    return { signIn, sysid };
  });
}

/** An empty row bound: the account found or made, then the binding — each a step said on stderr. */
async function aNewBinding(conn: Client, lock: HostLock, sysid: string, named: TheCeosFile | undefined): Promise<{ signIn: string; credentials: Credentials }> {
  const { id, credentials } = await step("the CEO's account", () => byThePlatform(() => anAccountToBind(conn, lock, sysid, named)));
  assertTheHostLock(lock);
  await step("the CEO's row bound", () => byThePlatform(() => bind(conn, id)));
  return { signIn: id, credentials };
}
