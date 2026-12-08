// The functions pass's first act at each file (piece 14's SPEC §6.3 item 2): every grant of EXECUTE on the file's
// function but its owner's is taken back before the file's text runs, in the pass's one transaction — so the function is
// never without the grants its file gives it, and after a green run they are what its file says: no database's past
// widens them. A grant the pass's role cannot take back fails the pass at that file, by name. Measured first (piece 14's
// evidence/14fix-N-measured.out, -2.out): a revoke by the owner takes a grant the owner made or the superuser made (the
// superuser grants as the owner); one by another role takes nothing back — refused when it holds nothing on the
// function, a warning when it holds EXECUTE, silence when it holds the grant option. Schema USAGE is not touched: a
// schema's grants are the snapshot's to judge.
import { DatabaseError } from "pg";
import type { Client } from "pg";
import { asTheFiles, becomingTheOwnerOfOs, endThePass } from "./one-pass.ts";
import { namedBy } from "./passes.ts";
import type { PassFile } from "./passes.ts";

// Every item of every row of `os` that carries the file's name — a name standing under two signatures is two rows, and
// both are taken; the manifest then refuses the pass, and the taking is rolled back with it — whose grantee is not the
// row's owner. An ACL never written stands for the built-in default, PUBLIC's EXECUTE among it: aclexplode reads no item
// of a NULL ACL (measured), so the default is read in its place. Every catalogue name is spelled with its schema.
const BESIDE_THE_OWNER = `
  from pg_catalog.pg_proc p
 cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
 where p.pronamespace = pg_catalog.to_regnamespace('os') and p.proname = $1::pg_catalog.name and a.grantee <> p.proowner`;

// One revoke for each row and grantee, its text made by the server — the routine by regprocedure, PUBLIC as the key
// word, a role's name through quote_ident — never spliced here. `routine` names a function, a procedure and an
// aggregate alike; `cascade` takes with a grant what its grantee gave on it, which the server refuses to leave
// (2BP01, measured).
const THE_REVOKES = `
select distinct pg_catalog.format('revoke execute on routine %s from %s cascade', p.oid::pg_catalog.regprocedure,
         case when a.grantee = 0 then 'public' else pg_catalog.quote_ident(pg_catalog.pg_get_userbyid(a.grantee)::pg_catalog.text) end) as statement
${BESIDE_THE_OWNER}`;

// What stands after them, each item as the pass's message says it: the routine, the grantee, the grantor.
const STILL_STANDING = `
select p.oid::pg_catalog.regprocedure::pg_catalog.text || ' to '
       || case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::pg_catalog.text end
       || ' by ' || pg_catalog.pg_get_userbyid(a.grantor)::pg_catalog.text as item
${BESIDE_THE_OWNER}`;

/** The server's refusal of a revoke to a role that holds no privilege on the routine (measured). */
const INSUFFICIENT_PRIVILEGE = "42501";

/** Ascending by code unit, so the order hangs on no locale. */
const ascending = (said: readonly string[]): string[] => [...said].sort();

/**
 * One revoke in a savepoint of its own: refused for want of privilege, it leaves its grant standing — to be named with
 * the others that stand — and the transaction usable. Any other refusal of the server's is thrown on.
 */
async function revokedOrLeftStanding(conn: Client, revoke: string): Promise<void> {
  await conn.query("savepoint os_chain_revoke");
  try {
    await conn.query(revoke);
  } catch (failure) {
    if (!(failure instanceof DatabaseError && failure.code === INSUFFICIENT_PRIVILEGE)) throw failure;
    await conn.query("rollback to savepoint os_chain_revoke");
  }
  await conn.query("release savepoint os_chain_revoke");
}

/**
 * Takes every grant on the file's function but its owner's, as the pass's role — the owner of `os`, said as `set role`
 * when the session is not it already, as the file's own text is run (piece 5's SPEC §5). Nothing to take, nothing said.
 * The revokes are statements of the file's: a `set role` refused, or a revoke refused but for want of privilege, ends
 * the pass at that file with the server's message. Then the role is put back, and what still stands beside the owner
 * ends the pass at that file: `the pass cannot revoke these grants on os.<name>: [<routine> to <grantee> by <grantor>, …]`.
 */
export async function takeBackTheGrants(conn: Client, file: PassFile): Promise<void> {
  const name = namedBy(file);
  const revokes = ascending((await conn.query<{ statement: string }>(THE_REVOKES, [name])).rows.map(({ statement }) => statement));
  if (revokes.length === 0) return;
  const asTheOwner = await becomingTheOwnerOfOs(conn, "set role");
  await asTheFiles("functions", file.name, async () => {
    if (asTheOwner !== undefined) await conn.query(asTheOwner);
    for (const revoke of revokes) await revokedOrLeftStanding(conn, revoke);
  });
  await conn.query("reset role");
  const standing = ascending((await conn.query<{ item: string }>(STILL_STANDING, [name])).rows.map(({ item }) => item));
  if (standing.length > 0) {
    endThePass({ state: "pass-failed", pass: "functions", file: file.name, message: `the pass cannot revoke these grants on os.${name}: [${standing.join(", ")}]` });
  }
}
