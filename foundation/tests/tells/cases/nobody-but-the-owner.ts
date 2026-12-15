import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { byCodeUnit } from "../../fixed/fixtures/reading-the-catalogue.ts";
import { answered, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { refusedAtTheSchema, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { realText } from "../../separation/fixtures/text-check.ts";
import { asExpected } from "../../shape/fixtures/the-owners-acts.ts";
import { THE_TESTS_ACTOR, THE_WORD } from "../fixtures/the-rows.ts";
import { theWriterCalled } from "../fixtures/the-writer.ts";

// Piece 19's SPEC §5 T4.9 — nobody but the owner (§1: no function of this piece and no table of it is granted to
// anyone). Every privilege is asked, as the server counts it — membership, pg_read_all_data, pg_write_all_data and a
// superuser counted — of every role of the cluster that can log in and of os_owner: on the three tables 0015 makes and
// on each of their columns, on the log's sequence, and on the three functions of its side (fn_keep, fn_look,
// fn_event). The roles that answer yes are held to exactly: os_owner and the superusers the catalogue marks, every
// privilege; the roles the committed separation text says read everything (each `power <role> reads-all by …` line),
// SELECT; the roles it says write everything (`writes-all`), INSERT, UPDATE and DELETE — what pg_write_all_data gives, an
// UPDATE on a sequence among it — and no other role anything. Then, in a real session of each of the four logins, the
// tables, the writer, the look and the guard are each refused, 42501. The text's readers and writers are taken as
// pieces 17 and 18 take them (workers/cases/nobody-but-the-owner-over-every-login.ts), the name unquoted.

const THE_THREE = ["os.alerts", "os.event_types", "os.events"];
const THE_SEQUENCE = "os.events_id_seq";
const THE_THREE_DOORS = ["os.fn_event(text,uuid,uuid,uuid,uuid,uuid,uuid,jsonb,boolean)", "os.fn_keep()", "os.fn_look(text)"];
const ON_A_TABLE = ["select", "insert", "update", "delete", "truncate", "references", "trigger", "maintain"];
const ON_A_COLUMN = ["select", "insert", "update", "references"];
const ON_A_SEQUENCE = ["usage", "select", "update"];
/** What writing everything gives — pg_write_all_data's three. */
const THE_WRITES = ["insert", "update", "delete"];

/** The roles the committed separation text names with this power — each `power <role> <power> by …` line, the name unquoted — read when the case runs. */
function namedWith(power: "reads-all" | "writes-all"): string[] {
  const line = new RegExp(`^power ("(?:[^"]|"")*"|[^\\s"]+) ${power} by \\S+$`);
  const named = realText()
    .split("\n")
    .map((text) => line.exec(text)?.[1])
    .filter((name): name is string => name !== undefined);
  return named.map((name) => (name.startsWith('"') ? name.slice(1, -1).replaceAll('""', '"') : name));
}

/** Each privilege a role that can log in, or os_owner, holds — effective, as the server counts it: `<role> <privilege> <object>`, a column as `<table>.<column>`. */
const THE_SWEEP = `
with asked as (select r.oid, r.rolname::pg_catalog.text as role from pg_catalog.pg_roles r where r.rolcanlogin or r.rolname = 'os_owner'),
     three as (select t.name, t.name::pg_catalog.regclass as oid from unnest($1::pg_catalog.text[]) t(name))
select held.line from (
  select a.role || ' ' || p.privilege || ' ' || three.name as line
    from asked a cross join three cross join unnest($2::pg_catalog.text[]) p(privilege)
   where pg_catalog.has_table_privilege(a.oid, three.oid, p.privilege)
  union all
  select a.role || ' ' || p.privilege || ' ' || three.name || '.' || c.attname
    from asked a cross join three
    join pg_catalog.pg_attribute c on c.attrelid = three.oid and c.attnum > 0 and not c.attisdropped
    cross join unnest($3::pg_catalog.text[]) p(privilege)
   where pg_catalog.has_column_privilege(a.oid, three.oid, c.attnum, p.privilege)
  union all
  select a.role || ' ' || p.privilege || ' ' || $4
    from asked a cross join unnest($5::pg_catalog.text[]) p(privilege)
   where pg_catalog.has_sequence_privilege(a.oid, $4::pg_catalog.regclass, p.privilege)
  union all
  select a.role || ' execute ' || f.door
    from asked a cross join unnest($6::pg_catalog.text[]) f(door)
   where pg_catalog.has_function_privilege(a.oid, f.door::pg_catalog.regprocedure, 'execute')
) held`;

const THE_COLUMNS = `
select c.oid::pg_catalog.regclass::pg_catalog.text || '.' || a.attname
  from unnest($1::pg_catalog.text[]) t(name) join pg_catalog.pg_class c on c.oid = t.name::pg_catalog.regclass
  join pg_catalog.pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped`;

type Swept = { asked: string[]; superusers: string[]; columns: string[]; held: string[] };

const sweptOn = async (installer: Client): Promise<Swept> => ({
  asked: byCodeUnit(await columnOf(installer, "select r.rolname::pg_catalog.text from pg_catalog.pg_roles r where r.rolcanlogin or r.rolname = 'os_owner'")),
  superusers: byCodeUnit(await columnOf(installer, "select r.rolname::pg_catalog.text from pg_catalog.pg_roles r where r.rolsuper")),
  columns: byCodeUnit(await columnOf(installer, THE_COLUMNS, [THE_THREE])),
  held: byCodeUnit(await columnOf(installer, THE_SWEEP, [THE_THREE, ON_A_TABLE, ON_A_COLUMN, THE_SEQUENCE, ON_A_SEQUENCE, THE_THREE_DOORS])),
});

/** What the sweep may answer, and must: of each role asked, os_owner's and a superuser's every privilege; a reader's SELECT; a writer's INSERT, UPDATE and DELETE — on the tables, their columns and the sequence as each takes them; nothing else of any role. */
function whatMayBeHeld({ asked, superusers, columns }: Swept, readers: readonly string[], writers: readonly string[]): string[] {
  const everything = new Set(["os_owner", ...superusers]);
  return byCodeUnit(
    asked.flatMap((role) => {
      const mayHold = (privilege: string): boolean => everything.has(role) || (privilege === "select" && readers.includes(role)) || (THE_WRITES.includes(privilege) && writers.includes(role));
      return [
        ...ON_A_TABLE.filter(mayHold).flatMap((privilege) => THE_THREE.map((table) => `${role} ${privilege} ${table}`)),
        ...ON_A_COLUMN.filter(mayHold).flatMap((privilege) => columns.map((column) => `${role} ${privilege} ${column}`)),
        ...ON_A_SEQUENCE.filter(mayHold).map((privilege) => `${role} ${privilege} ${THE_SEQUENCE}`),
        ...(everything.has(role) ? THE_THREE_DOORS.map((door) => `${role} execute ${door}`) : []),
      ];
    }),
  );
}

const saidOf = (swept: Swept, readers: readonly string[], writers: readonly string[]): string =>
  `asked: ${swept.asked.join(" ")} · superusers: ${swept.superusers.join(" ")} · the text's readers: ${readers.join(" ")} · its writers: ${writers.join(" ")}`;

export function nobodyButTheOwner(aCase: Step): void {
  aCase("T4.9 nobody but the owner, over every login: the log's sequence is os.events_id_seq; of every role of the cluster that can log in, and os_owner, each privilege on os.alerts, os.event_types and os.events and on each of their columns, on the sequence (usage, select, update) and EXECUTE on os.fn_event, os.fn_keep and os.fn_look — effective as the server counts it — is held exactly by: os_owner and the superusers, every one; the readers of the committed separation text, select; its writers, insert, update and delete; and by no other role, of any privilege, on any", LOOK_MS, async () => {
    const [readers, writers] = [namedWith("reads-all"), namedWith("writes-all")];
    expect({ readers: readers.length > 0, writers: writers.length > 0 }, "the separation text names a reader and a writer").toEqual({ readers: true, writers: true });
    const { sequence, swept } = await onTheInstance(async (installer) => ({ sequence: await valueOf(installer, "select pg_catalog.pg_get_serial_sequence('os.events', 'id')"), swept: await sweptOn(installer) }));
    expect(sequence).toBe(THE_SEQUENCE);
    expect(swept.columns, "the three tables' columns, as the case sweeps them").toEqual(expect.arrayContaining(["os.alerts.event_id", "os.event_types.slug", "os.events.payload", "os.events.job_id", "os.events.part_id", "os.events.run_id", "os.events.own"]));
    expect(swept.held, saidOf(swept, readers, writers)).toEqual(whatMayBeHeld(swept, readers, writers));
    // The instrument is seen to say yes: os_owner holds every privilege asked, on every object.
    expect(swept.held.filter((line) => line.startsWith("os_owner ")).length).toBe(ON_A_TABLE.length * THE_THREE.length + ON_A_COLUMN.length * swept.columns.length + ON_A_SEQUENCE.length + THE_THREE_DOORS.length);
  });

  aCase("T4.9 in a real session of each of the four logins: a read of os.event_types, os.events and os.alerts, a write into os.events, the writer called, the look called and the guard called — each refused 42501: at the table or the function for os_engine, os_executor and os_intake, which may use os; at the schema for os_reader, which holds no USAGE on it", LOOK_MS, async () => {
    const acts = (refusedAt: (kind: "table" | "function", name: string) => string): Act[] => [
      ["a read of the catalogue", "select * from os.event_types", refusedAt("table", "event_types")],
      ["a read of the log", "select * from os.events", refusedAt("table", "events")],
      ["a read of the alerts", "select * from os.alerts", refusedAt("table", "alerts")],
      ["a write into the log", ["insert into os.events (type, actor_id, payload) values ($1, $2, '{}')", [THE_WORD, THE_TESTS_ACTOR]], refusedAt("table", "events")],
      ["the writer called", theWriterCalled({ type: THE_WORD, actor: THE_TESTS_ACTOR, company: null, client: null, payload: "{}", alert: false }), refusedAt("function", "fn_event")],
      ["the look called", ["select os.fn_look($1)", ["os:shared"]], refusedAt("function", "fn_look")],
      ["the guard called", "select os.fn_keep()", refusedAt("function", "fn_keep")],
    ];
    for (const login of THE_FOUR) {
      const refusedAt = (kind: "table" | "function", name: string): string => (login === "os_reader" ? refusedAtTheSchema("os") : `42501 permission denied for ${kind} ${name}`);
      const theirs = acts(refusedAt);
      expect(await asItself(login, (session) => rolledBack(session, () => answered(session, theirs))), login).toEqual(asExpected(theirs));
    }
  });

  aCase("T4.9 red, apart: in a transaction rolled back the owner grants os_engine SELECT on os.events and EXECUTE on the writer — inside it the sweep holds os_engine's select on the table and on each of its columns and its execute on os.fn_event, beside what may be held and nothing else; rolled back, the sweep answers what may be held, as before", LOOK_MS, async () => {
    const [readers, writers] = [namedWith("reads-all"), namedWith("writes-all")];
    const before = await onTheInstance(sweptOn);
    const mayBeHeld = whatMayBeHeld(before, readers, writers);
    expect(before.held, saidOf(before, readers, writers)).toEqual(mayBeHeld);
    const granted = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        await installer.query("set local role os_owner");
        await installer.query("grant select on table os.events to os_engine");
        await installer.query("grant execute on function os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool) to os_engine");
        await installer.query("reset role");
        return sweptOn(installer);
      }),
    );
    const theGrants = ["os_engine select os.events", ...before.columns.filter((column) => column.startsWith("os.events.")).map((column) => `os_engine select ${column}`), "os_engine execute os.fn_event(text,uuid,uuid,uuid,uuid,uuid,uuid,jsonb,boolean)"];
    expect(granted.held).toEqual(byCodeUnit([...mayBeHeld, ...theGrants]));
    expect((await onTheInstance(sweptOn)).held).toEqual(mayBeHeld);
  });
}
