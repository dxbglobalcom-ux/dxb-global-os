// The separation's lines of the cluster's roles (piece 7's SPEC §4): `role` and `member` — every one, spelled as the
// snapshot spells the chain's (`snapshot/roles.ts`) —, `power` and `becomes`.
import type { Client } from "pg";
import { MEMBER_LINE, ROLE_LINE } from "../snapshot/roles.ts";
import { linesOf, role } from "../snapshot/sql.ts";
import type { Covered } from "../snapshot/sql.ts";

const ROLES = `
select ${ROLE_LINE} as line
  from pg_catalog.pg_roles r`;

const MEMBERS = `
select ${MEMBER_LINE} as line
  from pg_catalog.pg_auth_members m`;

// The three powers a predefined role `g` gives: a role `r` holds one as a superuser, or by inheritance from `g` —
// `USAGE`, the predefined role's privileges without SET ROLE. Never said of the predefined role itself. A superuser
// is one line a power, `by superuser`, whatever else it is a member of.
const POWERS_OF_A_PREDEFINED_ROLE = `
select 'power ' || ${role("r.oid")} || ' ' || w.power || ' by ' || case when r.rolsuper then 'superuser' else ${role("g.oid")} end as line
  from (values ('reads-all', 'pg_read_all_data'), ('writes-all', 'pg_write_all_data'), ('signals', 'pg_signal_backend')) as w (power, predefined)
  join pg_catalog.pg_roles g on g.rolname::pg_catalog.text = w.predefined
  join pg_catalog.pg_roles r on r.oid <> g.oid and (r.rolsuper or pg_catalog.pg_has_role(r.oid, g.oid, 'USAGE'))`;

// A power no predefined role gives: a role `r` holds it as a superuser, or by its own attribute.
const powerOfAnAttribute = (power: string, attribute: string): string => `
select 'power ' || ${role("r.oid")} || ' ${power} by ' || case when r.rolsuper then 'superuser' else 'attribute' end as line
  from pg_catalog.pg_roles r
 where r.rolsuper or ${attribute}`;

// Row security is passed by a superuser, or by the attribute BYPASSRLS — no predefined role gives it.
const PASSES_ROW_SECURITY = powerOfAnAttribute("passes-row-security", "r.rolbypassrls");

// Every change is read by a superuser, or by the attribute REPLICATION (§10.1): logical decoding asks no table privilege.
const READS_CHANGES = powerOfAnAttribute("reads-changes", "r.rolreplication");

// Every pair with a chain role (`$1`) on either side where the first may SET ROLE to the second: a role outside to a
// chain role, a chain role to any other. The role itself is left out; a superuser may become every role.
const BECOMES = `
select 'becomes ' || ${role("r.oid")} || ' ' || ${role("b.oid")} as line
  from pg_catalog.pg_roles r
  join pg_catalog.pg_roles b on b.oid <> r.oid
 where (r.oid = any ($1::pg_catalog.oid[]) or b.oid = any ($1::pg_catalog.oid[]))
   and pg_catalog.pg_has_role(r.oid, b.oid, 'SET')`;

/** `role`, `member`, `power` and `becomes` lines of every role of the cluster. */
export async function roleLines(conn: Client, { roles }: Covered): Promise<string[]> {
  const lines: string[] = [];
  for (const sql of [ROLES, MEMBERS, POWERS_OF_A_PREDEFINED_ROLE, PASSES_ROW_SECURITY, READS_CHANGES]) lines.push(...(await linesOf(conn, sql)));
  lines.push(...(await linesOf(conn, BECOMES, [roles])));
  return lines;
}
