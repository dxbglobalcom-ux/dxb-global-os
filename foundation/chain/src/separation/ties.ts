// The separation's lines of what ties the two sides with no privilege changed (piece 7's SPEC §4, §10.1): `depends`
// — one side's object built on the other's —, `event-trigger` and `publishes`. Which side a schema is on is asked of
// `grants.ts`, where the line between them is drawn.
import type { Client } from "pg";
import { THE_COVERED_SETS } from "../snapshot/grants.ts";
import { inATemporarySchema, linesOf, placeOf, role } from "../snapshot/sql.ts";
import type { Covered } from "../snapshot/sql.ts";
import { onTheNewSide, sharedByNature } from "./grants.ts";

/** One end of a row `d` of `pg_depend`: the columns that name its object. */
type End = { classid: string; objid: string; objsubid: string };

const DEPENDENT: End = { classid: "d.classid", objid: "d.objid", objsubid: "d.objsubid" };
const REFERENCED: End = { classid: "d.refclassid", objid: "d.refobjid", objsubid: "d.refobjsubid" };

/** An end as `pg_identify_object` says it: its type and its identity — a column's with its column. */
const said = ({ classid, objid, objsubid }: End): string =>
  `(select said_i.type || ' ' || said_i.identity from pg_catalog.pg_identify_object(${classid}, ${objid}, ${objsubid}) said_i)`;

/**
 * Whether an end is a trigger the server made for a foreign key: its name carries an oid
 * (`RI_ConstraintTrigger_a_<oid>`), and the key that made it is said by its constraint's own row.
 */
const anInternalTrigger = ({ classid, objid }: End): string => `(${classid} = 'pg_catalog.pg_trigger'::pg_catalog.regclass and exists (
  select 1 from pg_catalog.pg_trigger internal_g where internal_g.oid = ${objid} and internal_g.tgisinternal))`;

/** §4's "left out", of a schema an end was found in: the three shared by nature, and a session's temporary one. */
const leftOut = (namespace: string): string => `(${sharedByNature(namespace)} or ${inATemporarySchema(namespace)})`;

// Every row of `pg_depend`, whatever its deptype, whose two ends stand in schemas on different sides — a rule, a
// trigger, a policy or a column default stands where its relation does (`placeOf`). An end that stands in no schema
// answers null to the question of its side, and the row is no line.
const DEPENDS = `${THE_COVERED_SETS}
select 'depends ' || ${said(DEPENDENT)} || ' on ' || ${said(REFERENCED)} as line
  from k, pg_catalog.pg_depend d
 cross join lateral (select ${placeOf(DEPENDENT.classid, DEPENDENT.objid)} as dependent,
                            ${placeOf(REFERENCED.classid, REFERENCED.objid)} as referenced) schema_of
 where ${onTheNewSide("schema_of.dependent")} <> ${onTheNewSide("schema_of.referenced")}
   and not ${leftOut("schema_of.dependent")} and not ${leftOut("schema_of.referenced")}
   and not ${anInternalTrigger(DEPENDENT)} and not ${anInternalTrigger(REFERENCED)}`;

// Every event trigger of the database: it fires on the new side's DDL too. Its function is spelled with its schema,
// under the transaction's empty search_path.
const EVENT_TRIGGERS = `
select 'event-trigger ' || pg_catalog.quote_ident(e.evtname) || ' on ' || e.evtevent::pg_catalog.text
       || ' enabled ' || e.evtenabled::pg_catalog.text || ' executes ' || e.evtfoid::pg_catalog.regprocedure::pg_catalog.text
       || ' owner ' || ${role("e.evtowner")} as line
  from pg_catalog.pg_event_trigger e`;

// What each publication `p` carries of the new side: every table there is, a new-side schema, a new-side relation —
// as its own rows say it, never expanded: a schema's line stands for the tables that come to it later.
const PUBLISHES = `${THE_COVERED_SETS}
select 'publishes ' || pg_catalog.quote_ident(p.pubname) || ' ' || carried.what as line
  from k, pg_catalog.pg_publication p
 cross join lateral (
   select 'all-tables' where p.puballtables
   union all
   select 'schema ' || pg_catalog.quote_ident(n.nspname)
     from pg_catalog.pg_publication_namespace s
     join pg_catalog.pg_namespace n on n.oid = s.pnnspid
    where s.pnpubid = p.oid and ${onTheNewSide("s.pnnspid")}
   union all
   select 'relation ' || pg_catalog.format('%I.%I', n.nspname, c.relname)
     from pg_catalog.pg_publication_rel r
     join pg_catalog.pg_class c on c.oid = r.prrelid
     join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where r.prpubid = p.oid and ${onTheNewSide("c.relnamespace")}) carried (what)`;

/** Every `depends`, `event-trigger` and `publishes` line of the separation. */
export async function tieLines(conn: Client, { schemas, roles }: Covered): Promise<string[]> {
  const lines = await linesOf(conn, EVENT_TRIGGERS);
  for (const sql of [DEPENDS, PUBLISHES]) lines.push(...(await linesOf(conn, sql, [schemas, roles])));
  return lines;
}
