// The snapshot's lines of the chain's roles (piece 6a's SPEC §4.3): `role`, `member`, `role-setting`.
import type { Client } from "pg";
import { flag, linesOf, role, settingSaid } from "./sql.ts";
import type { Covered } from "./sql.ts";

/**
 * The `role` line of a row `r` of `pg_roles` — never `pg_authid`: the password column is not read, nor whether one is
 * set. A time a role is valid until is a setting, not an act; read under the transaction's UTC and ISO. Piece 7's
 * separation text spells every role of the cluster so (its SPEC §4).
 */
export const ROLE_LINE = `'role ' || pg_catalog.quote_ident(r.rolname) || ' super ' || ${flag("r.rolsuper")} || ' inherit ' || ${flag("r.rolinherit")}
       || ' createrole ' || ${flag("r.rolcreaterole")} || ' createdb ' || ${flag("r.rolcreatedb")} || ' login ' || ${flag("r.rolcanlogin")}
       || ' replication ' || ${flag("r.rolreplication")} || ' bypassrls ' || ${flag("r.rolbypassrls")}
       || ' connlimit ' || r.rolconnlimit::pg_catalog.text || ' validuntil ' || coalesce(r.rolvaliduntil::pg_catalog.text, '-')`;

// Each chain role's attributes.
const ROLES = `
select ${ROLE_LINE} as line
  from pg_catalog.pg_roles r
 where r.oid = any ($1::pg_catalog.oid[])`;

/**
 * The `member` line of a row `m` of `pg_auth_members`: one row is one grant, by one grantor. Piece 7's separation text
 * spells every membership so (its SPEC §4).
 */
export const MEMBER_LINE = `'member ' || ${role("m.roleid")} || ' has ' || ${role("m.member")} || ' admin ' || ${flag("m.admin_option")}
       || ' inherit ' || ${flag("m.inherit_option")} || ' set ' || ${flag("m.set_option")} || ' by ' || ${role("m.grantor")}`;

// Each membership with a chain role on either side.
const MEMBERS = `
select ${MEMBER_LINE} as line
  from pg_catalog.pg_auth_members m
 where m.roleid = any ($1::pg_catalog.oid[]) or m.member = any ($1::pg_catalog.oid[])`;

// Each setting of each row whose role is a chain role or all roles (0), in this database or all (0): `*` for all.
// The value of a name that holds a dot is `<hidden>`, said by the server — so it never leaves it (SPEC §4.3, fact 7).
const ROLE_SETTINGS = `
select 'role-setting ' || case when s.setrole = 0 then '*' else ${role("s.setrole")} end
       || ' in ' || case when s.setdatabase = 0 then '*' else pg_catalog.quote_ident(d.datname) end
       || ' ' || ${settingSaid("c.item")} as line
  from pg_catalog.pg_db_role_setting s
  left join pg_catalog.pg_database d on d.oid = s.setdatabase
 cross join lateral pg_catalog.unnest(s.setconfig) as c (item)
 where (s.setrole = 0 or s.setrole = any ($1::pg_catalog.oid[]))
   and (s.setdatabase = 0 or d.datname = pg_catalog.current_database())`;

/** `role`, `member` and `role-setting` lines of the chain's roles. */
export async function roleLines(conn: Client, { roles }: Covered): Promise<string[]> {
  return [...(await linesOf(conn, ROLES, [roles])), ...(await linesOf(conn, MEMBERS, [roles])), ...(await linesOf(conn, ROLE_SETTINGS, [roles]))];
}
