// What the catalogue predicts for one role, read as the installer (piece 7's SPEC §6.C.2): every relation, sequence
// and function of the schemas asked for, each operation spelled as fixtures/attempts-forms.ts spells it, beside the
// answer the server must give — "allowed", or the refusal word for word: the schema's before the object's. An attempt
// is a prediction and what the server answered; the two differing is a mismatch, and names itself.
import type { Client } from "pg";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { ALLOWED, FORMS, answerTo, refusedAtTheSchema, rolledBack, type Operation, type Write } from "./attempts-forms.ts";

export type Predicted = {
  operation: Operation;
  /** The object as a statement spells it; a function with its argument types. */
  object: string;
  schema: string;
  statement: string;
  /** What the server must answer. */
  says: string;
  /** Why a sweep sends no statement: the catalogue permits it, and it would touch a row, advance a sequence or run another's code — or it is a function of `net`. */
  untried?: string;
};

export type Attempt = Predicted & { answered: string };

/** What is tried, as a case writes it down: `<operation> <object>`. */
export const named = (one: Predicted): string => `${one.operation} ${one.object}`;

/** An attempt as a case writes it down: `<operation> <object> → <answer>`. */
export const said = (attempt: Attempt): string => `${named(attempt)} → ${attempt.answered}`;

/** Every attempt the server answered otherwise than the catalogue predicted. */
export const mismatches = (attempts: readonly Attempt[]): string[] =>
  attempts.filter((attempt) => attempt.answered !== attempt.says).map((attempt) => `${said(attempt)}, where the catalogue says ${attempt.says}`);

type Held = { object: string; schema: string; bare: string; usage: boolean };
type Relation = Held & { kind: string; column: string; fires: boolean; select: boolean; truncate: boolean } & Record<Write | `takes_${Write}`, boolean> &
  Record<`owner_${"select" | Write}`, string | null>;
type Sequence = Held & { select: boolean; advance: boolean; update: boolean };
type Routine = Held & { arguments: string[]; execute: boolean };

// A view's writes are operations only where the server says the view takes them (bits 8, 4, 16 of
// pg_relation_is_updatable, INSTEAD OF triggers counted): where it does not, the rewriter refuses with 55000 before
// any privilege is looked at. `fires`: a trigger or a rule of the relation's own would run on a statement of no rows.
// A view that is not security_invoker has a second half: its owner must hold the same privilege on every relation its
// `_RETURN` rule rests on (pg_depend), membership counted as the server counts it. `owner_<operation>` names the first
// of those, by name, the owner lacks it on — `<table|view> <name>`, as the server's refusal says it — or is NULL.
// Its proven reach: it asks the owner's TABLE-level privilege, the same kind on every relation the `_RETURN` rule
// rests on. Not modelled: a view owner who holds only a COLUMN privilege there, a view over a view of another owner, a
// write an INSTEAD OF trigger or rule turns into other statements, a `security_invoker` view. Where the server and the
// prediction differ for one of those, the sweep shows a disagreement — red — never a false agreement.
const OWNER_LACKS = (privilege: string): string =>
  `min(case when not pg_catalog.has_table_privilege(c.relowner, b.oid, '${privilege}') then b.said end)`;
const RELATIONS = `
select pg_catalog.format('%I.%I', n.nspname, c.relname) as object, n.nspname::text as schema, c.relname::text as bare, c.relkind::text as kind,
       pg_catalog.has_schema_privilege($1::name, n.oid, 'USAGE') as usage,
       coalesce(pg_catalog.quote_ident(first.attname), '') as "column",
       pg_catalog.has_any_column_privilege($1::name, c.oid, 'SELECT') as "select",
       pg_catalog.has_any_column_privilege($1::name, c.oid, 'INSERT') as "insert",
       coalesce(pg_catalog.has_column_privilege($1::name, c.oid, first.attnum, 'UPDATE'), false) as "update",
       pg_catalog.has_table_privilege($1::name, c.oid, 'DELETE') as "delete",
       pg_catalog.has_table_privilege($1::name, c.oid, 'TRUNCATE') as "truncate",
       c.relkind <> 'v' or (pg_catalog.pg_relation_is_updatable(c.oid::pg_catalog.regclass, true) & 8) <> 0 as takes_insert,
       c.relkind <> 'v' or (pg_catalog.pg_relation_is_updatable(c.oid::pg_catalog.regclass, true) & 4) <> 0 as takes_update,
       c.relkind <> 'v' or (pg_catalog.pg_relation_is_updatable(c.oid::pg_catalog.regclass, true) & 16) <> 0 as takes_delete,
       exists (select 1 from pg_catalog.pg_trigger t where t.tgrelid = c.oid and not t.tgisinternal)
         or exists (select 1 from pg_catalog.pg_rewrite w where w.ev_class = c.oid and w.rulename <> '_RETURN') as fires,
       ofTheOwner.owner_select, ofTheOwner.owner_insert, ofTheOwner.owner_update, ofTheOwner.owner_delete
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  left join lateral (select a.attnum, a.attname from pg_catalog.pg_attribute a
                      where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped order by a.attnum limit 1) first on true
  cross join lateral (
    select ${OWNER_LACKS("SELECT")} as owner_select, ${OWNER_LACKS("INSERT")} as owner_insert,
           ${OWNER_LACKS("UPDATE")} as owner_update, ${OWNER_LACKS("DELETE")} as owner_delete
      from (select distinct base.oid, case when base.relkind = 'v' then 'view ' else 'table ' end || base.relname::text as said
              from pg_catalog.pg_rewrite w
              join pg_catalog.pg_depend d on d.classid = 'pg_catalog.pg_rewrite'::pg_catalog.regclass and d.objid = w.oid
                                         and d.refclassid = 'pg_catalog.pg_class'::pg_catalog.regclass and d.refobjid <> c.oid
              join pg_catalog.pg_class base on base.oid = d.refobjid
             where c.relkind = 'v' and w.ev_class = c.oid and w.rulename = '_RETURN'
               and not exists (select 1 from unnest(c.reloptions) o where o ~* '^security_invoker=(true|on|yes|1)$')) b) ofTheOwner
 where n.nspname = any($2::text[]) and c.relkind in ('r', 'p', 'v', 'm', 'f')
 order by 1`;

const SEQUENCES = `
select pg_catalog.format('%I.%I', n.nspname, c.relname) as object, n.nspname::text as schema, c.relname::text as bare,
       pg_catalog.has_schema_privilege($1::name, n.oid, 'USAGE') as usage,
       pg_catalog.has_sequence_privilege($1::name, c.oid, 'SELECT') as "select",
       pg_catalog.has_sequence_privilege($1::name, c.oid, 'USAGE') or pg_catalog.has_sequence_privilege($1::name, c.oid, 'UPDATE') as advance,
       pg_catalog.has_sequence_privilege($1::name, c.oid, 'UPDATE') as "update"
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
 where n.nspname = any($2::text[]) and c.relkind = 'S'
 order by 1`;

// Every row of pg_proc, whatever its kind. The argument types are spelled under an empty search_path, so a type
// outside pg_catalog carries its schema and a login's own path cannot change what a call names.
const ROUTINES = `
select pg_catalog.format('%I.%I', n.nspname, p.proname) as object, n.nspname::text as schema, p.proname::text as bare,
       pg_catalog.has_schema_privilege($1::name, n.oid, 'USAGE') as usage,
       pg_catalog.has_function_privilege($1::name, p.oid, 'EXECUTE') as execute,
       array(select pg_catalog.format_type(a.type, null) from unnest(p.proargtypes::oid[]) with ordinality as a(type, at) order by a.at) as arguments
  from pg_catalog.pg_proc p
  join pg_catalog.pg_namespace n on n.oid = p.pronamespace
 where n.nspname = any($2::text[])
 order by 1, 6`;

// The word the server's refusal names a relation by. A materialized view or a foreign table has no form proven
// here, and none stands on the bench: one that came would stop the sweep by its name.
const WORD: Readonly<Record<string, string>> = { r: "table", p: "table", v: "view" };
const NO_SUCH_WRITE: Readonly<Record<Write, string>> = { insert: "insert into", update: "update", delete: "delete from" };

/** The schema's refusal before the object's, the object's before "allowed". */
const saying = (held: Held, permitted: boolean, kind: string): string => {
  if (!held.usage) return refusedAtTheSchema(held.schema);
  return permitted ? ALLOWED : `42501 permission denied for ${kind} ${held.bare}`;
};

function ofARelation(relation: Relation): Predicted[] {
  const word = WORD[relation.kind];
  if (word === undefined) throw new Error(`${relation.object} is a relation of kind "${relation.kind}": no statement form is proven for it`);
  const { object, schema } = relation;
  // The caller's half first; where it allows, the view owner's half on what the view rests on.
  const withTheOwner = (operation: "select" | Write, callers: string): string => {
    const lacking = relation[`owner_${operation}`];
    return callers === ALLOWED && lacking !== null ? `42501 permission denied for ${lacking}` : callers;
  };
  const written = (operation: Write, statement: string): Predicted => {
    const noSuchWrite = relation.usage && !relation[`takes_${operation}`];
    const says = noSuchWrite ? `55000 cannot ${NO_SUCH_WRITE[operation]} view "${relation.bare}"` : withTheOwner(operation, saying(relation, relation[operation], word));
    const untried = says === ALLOWED && relation.fires ? "permitted, and a trigger or a rule of the relation would fire" : undefined;
    return { operation, object, schema, statement, says, untried };
  };
  const truncated = saying(relation, relation.truncate, word);
  return [
    { operation: "select", object, schema, statement: FORMS.select(object), says: withTheOwner("select", saying(relation, relation.select, word)) },
    written("insert", FORMS.insert(object)),
    written("update", FORMS.update(object, relation.column)),
    written("delete", FORMS.delete(object)),
    // TRUNCATE is no operation of a view.
    ...(relation.kind === "v" ? [] : [{ operation: "truncate" as const, object, schema, statement: FORMS.truncate(object), says: truncated, untried: truncated === ALLOWED ? "permitted: no truncate touches no row" : undefined }]),
  ];
}

function ofASequence(sequence: Sequence): Predicted[] {
  const { object, schema } = sequence;
  const advancing = (operation: "nextval" | "setval", permitted: boolean): Predicted => {
    const says = saying(sequence, permitted, "sequence");
    return { operation, object, schema, statement: FORMS[operation](object), says, untried: says === ALLOWED ? "permitted: it would advance the sequence" : undefined };
  };
  return [
    { operation: "read", object, schema, statement: FORMS.read(object), says: saying(sequence, sequence.select, "sequence") },
    advancing("nextval", sequence.advance),
    advancing("setval", sequence.update),
  ];
}

/** The schema whose functions are never called, predicted refused or not: one of them sends a request to the outside, another restarts a worker. */
export const NEVER_CALLED = "net";

function ofARoutine(routine: Routine): Predicted {
  const says = saying(routine, routine.execute, "function");
  const object = `${routine.object}(${routine.arguments.join(", ")})`;
  const statement = FORMS.call(routine.object, routine.arguments);
  const permitted = says === ALLOWED ? "permitted: a function is not called" : undefined;
  const untried = routine.schema === NEVER_CALLED ? `a function of ${NEVER_CALLED} is never called: it is judged from the catalogue alone` : permitted;
  return { operation: "call", object, schema: routine.schema, statement, says, untried };
}

// Counted apart from the predictions, by the catalogue's own counts: what a sweep of these schemas must have met.
const OBJECTS = `
select (select count(*) from pg_catalog.pg_class c where c.relnamespace = n.oid and c.relkind in ('r', 'p', 'v', 'm', 'f', 'S'))::int
     + (select count(*) from pg_catalog.pg_proc p where p.pronamespace = n.oid)::int as objects, n.nspname::text as schema
  from pg_catalog.pg_namespace n where n.nspname = any($1::text[])`;

export type Catalogued = {
  /** Every operation on every relation, sequence and function, relations first, then sequences, then functions, each by name. */
  predicted: Predicted[];
  /** `<schema> <how many relations, sequences and functions it holds>` for each schema that holds any, sorted by code unit. */
  counted: string[];
};

/**
 * What the catalogue says of `schemas` for `role`, read by the installer in one snapshot: the bench's own services
 * make relations while the tests run (roles/fixtures/catalogue.ts), and a count taken a moment later would not be
 * the predictions' own.
 */
export const cataloguedFor = (role: string, schemas: readonly string[]): Promise<Catalogued> =>
  onTheInstance((installer) =>
    rolledBack(
      installer,
      async () => {
        await installer.query("select pg_catalog.set_config('search_path', '', true)");
        const asked = [role, [...schemas]];
        const relations = (await installer.query<Relation>(RELATIONS, asked)).rows;
        const sequences = (await installer.query<Sequence>(SEQUENCES, asked)).rows;
        const routines = (await installer.query<Routine>(ROUTINES, asked)).rows;
        const counts = (await installer.query<{ schema: string; objects: number }>(OBJECTS, [[...schemas]])).rows;
        return {
          predicted: [...relations.flatMap(ofARelation), ...sequences.flatMap(ofASequence), ...routines.map(ofARoutine)],
          counted: counts.filter((row) => row.objects > 0).map((row) => `${row.schema} ${row.objects}`).sort(),
        };
      },
      "begin transaction isolation level repeatable read, read only",
    ),
  );

export const predictedFor = async (role: string, schemas: readonly string[]): Promise<Predicted[]> => (await cataloguedFor(role, schemas)).predicted;

/** The count `cataloguedFor` takes, taken from the predictions instead: every object once, whatever its operations — a function's name carries its brackets, so it meets no relation's. */
export function objectsPredicted(predictions: readonly Predicted[]): string[] {
  const objects = new Map<string, Set<string>>();
  for (const { schema, object } of predictions) objects.set(schema, (objects.get(schema) ?? new Set()).add(object));
  return [...objects].map(([schema, held]) => `${schema} ${held.size}`).sort();
}

/** A sweep's two halves: what a statement is sent for, and what it leaves untried. */
export const sentAndUntried = (predictions: readonly Predicted[]): { sent: Predicted[]; untried: Predicted[] } => ({
  sent: predictions.filter((one) => one.untried === undefined),
  untried: predictions.filter((one) => one.untried !== undefined),
});

/** Each prediction tried on `client`, inside the transaction the caller opened, a savepoint each. */
export async function attempted(client: Client, predictions: readonly Predicted[]): Promise<Attempt[]> {
  const attempts: Attempt[] = [];
  for (const predicted of predictions) attempts.push({ ...predicted, answered: await answerTo(client, predicted.statement) });
  return attempts;
}
