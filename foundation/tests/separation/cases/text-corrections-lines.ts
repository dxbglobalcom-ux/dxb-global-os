import { expect } from "vitest";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller, asTheOwner } from "../../snapshot/fixtures/changes.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";
import { anAct, asked } from "./text-red-then-equal.ts";

// SPEC §6 B.2 for the lines the audits added (§4, §10.1): `power … reads-changes`, `depends`, `event-trigger` and
// `publishes`. Red, then equal again, as text-red-then-equal.ts has it. Every line is written down here by hand: a
// `depends` end as `pg_identify_object(classid, objid, objsubid)` said it on the bench — `<type> <identity>` — for
// the rows of `pg_depend` whose two ends stand in schemas on different sides, read before any code for it existed.
// The foreign key across the line is the debt piece 7 left for piece 7b's lock (its SPEC §10.3 item 2; 7b's §5 T2.8).

/** A trigger function of the old application that PUBLIC may execute and that runs as its caller. */
const AN_OLD_TRIGGER_FUNCTION = "public.fn_chat_touch_session()";

export function theLinesTheAuditsAdded(step: Step): void {
  // The installer is refused ("authenticated" is a reserved role, only superusers can modify it), so the superuser.
  anAct(step, "B.2 authenticated given REPLICATION by the superuser → its role line changed, and a power reads-changes line, by attribute; taken back → equal", {
    act: () => asTheSuperuser("alter role authenticated replication"),
    undo: () => asTheSuperuser("alter role authenticated noreplication"),
    gone: ["role authenticated super f inherit t createrole f createdb f login f replication f bypassrls f connlimit -1 validuntil -"],
    lines: [
      "role authenticated super f inherit t createrole f createdb f login f replication t bypassrls f connlimit -1 validuntil -",
      "power authenticated reads-changes by attribute",
    ],
  });

  // A view that names columns depends on each of them; one that names none, on the table. The view's own rule on its
  // own view, the table on its schema, the view's row type on the view: both ends on one side, no line.
  anAct(step, "B.2 a table made in os by the owner adds no line; two views made over it in public by the installer → a depends line for each column the first names and one for the table the second counts; dropped → equal", {
    addingNoLine: () => asTheOwner("create table os.sep_text_held (id integer, note text)"),
    act: () =>
      asTheInstaller(
        "create view public.sep_text_window as select id, note from os.sep_text_held",
        "create view public.sep_text_count as select count(*) as held from os.sep_text_held",
      ),
    undo: async () => {
      await asTheInstaller("drop view if exists public.sep_text_window, public.sep_text_count");
      await asTheOwner("drop table if exists os.sep_text_held");
    },
    lines: [
      'depends rule "_RETURN" on public.sep_text_window on table column os.sep_text_held.id',
      'depends rule "_RETURN" on public.sep_text_window on table column os.sep_text_held.note',
      'depends rule "_RETURN" on public.sep_text_count on table os.sep_text_held',
    ],
  });

  // The reverse, by a view: the owner needs no grant to make it — PUBLIC's USAGE on the schema public is enough to
  // name the table, and a view's privileges are asked when it is read.
  anAct(step, "B.2 a view made in os by the owner over a column of public.agents, with no grant → its depends line, the new side built on the old; dropped → equal", {
    act: () => asTheOwner("create view os.sep_text_looks as select id from public.agents"),
    undo: () => asTheOwner("drop view if exists os.sep_text_looks"),
    lines: ['depends rule "_RETURN" on os.sep_text_looks on table column public.agents.id'],
  });

  anAct(step, `B.2 a table made in os by the owner adds no line; a trigger on it that executes ${AN_OLD_TRIGGER_FUNCTION} → its depends line; dropped → equal`, {
    given: async () =>
      expect(await asked(`select pg_catalog.has_function_privilege('os_owner', p.oid, 'execute') and not p.prosecdef and p.prorettype = 'pg_catalog.trigger'::pg_catalog.regtype
                            from pg_catalog.pg_proc p where p.oid = '${AN_OLD_TRIGGER_FUNCTION}'::pg_catalog.regprocedure`)).toBe(true),
    addingNoLine: () => asTheOwner("create table os.sep_text_watched (id integer)"),
    // No row is ever written to the table: the trigger never fires.
    act: () => asTheOwner(`create trigger sep_text_calls before insert on os.sep_text_watched for each row execute function ${AN_OLD_TRIGGER_FUNCTION}`),
    undo: () => asTheOwner("drop table if exists os.sep_text_watched"),
    lines: [`depends trigger sep_text_calls on os.sep_text_watched on function ${AN_OLD_TRIGGER_FUNCTION}`],
  });

  // The owner holds no REFERENCES on public.agents and the installer does not own the table, so the superuser adds
  // the key. A foreign key is two rows of pg_depend across the line: its constraint on the column it references and
  // on the unique index that backs that column. The four triggers the server makes for it — two of them on
  // public.agents — are internal and give no line: the two lines are the whole difference.
  anAct(step, "T2.8 a table made in os by the owner adds no line; a foreign key from it to public.agents, added by the superuser → two depends lines, its constraint on the referenced index and on the referenced column, and none for the internal triggers; dropped → equal", {
    addingNoLine: () => asTheOwner("create table os.sep_text_refers (agent uuid)"),
    act: () => asTheSuperuser("alter table os.sep_text_refers add constraint sep_text_refers_fk foreign key (agent) references public.agents (id)"),
    undo: () => asTheOwner("drop table if exists os.sep_text_refers"),
    lines: [
      "depends table constraint sep_text_refers_fk on os.sep_text_refers on index public.agents_pkey",
      "depends table constraint sep_text_refers_fk on os.sep_text_refers on table column public.agents.id",
    ],
  });

  // The installer may make one on this bench. Its function is the installer's in public, closed to PUBLIC by the
  // installer's own default privileges: no line. It is bound to a command no case issues, so it never fires.
  anAct(step, "B.2 a function made in public by the installer adds no line; an event trigger made on it by the installer → its event-trigger line; dropped → equal", {
    addingNoLine: () => asTheInstaller("create function public.sep_text_watch() returns event_trigger language plpgsql as 'begin end'"),
    act: () => asTheInstaller("create event trigger sep_text_watches on ddl_command_end when tag in ('CREATE AGGREGATE') execute function public.sep_text_watch()"),
    undo: () => asTheInstaller("drop event trigger if exists sep_text_watches", "drop function if exists public.sep_text_watch()"),
    lines: ["event-trigger sep_text_watches on ddl_command_end enabled O executes public.sep_text_watch() owner postgres"],
  });

  // The installer may add a table that is not its own to the platform's publication on this bench. The membership
  // goes with the table.
  anAct(step, "B.2 a table made in os by the owner adds no line; added to supabase_realtime by the installer → its publishes line; dropped → equal", {
    addingNoLine: () => asTheOwner("create table os.sep_text_sent (id integer)"),
    act: () => asTheInstaller("alter publication supabase_realtime add table os.sep_text_sent"),
    undo: () => asTheOwner("drop table if exists os.sep_text_sent"),
    lines: ["publishes supabase_realtime relation os.sep_text_sent"],
  });

  // Inserts alone: a publication of updates would refuse every UPDATE of a table without a replica identity while it stands.
  anAct(step, "B.2 a publication of all tables and one of the schema os, made by the installer → publishes … all-tables and publishes … schema os; dropped → equal", {
    act: () =>
      asTheInstaller(
        "create publication sep_text_everything for all tables with (publish = 'insert')",
        "create publication sep_text_side for tables in schema os with (publish = 'insert')",
      ),
    undo: () => asTheInstaller("drop publication if exists sep_text_everything, sep_text_side"),
    lines: ["publishes sep_text_everything all-tables", "publishes sep_text_side schema os"],
  });
}
