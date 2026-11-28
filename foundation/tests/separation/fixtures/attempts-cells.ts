// What a role holds outside its own side, privilege by privilege, and what PUBLIC was granted there — two readings of
// the catalogue that do not share a method (piece 7's SPEC §6.C.4): the first asks has_*_privilege for the role, the
// second reads the ACL items whose grantee is PUBLIC, stored or the owner's default. Read as the installer. Types are
// left out, as SPEC §4 leaves them out.
import type { Client } from "pg";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { rolledBack } from "./attempts-forms.ts";
import { DEFINERS_OF_THE_OLD_APPLICATION } from "./text-measured.ts";

/** One privilege on one object: `kind` is schema, table (a view too), column, sequence or function. */
export type Cell = { kind: string; schema: string; object: string; privilege: string };

/** A cell as a case writes it down: `<kind> <object> <privilege>`. */
export const cellSaid = (cell: Cell): string => `${cell.kind} ${cell.object} ${cell.privilege}`;

const IN_THE_SCHEMAS = "n.nspname = any($1::text[])";
const RELATION = "pg_catalog.format('%I.%I', n.nspname, c.relname)";
const COLUMN = "pg_catalog.format('%I.%I.%I', n.nspname, c.relname, a.attname)";
const ROUTINE = "pg_catalog.format('%I.%I(%s)', n.nspname, p.proname, pg_catalog.oidvectortypes(p.proargtypes))";
const CLASSES = "pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace";
const COLUMNS = `${CLASSES} join pg_catalog.pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped`;
const ROUTINES = "pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace";

// Every true answer of has_*_privilege for $2. A column's cell is said only where the table's own does not say it.
const HELD = `
select 'schema' as kind, n.nspname::text as schema, pg_catalog.quote_ident(n.nspname) as object, w.privilege
  from pg_catalog.pg_namespace n cross join unnest(array['USAGE', 'CREATE']) as w(privilege)
 where ${IN_THE_SCHEMAS} and pg_catalog.has_schema_privilege($2::name, n.oid, w.privilege)
union all
select 'table', n.nspname::text, ${RELATION}, w.privilege
  from ${CLASSES} cross join unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN']) as w(privilege)
 where ${IN_THE_SCHEMAS} and c.relkind in ('r', 'p', 'v', 'm', 'f') and pg_catalog.has_table_privilege($2::name, c.oid, w.privilege)
union all
select 'column', n.nspname::text, ${COLUMN}, w.privilege
  from ${COLUMNS} cross join unnest(array['SELECT', 'INSERT', 'UPDATE', 'REFERENCES']) as w(privilege)
 where ${IN_THE_SCHEMAS} and c.relkind in ('r', 'p', 'v', 'm', 'f')
   and pg_catalog.has_column_privilege($2::name, c.oid, a.attnum, w.privilege) and not pg_catalog.has_table_privilege($2::name, c.oid, w.privilege)
union all
select 'sequence', n.nspname::text, ${RELATION}, w.privilege
  from ${CLASSES} cross join unnest(array['USAGE', 'SELECT', 'UPDATE']) as w(privilege)
 where ${IN_THE_SCHEMAS} and c.relkind = 'S' and pg_catalog.has_sequence_privilege($2::name, c.oid, w.privilege)
union all
select 'function', n.nspname::text, ${ROUTINE}, 'EXECUTE'
  from ${ROUTINES}
 where ${IN_THE_SCHEMAS} and pg_catalog.has_function_privilege($2::name, p.oid, 'EXECUTE')`;

// Every ACL item whose grantee is PUBLIC (role 0), an object with no stored ACL read by its owner's default.
const OF_PUBLIC = `
select 'schema' as kind, n.nspname::text as schema, pg_catalog.quote_ident(n.nspname) as object, i.privilege_type::text as privilege
  from pg_catalog.pg_namespace n cross join lateral pg_catalog.aclexplode(coalesce(n.nspacl, pg_catalog.acldefault('n', n.nspowner))) i
 where ${IN_THE_SCHEMAS} and i.grantee = 0
union all
select case when c.relkind = 'S' then 'sequence' else 'table' end, n.nspname::text, ${RELATION}, i.privilege_type::text
  from ${CLASSES}
 cross join lateral pg_catalog.aclexplode(coalesce(c.relacl, pg_catalog.acldefault(case when c.relkind = 'S' then 's' else 'r' end::"char", c.relowner))) i
 where ${IN_THE_SCHEMAS} and c.relkind in ('r', 'p', 'v', 'm', 'f', 'S') and i.grantee = 0
union all
select 'column', n.nspname::text, ${COLUMN}, i.privilege_type::text
  from ${COLUMNS} cross join lateral pg_catalog.aclexplode(a.attacl) i
 where ${IN_THE_SCHEMAS} and i.grantee = 0
union all
select 'function', n.nspname::text, ${ROUTINE}, i.privilege_type::text
  from ${ROUTINES} cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) i
 where ${IN_THE_SCHEMAS} and i.grantee = 0`;

/**
 * A reading as the installer in one snapshot, under an empty search_path: a function's argument types are spelled
 * alike in every statement of it, and an object a service of the bench makes meanwhile is in all of them or in none.
 */
const read = <T>(work: (installer: Client) => Promise<T>): Promise<T> =>
  onTheInstance((installer) =>
    rolledBack(
      installer,
      async () => {
        await installer.query("select pg_catalog.set_config('search_path', '', true)");
        return work(installer);
      },
      "begin transaction isolation level repeatable read, read only",
    ),
  );

/**
 * In `schemas`: every privilege `role` holds on a schema, relation, column, sequence or function, and beside them
 * those among them that are no item granted to PUBLIC — none, for a role that holds nothing of its own there.
 */
export const heldBy = (role: string, schemas: readonly string[]): Promise<{ held: Cell[]; besidePublic: string[] }> =>
  read(async (installer) => {
    const held = (await installer.query<Cell>(HELD, [[...schemas], role])).rows;
    const ofPublic = new Set((await installer.query<Cell>(OF_PUBLIC, [[...schemas]])).rows.map(cellSaid));
    return { held, besidePublic: held.map(cellSaid).filter((cell) => !ofPublic.has(cell)) };
  });

// A definer function is open when its schema gives USAGE and it gives EXECUTE — to PUBLIC by the ACL items, to the
// role by has_*_privilege. Said `<function> returns <trigger|another type> public=<true|false> role=<true|false>`.
const DEFINERS = `
select ${ROUTINE} || ' returns ' || case when p.prorettype = 'pg_catalog.trigger'::pg_catalog.regtype then 'trigger' else 'another type' end
       || ' public=' || o.of_public::text || ' role=' || o.of_role::text
  from ${ROUTINES}
 cross join lateral (select
         exists (select 1 from pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) i where i.grantee = 0 and i.privilege_type = 'EXECUTE')
           and exists (select 1 from pg_catalog.aclexplode(coalesce(n.nspacl, pg_catalog.acldefault('n', n.nspowner))) i where i.grantee = 0 and i.privilege_type = 'USAGE') as of_public,
         pg_catalog.has_function_privilege($2::name, p.oid, 'EXECUTE') and pg_catalog.has_schema_privilege($2::name, n.oid, 'USAGE') as of_role) o
 where ${IN_THE_SCHEMAS} and p.prosecdef and (o.of_public or o.of_role)`;

/** Every SECURITY DEFINER function of `schemas` that PUBLIC or `role` may call, sorted by code unit. */
export const definersOpenTo = (role: string, schemas: readonly string[]): Promise<string[]> =>
  read(async (installer) => (await columnOf(installer, DEFINERS, [[...schemas], role])).sort());

/**
 * The 22 definer functions of the old application the chain's third file closed to PUBLIC (piece 7b's SPEC §3 fact 3),
 * as the catalogue spells a function here: `oidvectortypes` puts a space after an argument's comma, a grant line none.
 */
export const CLOSED_DEFINERS: readonly string[] = DEFINERS_OF_THE_OLD_APPLICATION.map((name) => name.replaceAll(",", ", "));

/**
 * A definer function of the old application the old chain itself restricts (`20260712010000`): closed to PUBLIC and to
 * anon, held by name by others — the one a case opens and closes again.
 */
export const RESTRICTED_BY_THE_OLD_CHAIN = "public.resolve_setting(text, uuid)";

/** A routine's stored ACL as the server writes it — NULL for one that has none. Its ACL as it was: equal before a plant and after it is taken back. */
export const storedAclOf = (routine: string): Promise<unknown> =>
  onTheInstance((installer) => valueOf(installer, "select proacl::text from pg_catalog.pg_proc where oid = $1::regprocedure", [routine]));

const DEFINER_ROUTINES = `select ${ROUTINE} from ${ROUTINES} where ${IN_THE_SCHEMAS} and p.prosecdef`;

// A third reading, which looks at no ACL item: has_function_privilege for every role of the cluster, and for PUBLIC —
// whom the function takes by the name `public` — on every definer routine, whatever its kind. One line a true cell.
const MAY_EXECUTE = `
select w.said || ' ' || ${ROUTINE}
  from ${ROUTINES}
 cross join (select r.rolname::text as said, r.rolname as asked from pg_catalog.pg_roles r union all select 'PUBLIC', 'public') w
 where ${IN_THE_SCHEMAS} and p.prosecdef and pg_catalog.has_function_privilege(w.asked, p.oid, 'EXECUTE')`;

/** Who may execute which definer routine: every role and PUBLIC against every routine, the true cells said `<role> <routine>`; each list sorted by code unit. */
export type DefinerMatrix = { roles: string[]; routines: string[]; held: string[] };

/** The matrix of the definer routines of `schemas`, read in one snapshot. */
export const definerMatrixOf = (schemas: readonly string[]): Promise<DefinerMatrix> =>
  read(async (installer) => ({
    roles: [...(await columnOf(installer, "select rolname::text from pg_catalog.pg_roles")), "PUBLIC"].sort(),
    routines: (await columnOf(installer, DEFINER_ROUTINES, [[...schemas]])).sort(),
    held: (await columnOf(installer, MAY_EXECUTE, [[...schemas]])).sort(),
  }));

/**
 * Pure. Every cell two matrices do not hold alike, sorted: `lost: <role> <routine>` for one only the first holds,
 * `gained: <role> <routine>` for one only the second — none, when nobody lost a call and nobody gained one.
 */
export function cellsChanged(before: DefinerMatrix, after: DefinerMatrix): string[] {
  const [heldBefore, heldAfter] = [new Set(before.held), new Set(after.held)];
  return [
    ...before.held.filter((cell) => !heldAfter.has(cell)).map((cell) => `lost: ${cell}`),
    ...after.held.filter((cell) => !heldBefore.has(cell)).map((cell) => `gained: ${cell}`),
  ].sort();
}
