import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { A_TYPE_OF_ITS_OWN, IN_THE_CLOCK, RELATIONS_BY_KIND, byKind, inOrder, standingInTheClock } from "../fixtures/the-catalogue.ts";

// Piece 10's SPEC §5 T1.2: whose the clock's schema is and what stands in it, asked of the catalogue by the installer.
// Every expected value is the contract's, by hand; the six labels are the library's job states in the order its text
// declares them. This is what holds the snapshot's 485 taken lines true from outside the snapshot (§3.6).

/** Who owns the relations, the functions and the types of os_clock: each kind with every owner it has. */
const THE_OWNERS = `
select owned.kind || ': ' || pg_catalog.string_agg(distinct owned.owner, ', ' order by owned.owner)
  from (select 'relations' as kind, pg_catalog.pg_get_userbyid(c.relowner)::text as owner from pg_catalog.pg_class c where c.relnamespace = ${IN_THE_CLOCK}
        union all
        select 'functions', pg_catalog.pg_get_userbyid(p.proowner)::text from pg_catalog.pg_proc p where p.pronamespace = ${IN_THE_CLOCK}
        union all
        select 'types', pg_catalog.pg_get_userbyid(t.typowner)::text from pg_catalog.pg_type t where t.typnamespace = ${IN_THE_CLOCK}) owned
 group by owned.kind`;

/** Each function of os_clock with whose rights it runs with. */
const THE_FUNCTIONS_RIGHTS = `
select p.proname::text || case when p.prosecdef then ' SECURITY DEFINER' else ' as its caller' end
  from pg_catalog.pg_proc p where p.pronamespace = ${IN_THE_CLOCK}`;

/** The types of os_clock that stand by themselves, each with pg_type's letter for what it is — `e` an enum. */
const THE_TYPES_OF_THEIR_OWN = `
select t.typname::text || ' ' || t.typtype::text from pg_catalog.pg_type t where t.typnamespace = ${IN_THE_CLOCK} and ${A_TYPE_OF_ITS_OWN}`;

const THE_LABELS = `
select e.enumlabel::text from pg_catalog.pg_enum e where e.enumtypid = 'os_clock.job_state'::pg_catalog.regtype order by e.enumsortorder`;

/** The partitions of a table of os_clock, by name. */
const THE_PARTITIONS_OF = `
select i.inhrelid::pg_catalog.regclass::text from pg_catalog.pg_inherits i where i.inhparent = $1::pg_catalog.regclass`;

/** Every CHECK constraint of os_clock.queue, as `<name> <validated|NOT VALID> <its definition as PostgreSQL prints it>`. */
const THE_CHECKS_OF_QUEUE = `
select c.conname::text || case when c.convalidated then ' validated ' else ' NOT VALID ' end || pg_catalog.pg_get_constraintdef(c.oid)
  from pg_catalog.pg_constraint c where c.conrelid = 'os_clock.queue'::pg_catalog.regclass and c.contype = 'c'`;

/** The library's own CHECK on queue — its construction text's `CHECK (dead_letter IS DISTINCT FROM name)` — told by its name. */
const THE_LIBRARYS_CHECK = "queue_check";

/**
 * SPEC §9.3, by hand: the two CHECKs of ours on queue, each as PostgreSQL prints its definition (the snapshot's
 * measured lines) — and validated, so that they hold for every row, not only for the rows written after them.
 */
const OUR_CHECKS = [
  "queue_in_job_common validated CHECK (((NOT partition) AND (table_name = 'job_common'::text)))",
  "queue_name_plain validated CHECK ((name ~ '^[A-Za-z0-9_./-]+$'::text))",
];

/** A day in a name, as the library spells one in a partition's name (SPEC §2.2) or as a date is written. */
const A_DATE = /\d{4}[-_]?\d{2}[-_]?\d{2}/;

export function whoseItIs(aCase: Step): void {
  aCase("T1.2 whose it is: the schema os_clock is os_owner's, and no relation, function or type of it has another owner", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await valueOf(installer, `select pg_catalog.pg_get_userbyid(n.nspowner)::text from pg_catalog.pg_namespace n where n.oid = ${IN_THE_CLOCK}`)).toBe("os_owner");
      // A kind with no object would have no line: "no other owner" of nothing says nothing.
      expect(await inOrder(installer, THE_OWNERS)).toEqual(["functions: os_owner", "relations: os_owner", "types: os_owner"]);
    });
  });

  aCase("T1.2 what stands in it: 8 tables, 2 partitioned tables, 19 indexes, 3 partitioned indexes and no relation of another kind; 5 functions, none SECURITY DEFINER; the enum job_state with its six labels in order, and no other type of its own; job has the one partition job_common, queue_stats has none; no relation's name carries a date", LOOK_MS, async () => {
    const { relations } = await standingInTheClock();
    expect(byKind(relations)).toEqual(RELATIONS_BY_KIND);
    expect(relations.map((relation) => relation.name).filter((name) => A_DATE.test(name))).toEqual([]);
    await onTheInstance(async (installer) => {
      const functions = await inOrder(installer, THE_FUNCTIONS_RIGHTS);
      expect(functions).toHaveLength(5);
      expect(functions.filter((said) => !said.endsWith(" as its caller"))).toEqual([]);
      expect(await inOrder(installer, THE_TYPES_OF_THEIR_OWN)).toEqual(["job_state e"]);
      expect(await columnOf(installer, THE_LABELS)).toEqual(["created", "retry", "active", "completed", "cancelled", "failed"]);
      expect(await inOrder(installer, THE_PARTITIONS_OF, ["os_clock.job"])).toEqual(["os_clock.job_common"]);
      expect(await inOrder(installer, THE_PARTITIONS_OF, ["os_clock.queue_stats"])).toEqual([]);
    });
  });

  aCase("T1.2 ours on the library's table: os_clock.queue carries exactly two CHECK constraints beside the library's own queue_check — queue_in_job_common, CHECK (((NOT partition) AND (table_name = 'job_common'::text))), and queue_name_plain, CHECK ((name ~ '^[A-Za-z0-9_./-]+$'::text)) — each validated, asked of the catalogue (pg_get_constraintdef)", LOOK_MS, async () => {
    const checks = await onTheInstance((installer) => inOrder(installer, THE_CHECKS_OF_QUEUE));
    // Told apart by name: the library's one stands once, so a CHECK of ours cannot hide behind its name.
    expect(checks.filter((check) => check.startsWith(`${THE_LIBRARYS_CHECK} `))).toHaveLength(1);
    expect(checks.filter((check) => !check.startsWith(`${THE_LIBRARYS_CHECK} `))).toEqual(OUR_CHECKS);
  });
}
