import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { A_TYPE_OF_ITS_OWN, IN_THE_CLOCK, inOrder } from "../fixtures/the-catalogue.ts";

// Piece 10's SPEC §5 T1.3: the engine's rights in os_clock are the eighteen of §2.4 as §9.3 corrected them and
// nothing else, and nobody else holds anything there. Two instruments, both the catalogue's: the ACLs themselves,
// entry by entry, and the has_*_privilege questions, which also answer for what a role holds through PUBLIC or a
// membership. Both say a right the same way — `<who>: <PRIVILEGE> on <what>`, a column as `column <table>.<column>` —
// so one list written by hand is what each must equal.

/** SPEC §2.4 and §9.3, by hand: what os_engine holds, and on what — of version, SELECT and the two marks of its loops. */
const THE_EIGHTEEN: Record<string, string[]> = {
  "schema os_clock": ["USAGE"],
  "table version": ["SELECT"],
  "column version.cron_on": ["UPDATE"],
  "column version.flow_on": ["UPDATE"],
  "table queue": ["SELECT", "INSERT", "UPDATE"],
  "function create_queue(text, jsonb)": ["EXECUTE"],
  "table schedule": ["SELECT"],
  "table job_common": ["SELECT", "INSERT", "UPDATE", "DELETE"],
  "table job": ["SELECT", "INSERT", "UPDATE"],
  "table job_dependency": ["SELECT", "DELETE"],
};

const THE_ENGINES_RIGHTS = Object.entries(THE_EIGHTEEN)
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
 * every table, on each column of one where the table itself is not held — every column has_any_column_privilege
 * would look at, named — on every function, on every type of its own.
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
  select r, p, 'column ' || c.relname::text || '.' || att.attname::text
    from asked, pg_catalog.pg_class c join pg_catalog.pg_attribute att on att.attrelid = c.oid and att.attnum > 0 and not att.attisdropped,
         unnest($4::text[]) as known(p)
   where c.relnamespace = ${IN_THE_CLOCK} and c.relkind in ('r', 'p')
     and pg_catalog.has_column_privilege(r, c.oid, att.attnum, p) and not pg_catalog.has_table_privilege(r, c.oid, p)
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

/** Every default ACL of any role that names os_clock, as `<role> <pg_default_acl's letter for the kind> <the ACL>`. */
const THE_DEFAULTS_FOR_THE_CLOCK = `
select pg_catalog.pg_get_userbyid(d.defaclrole)::text || ' ' || d.defaclobjtype::text || ' ' || d.defaclacl::text
  from pg_catalog.pg_default_acl d where d.defaclnamespace = ${IN_THE_CLOCK}`;

export function theLoginsRights(aCase: Step): void {
  aCase("T1.3 the login's rights are the list — exactly: by the ACLs themselves (aclexplode over the schema, every relation, column, function and type of os_clock) the only grantee beside the owner is os_engine, and its entries are the eighteen of §2.4 and §9.3 — on version SELECT of the table and UPDATE of the columns cron_on and flow_on alone — none grantable", LOOK_MS, async () => {
    expect(THE_ENGINES_RIGHTS).toHaveLength(18);
    expect(await onTheInstance((installer) => inOrder(installer, THE_ENTRIES_OF_OTHERS))).toEqual(THE_ENGINES_RIGHTS);
  });

  aCase("T1.3 nobody else holds anything: by has_*_privilege os_executor, os_intake, os_reader, PUBLIC, anon, authenticated and service_role hold nothing on the schema, a table, a column, a function or the type — and the same questions answer the eighteen, each column named, and no more, for os_engine", LOOK_MS, async () => {
    expect(await heldBy(HOLDING_NOTHING)).toEqual([]);
    // The instrument is seen to say yes — and to say it for exactly the list.
    expect(await heldBy(["os_engine"])).toEqual(THE_ENGINES_RIGHTS);
  });

  aCase("T1.3 and nothing is handed out later by a default: no default ACL of any role names os_clock (pg_default_acl) — the question seen to say yes inside a transaction rolled back, where os_owner sets one for os_engine", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await inOrder(installer, THE_DEFAULTS_FOR_THE_CLOCK)).toEqual([]);
      const whileOneIsSet = await rolledBack(installer, async () => {
        await installer.query("set local role os_owner");
        await installer.query("alter default privileges in schema os_clock grant select on tables to os_engine");
        return inOrder(installer, THE_DEFAULTS_FOR_THE_CLOCK);
      });
      expect(whileOneIsSet).toEqual(["os_owner r {os_engine=r/os_owner}"]);
      expect(await inOrder(installer, THE_DEFAULTS_FOR_THE_CLOCK)).toEqual([]);
    });
  });
}
