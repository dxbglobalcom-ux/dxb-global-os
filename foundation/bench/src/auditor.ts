// The auditor's read login (piece 13's SPEC §7): a login of the bench's, never of the chain's — no file of the chain
// names it, and the chain's commands never make it — made by a call of the bench's own on a standing instance once
// the chain is up, so that the stage's audit reads the chain's three schemas whole and writes nothing. Its reach is
// given by grants named one by one, each by its object's owner — never by membership in the platform's
// pg_read_all_data, which reads the platform's own schemas with them (§7.2). Its password is minted here and kept in
// a file of its own by the logins' file's rules (`the-logins-file.ts`); the server is sent a SCRAM verifier only, by
// the install step's own means (`logins.ts`). Run again, the call repairs (§7.6 item 7): the role's attributes, its
// grants and its verifier are put back to the contract, and nothing the call did not give is taken away — a widened
// auditor is not this call's to find; the bench command's last look is. What it put back is read back from the
// catalogue before it answers, and what is not there refuses it (§9.2 item 1): AUDITOR_SET is never said on trust.
import { join } from "node:path";
import { DatabaseError, escapeIdentifier } from "pg";
import type { Client } from "pg";
import { stateDirectory } from "./bench.ts";
import { assertFoundationTarget } from "./guard.ts";
import { instanceStatus } from "./instance.ts";
import { assertTheHostLock } from "./lock.ts";
import type { HostLock } from "./lock.ts";
import { addressWith, inATransactionForVerifiers, setTheVerifier, whoComesIn } from "./logins.ts";
import { overTcp } from "./make.ts";
import { oneLine, step } from "./run.ts";
import { OF_THE_MINTED_FORM, isAClusterIdentifier, minted, readAFileOfPasswords, writeAFileOfPasswords } from "./the-logins-file.ts";

/** Its name (§7.1 [choice]): not `os_…` — the chain's names are the chain's. */
export const AUDITOR = "dxb_bench_auditor";

type AuditorRefusal = "no-instance" | "no-chain" | "not-granted" | "cannot-log-in" | "no-secret";

/** A refusal of the call — `no-instance`, `no-chain`, `not-granted`, `cannot-log-in` — or of the reading of its file, `no-secret`. */
export class AuditorRefused extends Error {
  readonly reason: AuditorRefusal;
  constructor(reason: AuditorRefusal) {
    super(`AUDITOR_REFUSED ${reason}`);
    this.name = "AuditorRefused";
    this.reason = reason;
  }
}

// ——— Its file (§7.3) ———

/** `auditor.json` beside the logins' file, in the bench's state directory (mode 700). */
const defaultAuditorPath = (): string => join(stateDirectory, "auditor.json");

/** What the call takes from its file: the instance the file was written for, and the auditor's password. */
type TheAuditorsFile = { sysid: string; password: string };

/**
 * The file's instance and password, when it holds exactly what the call writes — `sysid`, a cluster identifier;
 * `role`, the auditor's name; `password`, one of the minted form — or nothing. The file is judged whole.
 */
function asTheCallWritesIt(content: Record<string, unknown>): TheAuditorsFile | undefined {
  if (Object.keys(content).sort().join(",") !== "password,role,sysid") return undefined;
  const { sysid, role, password } = content;
  if (!isAClusterIdentifier(sysid) || role !== AUDITOR || typeof password !== "string" || !OF_THE_MINTED_FORM.test(password)) return undefined;
  return { sysid, password };
}

/** The file, read by the logins' file's rules and judged by its own shape — or nothing when it does not stand. */
function readTheAuditorsFile(path: string): TheAuditorsFile | undefined {
  const content = readAFileOfPasswords(path);
  return content === undefined ? undefined : asTheCallWritesIt(content);
}

/**
 * The password the call gives the auditor: the file's, when it stands and names this instance — the file is then not
 * written; otherwise a new one, the file replaced whole. So every password the server is sent a verifier of is one
 * the call minted, and the file holds it before the server is sent anything of it.
 */
function passwordKeptOrMinted(sysid: string): string {
  const path = defaultAuditorPath();
  const standing = readTheAuditorsFile(path);
  if (standing?.sysid === sysid) return standing.password;
  const password = minted();
  writeAFileOfPasswords(path, { sysid, role: AUDITOR, password });
  return password;
}

/**
 * The address the stage's audit logs in with: the bench's own, with the auditor as its user and the file's password
 * as its password — read from `auditorPath`, the state directory's file when none is given (§7.3: the package's one
 * function for it, as `loginConnectionString` is for the four). AuditorRefused("no-secret") when that file does not
 * stand. Never printed by the bench itself.
 */
export function auditorConnectionString(auditorPath: string = defaultAuditorPath()): string {
  const file = readTheAuditorsFile(auditorPath);
  if (file === undefined) throw new AuditorRefused("no-secret");
  return addressWith(AUDITOR, file.password);
}

// ——— Its reach (§7.2, as §7.6 items 1–3 and 9 read it) ———

const THE_ROLE = escapeIdentifier(AUDITOR);

/** The chain's three schemas: what "os whole" means (piece 13's SPEC §3 decision 2). */
const THE_THREE: readonly string[] = ["os", "os_clock", "os_chain"];

// How many of the three stand: all three, or there is nothing to read whole yet (§7.1, `no-chain`).
const HOW_MANY_OF_THE_THREE_STAND = "select count(*)::pg_catalog.int4 as standing from pg_catalog.pg_namespace where nspname::pg_catalog.text = any ($1::pg_catalog.text[])";

// Whether a role of the auditor's name stands — it is made, or its attributes are put back — and whether it holds a
// date it stops coming in at.
const HOW_IT_STANDS = `select exists (select 1 from pg_catalog.pg_roles where rolname::pg_catalog.text = $1) as stands,
       exists (select 1 from pg_catalog.pg_roles where rolname::pg_catalog.text = $1 and rolvaliduntil is not null and rolvaliduntil <> 'infinity') as expires`;

// The attributes of §7.2 items 1 and 3, and of §9.2 item 1, said on every call: LOGIN and INHERIT, BYPASSRLS — "reads
// whole" must not hang on the day's row policies (§7.6 item 2) — none of CREATEDB, CREATEROLE, REPLICATION, and no
// connection limit. NOSUPERUSER is said when the role is made and never again: the platform refuses its installer,
// which is no superuser, an ALTER ROLE that names SUPERUSER, and any ALTER ROLE of a role a superuser made one
// (measured 2026-12-07, 42501 both) — so such an auditor refuses the call; it is never taken as it stands. VALID UNTIL
// is said back only to a role that holds a date: 'infinity' is the platform's one spelling of none once one was said
// (`valid until null` is 42601, measured 2026-12-08), and a role that never held one keeps none. No setting of its own
// is said (§7.6 item 9: no default_transaction_read_only).
const ITS_ATTRIBUTES = "login inherit nocreatedb nocreaterole noreplication bypassrls connection limit -1";
const MAKE_IT = `create role ${THE_ROLE} nosuperuser ${ITS_ATTRIBUTES}`;
const PUT_ITS_ATTRIBUTES_BACK = `alter role ${THE_ROLE} ${ITS_ATTRIBUTES}`;
const AND_NO_DATE = " valid until 'infinity'";

/**
 * USAGE on the schemas, and SELECT on every relation standing in them now — tables, partitioned tables and their
 * partitions, views, and sequences, which `all tables` does not hold — none with the grant option. A relation added
 * later is read once the call is run again (§7.2).
 */
function grantsIn(schemas: readonly string[]): string[] {
  const named = schemas.map(escapeIdentifier).join(", ");
  return [
    `grant usage on schema ${named} to ${THE_ROLE}`,
    `grant select on all tables in schema ${named} to ${THE_ROLE}`,
    `grant select on all sequences in schema ${named} to ${THE_ROLE}`,
  ];
}

// Each grant is given by its object's owner (§7.6 item 3): the installer's own in os_chain, said as itself; then the
// owner of os's in os and os_clock, said after `set local role` — the installer may SET that role and does not
// inherit it, and a grant it says as itself on that role's objects grants nothing (measured: 01007). So the owner's
// come last, and the transaction ends as the owner.
const AS_THE_INSTALLER = grantsIn(["os_chain"]);
const BECOMING_THE_OWNER_OF_OS = `set local role ${escapeIdentifier("os_owner")}`;
const AS_THE_OWNER_OF_OS = grantsIn(["os", "os_clock"]);

/**
 * A grant given — or, when the server refuses its grantor every privilege it names on an object of the schema
 * (42501), not given, the transaction going on: whether the grants stand is the read-back's to say, not the grant's.
 * A grant the server skips with a warning (01007, a privilege held without its grant option) is the same case.
 */
async function aGrant(conn: Client, grant: string): Promise<void> {
  await conn.query("savepoint a_grant");
  try {
    await conn.query(grant);
  } catch (refusal) {
    if (!(refusal instanceof DatabaseError) || refusal.code !== "42501") throw refusal;
    await conn.query("rollback to savepoint a_grant");
    process.stderr.write(`[bench] the server granted nothing for "${grant}" (42501): ${oneLine(refusal.message)}\n`);
  }
  await conn.query("release savepoint a_grant");
}

// The read-back (§9.2 item 1): what is not as the contract says, one item each — the role's attributes; USAGE on each
// of the three schemas, and SELECT on every relation of them that takes one, each granted to the auditor itself (an
// entry of the object's ACL naming it, never PUBLIC's). Read in the call's own transaction, before its commit.
const NOT_AS_THE_CONTRACT_SAYS = `
select said from (
  select 'its attributes' as said from pg_catalog.pg_roles r
   where r.rolname::pg_catalog.text = $1
     and not (r.rolcanlogin and not r.rolsuper and r.rolinherit and not r.rolcreatedb and not r.rolcreaterole and not r.rolreplication
              and r.rolbypassrls and r.rolconnlimit = -1 and (r.rolvaliduntil is null or r.rolvaliduntil = 'infinity'))
  union all
  select 'usage on schema ' || pg_catalog.quote_ident(n.nspname) from pg_catalog.pg_namespace n
   where n.nspname::pg_catalog.text = any ($2::pg_catalog.text[])
     and not exists (select 1 from pg_catalog.aclexplode(n.nspacl) a where a.grantee = pg_catalog.to_regrole($1) and a.privilege_type = 'USAGE')
  union all
  select 'select on ' || pg_catalog.format('%I.%I', n.nspname, c.relname)
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
   where n.nspname::pg_catalog.text = any ($2::pg_catalog.text[]) and c.relkind in ('r', 'p', 'v', 'm', 'f', 'S')
     and not exists (select 1 from pg_catalog.aclexplode(c.relacl) a where a.grantee = pg_catalog.to_regrole($1) and a.privilege_type = 'SELECT')
) s order by said collate "C"`;

/** The read-back: nothing missing, or the call refused `not-granted` — what is missing said in the log, never in the line. */
async function assertItStandsAsTheContractSays(conn: Client): Promise<void> {
  const { rows } = await conn.query<{ said: string }>(NOT_AS_THE_CONTRACT_SAYS, [AUDITOR, THE_THREE]);
  if (rows.length === 0) return;
  process.stderr.write(`[bench] ${AUDITOR} does not stand as the contract says: ${rows.map((row) => row.said).join(", ")}\n`);
  throw new AuditorRefused("not-granted");
}

/**
 * The role made, or its attributes put back; its verifier of `password` set; its grants given; and all of it read
 * back — in one transaction whose settings keep the verifier out of the server's log (the install step's): all of it,
 * or none, and AUDITOR_REFUSED not-granted rolls it back. Nothing is revoked: what the call did not give, it does not
 * take away.
 */
async function putItAsTheContractSays(conn: Client, password: string): Promise<void> {
  await inATransactionForVerifiers(conn, async () => {
    const { rows } = await conn.query<{ stands: boolean; expires: boolean }>(HOW_IT_STANDS, [AUDITOR]);
    const [how] = rows;
    await conn.query(how?.stands !== true ? MAKE_IT : `${PUT_ITS_ATTRIBUTES_BACK}${how.expires ? AND_NO_DATE : ""}`);
    await setTheVerifier(conn, AUDITOR, password);
    for (const grant of AS_THE_INSTALLER) await aGrant(conn, grant);
    await conn.query(BECOMING_THE_OWNER_OF_OS);
    for (const grant of AS_THE_OWNER_OF_OS) await aGrant(conn, grant);
    await assertItStandsAsTheContractSays(conn);
  });
}

/** All three schemas stand — or the call is refused `no-chain`, before its file or anything of the server is touched. */
async function assertTheChainStands(conn: Client): Promise<void> {
  const { rows } = await conn.query<{ standing: number }>(HOW_MANY_OF_THE_THREE_STAND, [THE_THREE]);
  if (rows[0]?.standing !== THE_THREE.length) throw new AuditorRefused("no-chain");
}

/**
 * After the commit, the proof that the call did what it says, as the install step proves the four: the auditor comes
 * in over TCP with its own address, through the one rule, and is itself. When it does not, the call is refused
 * `cannot-log-in`, its role, verifier and grants standing as set; why is said on stderr in one word — never a
 * message, which may hold the address.
 */
async function assertItComesIn(): Promise<void> {
  const came = await whoComesIn(auditorConnectionString);
  if ("who" in came && came.who === AUDITOR) return;
  process.stderr.write(`[bench] ${AUDITOR} did not come in as itself (${"refused" in came ? came.refused : "another role"})\n`);
  throw new AuditorRefused("cannot-log-in");
}

/**
 * The call (§7.1), under a held host lock: an instance stands; on one connection to it, guarded before its first
 * statement, the chain's three schemas stand; the file holds the auditor's password before the server is sent
 * anything of it; the role, its verifier and its grants are set and read back in one transaction; and the auditor
 * then comes in.
 */
export async function setTheAuditor(lock: HostLock): Promise<{ role: string; sysid: string }> {
  assertTheHostLock(lock);
  if ((await instanceStatus()).state !== "standing") throw new AuditorRefused("no-instance");
  const sysid = await overTcp(async (conn) => {
    const identity = await assertFoundationTarget(conn);
    await assertTheChainStands(conn);
    assertTheHostLock(lock);
    const password = passwordKeptOrMinted(identity.sysid);
    assertTheHostLock(lock);
    await step("the auditor's role, its verifier and its grants", () => putItAsTheContractSays(conn, password));
    return identity.sysid;
  });
  await step("the auditor comes in", assertItComesIn);
  return { role: AUDITOR, sysid };
}
