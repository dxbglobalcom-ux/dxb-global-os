// What stands in os_clock, as the catalogue says it to the installer (piece 10's SPEC §5 T1). Everything here only
// reads. The counts are the contract's, written here by hand — never read from the instance or from the chain's file.
import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";

/** The clock's schema inside a statement. A database that holds no such schema refuses the statement, and says so. */
export const IN_THE_CLOCK = "'os_clock'::pg_catalog.regnamespace";

/** One column of a statement's answer, sorted here by code unit: the order a case spells does not hang on the database's collation. */
export const inOrder = async (client: Client, sql: string, values: unknown[] = []): Promise<string[]> => (await columnOf(client, sql, values)).sort();

/**
 * A type `t` that stands by itself: not the row type a relation brings with it, not the array type every type brings.
 * Those two hold no ACL of their own in the catalogue; a statement grants on the relation, or on the element.
 */
export const A_TYPE_OF_ITS_OWN = "t.typrelid = 0 and t.typcategory <> 'A'";

/** SPEC §5 T1.2, by hand: the relations of os_clock by kind — and none of another kind. */
export const RELATIONS_BY_KIND = { table: 8, "partitioned table": 2, index: 19, "partitioned index": 3 };

/** A relation of os_clock: its name, and its kind in the contract's words — pg_class's own letter for a kind the contract does not name. */
export type Relation = { name: string; kind: string };

/** Everything of os_clock a statement can make: its relations, its functions as `<name>(<argument types>)`, its types. */
export type Standing = { relations: Relation[]; functions: string[]; types: string[] };

const THE_RELATIONS = `
select c.relname::text as name,
       case c.relkind when 'r' then 'table' when 'p' then 'partitioned table' when 'i' then 'index' when 'I' then 'partitioned index'
                      else c.relkind::text end as kind
  from pg_catalog.pg_class c where c.relnamespace = ${IN_THE_CLOCK} order by c.relname collate "C"`;

const THE_FUNCTIONS = `
select p.proname::text || '(' || pg_catalog.oidvectortypes(p.proargtypes) || ')'
  from pg_catalog.pg_proc p where p.pronamespace = ${IN_THE_CLOCK}`;

const THE_TYPES = `select t.typname::text from pg_catalog.pg_type t where t.typnamespace = ${IN_THE_CLOCK}`;

async function standingOn(installer: Client): Promise<Standing> {
  const { rows: relations } = await installer.query<Relation>(THE_RELATIONS);
  return { relations, functions: await inOrder(installer, THE_FUNCTIONS), types: await inOrder(installer, THE_TYPES) };
}

/** What stands in os_clock now, by name. */
export const standingInTheClock = (): Promise<Standing> => onTheInstance(standingOn);

/** How many relations of each kind. */
export function byKind(relations: readonly Relation[]): Record<string, number> {
  const counted: Record<string, number> = {};
  for (const { kind } of relations) counted[kind] = (counted[kind] ?? 0) + 1;
  return counted;
}

/**
 * `work`, which makes, drops and renames nothing in os_clock: what stood before it — the relations the contract
 * counts — stands after it, name for name. A `work` that throws is the case's failure, and nothing more is asked.
 */
export async function leavingTheClockAsItStands<T>(work: () => Promise<T>): Promise<T> {
  const before = await standingInTheClock();
  // "As it stood" of a schema that is not the contract's would say nothing.
  expect(byKind(before.relations)).toEqual(RELATIONS_BY_KIND);
  const done = await work();
  expect(await standingInTheClock()).toEqual(before);
  return done;
}
