import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { THE_BRIDGE } from "../fixtures/the-bridge.ts";

// Piece 9's SPEC §5 T1.2: the membership in anon is all os_broadcaster has. The comparison is computed over the
// catalogue as it stands — every relation, column, sequence, routine and schema of the database, the server's own
// among them, and every privilege its kind knows (PostgreSQL 17) — and asks the server the same question of both roles:
// what a role holds by any way, its own grants, PUBLIC's and what it inherits. No count is written down: what the old
// chain grants anon differs between databases.

/** For each kind: what the first role holds and the second does not, by name, and whether there is anything both hold. */
const HELD_BY_THE_FIRST_ALONE = `
with asked (kind, thing, privilege, first_holds, second_holds) as (
  select 'table', c.oid::pg_catalog.regclass::text, known.privilege,
         pg_catalog.has_table_privilege($1::name, c.oid, known.privilege), pg_catalog.has_table_privilege($2::name, c.oid, known.privilege)
    from pg_catalog.pg_class c, unnest('{select,insert,update,delete,truncate,references,trigger,maintain}'::text[]) as known(privilege)
   where c.relkind in ('r', 'p', 'v', 'm', 'f')
  union all
  select 'column', c.oid::pg_catalog.regclass::text || '.' || a.attname::text, known.privilege,
         pg_catalog.has_column_privilege($1::name, c.oid, a.attnum, known.privilege), pg_catalog.has_column_privilege($2::name, c.oid, a.attnum, known.privilege)
    from pg_catalog.pg_class c join pg_catalog.pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped,
         unnest('{select,insert,update,references}'::text[]) as known(privilege)
   where c.relkind in ('r', 'p', 'v', 'm', 'f')
  union all
  select 'sequence', c.oid::pg_catalog.regclass::text, known.privilege,
         pg_catalog.has_sequence_privilege($1::name, c.oid, known.privilege), pg_catalog.has_sequence_privilege($2::name, c.oid, known.privilege)
    from pg_catalog.pg_class c, unnest('{usage,select,update}'::text[]) as known(privilege)
   where c.relkind = 'S'
  union all
  select 'routine', p.oid::pg_catalog.regprocedure::text, 'execute',
         pg_catalog.has_function_privilege($1::name, p.oid, 'execute'), pg_catalog.has_function_privilege($2::name, p.oid, 'execute')
    from pg_catalog.pg_proc p
  union all
  select 'schema', n.nspname::text, known.privilege,
         pg_catalog.has_schema_privilege($1::name, n.oid, known.privilege), pg_catalog.has_schema_privilege($2::name, n.oid, known.privilege)
    from pg_catalog.pg_namespace n, unnest('{usage,create}'::text[]) as known(privilege)
)
select kind || ': alone ' || coalesce(pg_catalog.string_agg(privilege || ' on ' || thing, ', ' order by thing collate "C", privilege)
                                         filter (where first_holds and not second_holds), 'nothing')
       || ' · with the other ' || case when pg_catalog.bool_or(first_holds and second_holds) then 'some' else 'nothing' end
  from asked group by kind order by kind`;

export function bridgeHoldsNothingOfItsOwn(aCase: Step): void {
  aCase("T1.2 os_broadcaster holds nothing of its own: every privilege it has on a table, a column, a sequence, a routine and a schema — computed over the whole catalogue for both roles — anon has too, EXECUTE on the bridge alone excepted; and of each kind there is something both hold", 2 * LOOK_MS, async () => {
    const held = await onTheInstance(async (installer) => {
      // Every name is said with its schema: no schema but the server's own is on the path.
      await installer.query("set search_path = ''");
      return columnOf(installer, HELD_BY_THE_FIRST_ALONE, ["os_broadcaster", "anon"]);
    });
    expect(held).toEqual([
      "column: alone nothing · with the other some",
      // The instrument is seen to say yes: the one thing the role owns.
      `routine: alone execute on ${THE_BRIDGE} · with the other some`,
      "schema: alone nothing · with the other some",
      "sequence: alone nothing · with the other some",
      "table: alone nothing · with the other some",
    ]);
  });
}
