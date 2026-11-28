// The separation's lines of privileges and ownership (piece 7's SPEC §4): `grant`, `owner`, `default-acl` and
// `default-acl-none` — each one that crosses the line between the new side and everything else — and `definer`, how a
// routine its `grant` lines name runs (piece 7b's SPEC §9.1 C3). The holders and the spelling of an item are the
// snapshot's own (`snapshot/grants.ts`); what is said here is only which of them is a line.
import type { Client } from "pg";
import { HOLDERS, THE_COVERED_SETS, columnGrantsWhere, defaultAclsWhere, grantsWhere, itemsWhere } from "../snapshot/grants.ts";
import type { Holder } from "../snapshot/grants.ts";
import { linesOf, role } from "../snapshot/sql.ts";
import type { Covered } from "../snapshot/sql.ts";

/** Where a row `o` of a kind that stands in a schema says its schema — a schema's is itself — and its owner. */
type Placed = { schema: string; owner: string };

const A_RELATION: Placed = { schema: "o.relnamespace", owner: "o.relowner" };
const A_ROUTINE: Placed = { schema: "o.pronamespace", owner: "o.proowner" };

/** The kinds whose objects stand in a schema: the ones that can be on the new side, and that an `owner` line names (§4). */
const PLACED: Partial<Record<Holder["kind"], Placed>> = {
  schema: { schema: "o.oid", owner: "o.nspowner" },
  relation: A_RELATION,
  function: A_ROUTINE,
};

/**
 * §4's "left out": whether the schema `namespace` is one of the three the catalogue itself stands in, shared by
 * nature. A temporary schema is left out by every holder's own `ofTheKind`.
 */
export const sharedByNature = (namespace: string): string => `(
  select shared_n.nspname in ('pg_catalog', 'information_schema', 'pg_toast')
    from pg_catalog.pg_namespace shared_n where shared_n.oid = ${namespace})`;

/** §4's two sides, in the one place they are told apart: whether the schema `namespace` is the new side's (`k.schemas`). */
export const onTheNewSide = (namespace: string): string => `(${namespace} = any (k.schemas))`;

/**
 * §4's line between the two sides, in the one place it is asked: whether the role `who` — an item's grantee, or the
 * owner — named on a row that stands in `schema` crosses it. On the new side (`k.schemas`), a role that is not the
 * chain's (`k.roles`), PUBLIC among them. Outside, a chain role or PUBLIC — and nothing in a schema §4 leaves out. A
 * kind that stands in no schema is outside. An owner is never PUBLIC: of an owner the same question asks the role
 * alone.
 */
function crossesTheLine(who: string, schema?: string): string {
  const fromOutside = `(${who} = 0 or ${who} = any (k.roles))`;
  if (schema === undefined) return fromOutside;
  return `case when ${onTheNewSide(schema)} then ${who} <> all (k.roles) else ${fromOutside} and not ${sharedByNature(schema)} end`;
}

/**
 * §4's `grant` line of an object, in the one place it is chosen: whether an item `a` of an object of this kind is one
 * — its grantee crosses the line from where the object stands.
 */
const isAGrantLine = ({ kind }: Holder): string => crossesTheLine("a.grantee", PLACED[kind]?.schema);

/** The `owner` lines of this kind: each object whose owner crosses the line, spelled as its `grant` lines spell it. */
const ownersOf = ({ kind, object, catalogue, ofTheKind }: Holder, { schema, owner }: Placed): string => `${THE_COVERED_SETS}
select 'owner ${kind} ' || ${object} || ' ' || ${role(owner)} as line
  from k, ${catalogue} o
 where ${ofTheKind} and ${crossesTheLine(owner, schema)}`;

// Every holder of the snapshot's but the type: USAGE on a type is left out on both sides (§4).
const GRANTS_AND_OWNERS = HOLDERS.filter(({ kind }) => kind !== "type").flatMap((holder) => {
  const placed = PLACED[holder.kind];
  const grants = grantsWhere(holder, isAGrantLine(holder));
  return placed === undefined ? [grants] : [grants, ownersOf(holder, placed)];
});

/**
 * The `definer` lines (piece 7b's SPEC §9.1 C3): each SECURITY DEFINER routine `o` that a `grant` line names — asked
 * of those lines' own rows, so none for a routine no `grant` line names —, once however many name it, spelled as they
 * spell it. A `grant function` line does not say how its routine runs, nor that it is a procedure.
 */
const definersOf = (routines: Holder): string => `${THE_COVERED_SETS}
select distinct 'definer ' || case when o.prokind = 'p' then 'procedure' else 'function' end || ' ' || ${routines.object}
       || ' owner ' || ${role(A_ROUTINE.owner)} as line${itemsWhere(routines, `o.prosecdef and (${isAGrantLine(routines)})`)}`;

// The routines are the snapshot's holder of the kind `function`, the procedures among them.
const DEFINERS = HOLDERS.filter(({ kind }) => kind === "function").map(definersOf);

const COLUMN_GRANTS = columnGrantsWhere(crossesTheLine("a.grantee", A_RELATION.schema));

// Every row that is global — schema 0 — or stands in a new-side schema, whoever's it is and whoever it names.
const DEFAULT_ACLS = defaultAclsWhere("d.defaclnamespace = 0 or d.defaclnamespace = any (k.schemas)");

/** Every `grant`, `owner`, `definer`, `default-acl` and `default-acl-none` line of the separation. */
export async function grantLines(conn: Client, { schemas, roles }: Covered): Promise<string[]> {
  const lines: string[] = [];
  for (const sql of [...GRANTS_AND_OWNERS, ...DEFINERS, COLUMN_GRANTS, DEFAULT_ACLS]) lines.push(...(await linesOf(conn, sql, [schemas, roles])));
  return lines;
}
