import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { A_TYPE_OF_ITS_OWN, IN_THE_CLOCK, inOrder } from "../fixtures/the-catalogue.ts";

// Piece 10's SPEC §5 T1.3: the engine's rights in os_clock are the seventeen of §2.4 and nothing else, and nobody
// else holds anything there. Two instruments, both the catalogue's: the ACLs themselves, entry by entry, and the
// has_*_privilege questions, which also answer for what a role holds through PUBLIC or a membership. Both say a right
// the same way — `<who>: <PRIVILEGE> on <what>` — so one list written by hand from §2.4 is what each must equal.

/** SPEC §2.4, by hand: what os_engine holds, and on what. */
const THE_SEVENTEEN: Record<string, string[]> = {
  "schema os_clock": ["USAGE"],
  "table version": ["SELECT", "UPDATE"],
  "table queue": ["SELECT", "INSERT", "UPDATE"],
  "function create_queue(text, jsonb)": ["EXECUTE"],
  "table schedule": ["SELECT"],
  "table job_common": ["SELECT", "INSERT", "UPDATE", "DELETE"],
  "table job": ["SELECT", "INSERT", "UPDATE"],
  "table job_dependency": ["SELECT", "DELETE"],
};

const THE_ENGINES_RIGHTS = Object.entries(THE_SEVENTEEN)
  .flatMap(([held, privileges]) => privileges.map((privilege) => `os_engine: ${privilege} on ${held}`))
  .sort();

/** SPEC §5 T1.3: who holds nothing in os_clock — the three other logins, PUBLIC, and the bench's three API roles. */
const HOLDING_NOTHING = ["os_executor", "os_intake", "os_reader", "public", "anon", "authenticated", "service_role"];

const A_FUNCTION = "'function ' || p.proname::text || '(' || pg_catalog.oidvectortypes(p.proargtypes) || ')'";
const A_RELATION = "case when c.relkind in ('r', 'p') then 'table ' else 'relation ' end || c.relname::text";

/**
 * Every ACL entry of os_clock whose grantee is not the object's owner — the schema, every relation, column, function
 * and type. An ACL the catalogue holds as null is read as the default it stands for (`acldefault`): a function's
 * null ACL is PUBLIC's EXECUTE, which exploding the null alone would never show.
 */
const THE_ENTRIES_OF_OTHERS = `
with entries as (
  select 'schema ' || n.nspname::text as held, n.nspowner as owner, a.grantee, a.privilege_type, a.is_grantable
    from pg_catalog.pg_namespace n, pg_catalog.aclexplode(coalesce(n.nspacl, pg_catalog.acldefault('n', n.nspowner))) a
   where n.oid = ${IN_THE_CLOCK}
  union all
  select ${A_RELATION}, c.relowner, a.grantee, a.privilege_type, a.is_grantable
    from pg_catalog.pg_class c, pg_catalog.aclexplode(coalesce(c.relacl, pg_catalog.acldefault('r', c.relowner))) a
   where c.relnamespace = ${IN_THE_CLOCK}
  union all
  select 'column ' || c.relname::text || '.' || att.attname::text, c.relowner, a.grantee, a.privilege_type, a.is_grantable
    from pg_catalog.pg_class c join pg_catalog.pg_attribute att on att.attrelid = c.oid, pg_catalog.aclexplode(att.attacl) a
   where c.relnamespace = ${IN_THE_CLOCK}
  union all
  select ${A_FUNCTION}, p.proowner, a.grantee, a.privilege_type, a.is_grantable
    from pg_catalog.pg_proc p, pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
   where p.pronamespace = ${IN_THE_CLOCK}
  union all
  select 'type ' || t.typname::text, t.typowner, a.grantee, a.privilege_type, a.is_grantable
    from pg_catalog.pg_type t,
         pg_catalog.aclexplode(case when ${A_TYPE_OF_ITS_OWN} then coalesce(t.typacl, pg_catalog.acldefault('T', t.typowner)) else t.typacl end) a
   where t.typnamespace = ${IN_THE_CLOCK}
)
select case when e.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(e.grantee)::text end
       || ': ' || e.privilege_type || ' on ' || e.held || case when e.is_grantable then ' WITH GRANT OPTION' else '' end
  from entries e where e.grantee <> e.owner`;

/** Every privilege a schema, a table (PostgreSQL 17) and a column know. */
const ON_A_SCHEMA = ["USAGE", "CREATE"];
const ON_A_TABLE = ["SELECT", "INSERT", "UPDATE", "DELETE", "TRUNCATE", "REFERENCES", "TRIGGER", "MAINTAIN"];
const ON_A_COLUMN = ["SELECT", "INSERT", "UPDATE", "REFERENCES"];

/**
 * What the catalogue answers each of the roles holds in os_clock, however it comes to hold it: on the schema, on
 * every table, on a column of one where the table itself is not held, on every function, on every type of its own.
 */
const HELD_BY = `
with asked as (select r from unnest($1::text[]) as roles(r)),
held as (
  select r, p as privilege, 'schema os_clock' as held from asked, unnest($2::text[]) as known(p)
   where pg_catalog.has_schema_privilege(r, 'os_clock', p)
  union all
  select r, p, 'table ' || c.relname::text from asked, pg_catalog.pg_class c, unnest($3::text[]) as known(p)
   where c.relnamespace = ${IN_THE_CLOCK} and c.relkind in ('r', 'p') and pg_catalog.has_table_privilege(r, c.oid, p)
  union all
  select r, p, 'a column of ' || c.relname::text from asked, pg_catalog.pg_class c, unnest($4::text[]) as known(p)
   where c.relnamespace = ${IN_THE_CLOCK} and c.relkind in ('r', 'p')
     and pg_catalog.has_any_column_privilege(r, c.oid, p) and not pg_catalog.has_table_privilege(r, c.oid, p)
  union all
  select r, 'EXECUTE', ${A_FUNCTION} from asked, pg_catalog.pg_proc p
   where p.pronamespace = ${IN_THE_CLOCK} and pg_catalog.has_function_privilege(r, p.oid, 'EXECUTE')
  union all
  select r, 'USAGE', 'type ' || t.typname::text from asked, pg_catalog.pg_type t
   where t.typnamespace = ${IN_THE_CLOCK} and ${A_TYPE_OF_ITS_OWN} and pg_catalog.has_type_privilege(r, t.oid, 'USAGE')
)
select h.r || ': ' || h.privilege || ' on ' || h.held from held h`;

const heldBy = (roles: readonly string[]): Promise<string[]> =>
  onTheInstance((installer) => inOrder(installer, HELD_BY, [roles, ON_A_SCHEMA, ON_A_TABLE, ON_A_COLUMN]));

export function theLoginsRights(aCase: Step): void {
  aCase("T1.3 the login's rights are the list — exactly: by the ACLs themselves (aclexplode over the schema, every relation, column, function and type of os_clock) the only grantee beside the owner is os_engine, and its entries are the seventeen of §2.4, none grantable", LOOK_MS, async () => {
    expect(THE_ENGINES_RIGHTS).toHaveLength(17);
    expect(await onTheInstance((installer) => inOrder(installer, THE_ENTRIES_OF_OTHERS))).toEqual(THE_ENGINES_RIGHTS);
  });

  aCase("T1.3 nobody else holds anything: by has_*_privilege os_executor, os_intake, os_reader, PUBLIC, anon, authenticated and service_role hold nothing on the schema, a table, a column, a function or the type — and the same questions answer the seventeen, and no more, for os_engine", LOOK_MS, async () => {
    expect(await heldBy(HOLDING_NOTHING)).toEqual([]);
    // The instrument is seen to say yes — and to say it for exactly the list.
    expect(await heldBy(["os_engine"])).toEqual(THE_ENGINES_RIGHTS);
  });
}
