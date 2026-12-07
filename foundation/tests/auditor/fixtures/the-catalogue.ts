// How the cases read the catalogue (SPEC §7.4 items 2 and 3): who the auditor is, as the installer reads it; what
// stands in the three schemas; and what a session reads of the chain's definitions, labels, policies and grants. All
// of it only reads.
import type { Client } from "pg";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { THE_THREE } from "./the-lists.ts";

/** What `said` selects, ascending by code unit: an order a case spells must not hang on the database's collation. */
const ascending = (said: string): string => `select said from (${said}) s order by said collate "C"`;

/** The attributes of SPEC §7.2 items 1 and 3, as one line: `login=… superuser=… createdb=… createrole=… replication=… bypassrls=…`. */
export const attributesOf = (installer: Client, role: string): Promise<string[]> =>
  columnOf(
    installer,
    `select 'login=' || a.rolcanlogin || ' superuser=' || a.rolsuper || ' createdb=' || a.rolcreatedb || ' createrole=' || a.rolcreaterole
            || ' replication=' || a.rolreplication || ' bypassrls=' || a.rolbypassrls
       from pg_catalog.pg_authid a where a.rolname = $1`,
    [role],
  );

/** Every membership row in which the role is the member — the roles it is a member of. */
export const membershipsOf = (installer: Client, role: string): Promise<string[]> =>
  columnOf(installer, ascending("select m.roleid::regrole::text as said from pg_catalog.pg_auth_members m where m.member = pg_catalog.to_regrole($1)"), [role]);

/** Every membership row of the role — who is a member of it, granted by whom, and with which of the three options. */
export const membersOf = (installer: Client, role: string): Promise<string[]> =>
  columnOf(
    installer,
    ascending(`select m.member::regrole::text || ' by ' || m.grantor::regrole::text || ' admin=' || m.admin_option || ' inherit=' || m.inherit_option || ' set=' || m.set_option as said
                 from pg_catalog.pg_auth_members m where m.roleid = pg_catalog.to_regrole($1)`),
    [role],
  );

/**
 * Every dependency of the cluster on the role (pg_shdepend, every database's): `<type> <object>` — `a` for an entry of
 * an ACL, `o` for an owner, `r` for a policy's role, `i` for an initial privilege — an object of another database said
 * by that database's oid. An ownership, a grant, a policy naming it anywhere in the cluster is one row here.
 */
export const sharedDependenciesOn = (installer: Client, role: string): Promise<string[]> =>
  columnOf(
    installer,
    ascending(`select d.deptype::text || ' ' || case when d.dbid = 0 then 'shared ' || d.classid::regclass::text || ' ' || d.objid::text
                                              when d.dbid = (select oid from pg_catalog.pg_database where datname = pg_catalog.current_database())
                                                then pg_catalog.pg_describe_object(d.classid, d.objid, d.objsubid)
                                              else 'in database ' || d.dbid::text end as said
                 from pg_catalog.pg_shdepend d where d.refclassid = 'pg_catalog.pg_authid'::regclass and d.refobjid = pg_catalog.to_regrole($1)`),
    [role],
  );

/** The role's default privileges: rows it owns in pg_default_acl, and entries naming it in anyone's. */
export const defaultPrivilegesOf = (installer: Client, role: string): Promise<string[]> =>
  columnOf(
    installer,
    ascending(`select 'of its own ' || r.defaclobjtype::text as said from pg_catalog.pg_default_acl r where r.defaclrole = pg_catalog.to_regrole($1)
               union all
               select 'given it by ' || r.defaclrole::regrole::text || ' on ' || r.defaclobjtype::text from pg_catalog.pg_default_acl r
                cross join lateral pg_catalog.aclexplode(r.defaclacl) i where i.grantee = pg_catalog.to_regrole($1)`),
    [role],
  );

/** The role's settings, every database's. */
export const settingsOf = (installer: Client, role: string): Promise<string[]> =>
  columnOf(installer, ascending("select r.setdatabase::text || ' ' || pg_catalog.array_to_string(r.setconfig, ' | ') as said from pg_catalog.pg_db_role_setting r where r.setrole = pg_catalog.to_regrole($1)"), [role]);

const IN_THE_THREE = "n.nspname = any($1::text[])";

/** What stands in the three schemas, as the catalogue says it — each kind sorted by code unit. */
export async function whatStandsInTheThree(client: Client): Promise<Record<string, string[]>> {
  const three = [[...THE_THREE]];
  return {
    schemas: await columnOf(client, ascending("select n.nspname::text || ' ' || n.nspowner::regrole::text as said from pg_catalog.pg_namespace n where " + IN_THE_THREE), three),
    // What a SELECT reads: tables, partitioned tables, views, materialized views, foreign tables, sequences. Indexes and
    // TOAST tables are a relation's own appendages, and a row type is its relation's.
    relations: await columnOf(
      client,
      ascending(`select pg_catalog.format('%I.%I', n.nspname, c.relname) || ' ' || c.relkind::text || ' ' || c.relowner::regrole::text as said
                   from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
                  where ${IN_THE_THREE} and c.relkind in ('r', 'p', 'v', 'm', 'f', 'S')`),
      three,
    ),
    functions: await columnOf(
      client,
      ascending(`select pg_catalog.format('%I.%I(%s)', n.nspname, p.proname, pg_catalog.oidvectortypes(p.proargtypes)) || ' ' || p.prokind::text || ' ' || p.proowner::regrole::text as said
                   from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where ${IN_THE_THREE}`),
      three,
    ),
    // Every type that is not a relation's row type nor an array of another.
    types: await columnOf(
      client,
      ascending(`select pg_catalog.format('%I.%I', n.nspname, t.typname) || ' ' || t.typtype::text || ' ' || t.typowner::regrole::text as said
                   from pg_catalog.pg_type t join pg_catalog.pg_namespace n on n.oid = t.typnamespace
                  where ${IN_THE_THREE} and t.typrelid = 0 and not (t.typcategory = 'A' and t.typelem <> 0)`),
      three,
    ),
  };
}

/** Each function's whole definition as the server writes it, `<signature>` then its text — by name: a reading that rests on USAGE of its schema. */
export const definitionsOn = (client: Client, signatures: readonly string[]): Promise<string[]> =>
  columnOf(client, "select pg_catalog.pg_get_functiondef(f::regprocedure) from unnest($1::text[]) with ordinality as asked(f, at) order by at", [[...signatures]]);

/** The enum's labels in their order, its type named: a reading that rests on USAGE of its schema. */
export const labelsOn = (client: Client, type: string): Promise<string[]> =>
  columnOf(client, "select e.enumlabel::text from pg_catalog.pg_enum e where e.enumtypid = $1::regtype order by e.enumsortorder", [type]);

/** The view's definition as the server writes it. */
export const viewDefinitionOn = (client: Client, view: string): Promise<string[]> => columnOf(client, "select pg_catalog.pg_get_viewdef($1::regclass, true)", [view]);

/** Every policy of the database, `<name> on <relation> <command>: using <expression or -> check <expression or ->`. */
export const policiesOn = (client: Client): Promise<string[]> =>
  columnOf(
    client,
    ascending(`select p.polname::text || ' on ' || p.polrelid::regclass::text || ' ' || p.polcmd::text || ': using '
                      || coalesce(pg_catalog.pg_get_expr(p.polqual, p.polrelid), '-') || ' check ' || coalesce(pg_catalog.pg_get_expr(p.polwithcheck, p.polrelid), '-') as said
                 from pg_catalog.pg_policy p`),
  );

/** Every ACL on an object of the three schemas — the schemas', the relations' and their columns', the functions', the types' — as the server stores it: `<object> <acl>`. */
export const grantsOn = (client: Client): Promise<string[]> =>
  columnOf(
    client,
    ascending(`select 'schema ' || n.nspname::text || ' ' || coalesce(n.nspacl::text, 'default') as said from pg_catalog.pg_namespace n where ${IN_THE_THREE}
               union all
               select 'relation ' || pg_catalog.format('%I.%I', n.nspname, c.relname) || ' ' || coalesce(c.relacl::text, 'default')
                 from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace where ${IN_THE_THREE}
               union all
               select 'column ' || pg_catalog.format('%I.%I.%I', n.nspname, c.relname, a.attname) || ' ' || a.attacl::text
                 from pg_catalog.pg_attribute a join pg_catalog.pg_class c on c.oid = a.attrelid join pg_catalog.pg_namespace n on n.oid = c.relnamespace
                where ${IN_THE_THREE} and a.attacl is not null
               union all
               select 'function ' || pg_catalog.format('%I.%I(%s)', n.nspname, p.proname, pg_catalog.oidvectortypes(p.proargtypes)) || ' ' || coalesce(p.proacl::text, 'default')
                 from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where ${IN_THE_THREE}
               union all
               select 'type ' || pg_catalog.format('%I.%I', n.nspname, t.typname) || ' ' || coalesce(t.typacl::text, 'default')
                 from pg_catalog.pg_type t join pg_catalog.pg_namespace n on n.oid = t.typnamespace where ${IN_THE_THREE}`),
    [[...THE_THREE]],
  );
