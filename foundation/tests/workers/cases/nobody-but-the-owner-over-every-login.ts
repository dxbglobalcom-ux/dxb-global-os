import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { realText } from "../../separation/fixtures/text-check.ts";

// Piece 18's SPEC §5 T1.12 carried over every login (the blind build audit's #12): cases/nobody-but-the-owner.ts holds
// that no role but os_owner is granted anything DIRECTLY on the ten, that nine named roles hold nothing effective, and
// who of all the roles that can log in may SELECT. Here every privilege is asked, of every role of the cluster that can
// log in and of os_owner, on each of the ten and on each of their columns, as the server counts it — has_table_privilege
// and has_column_privilege, by membership too and a superuser holding everything — and the roles that answer yes are
// held to exactly: os_owner and the superusers the catalogue marks, every privilege; the roles the committed separation
// text says read everything, SELECT; and the roles it says write everything, INSERT, UPDATE and DELETE — what
// pg_write_all_data gives, on a table and on each column. The readers and the writers are taken from the text as piece
// 17 takes the readers (shape/cases/nobody-but-the-owner.ts): each `power <role> reads-all by …` and `power <role>
// writes-all by …` line of foundation/tests/separation/expected/real.separation.txt, the name unquoted — the text's
// producer (foundation/chain/src/separation/roles.ts) writes the two powers by one rule: a superuser, or a role that
// holds pg_read_all_data or pg_write_all_data by inheritance. Its limit, as the server's own functions draw it: a role
// that may SET ROLE os_owner without inheriting it holds nothing by these functions until it says so — the installer is
// one (`becomes postgres os_owner`), and who may become os_owner is the separation text's to hold.

/** The ten tables of SPEC §1, by name, in code-unit order. */
const THE_TEN = ["agents", "book_tools", "books", "departments", "job_types", "model_makers", "models", "seat_role_tools", "seat_roles", "tools"];
const ON_THE_TABLE = ["select", "insert", "update", "delete", "truncate", "references", "trigger", "maintain"];
const ON_A_COLUMN = ["select", "insert", "update", "references"];
/** What writing everything gives — pg_write_all_data's three. */
const THE_WRITES = ["insert", "update", "delete"];

const byCodeUnit = (lines: readonly string[]): string[] => [...lines].sort((one, other) => (one < other ? -1 : one > other ? 1 : 0));

/** The roles the committed separation text names with this power — each `power <role> <power> by …` line, the name unquoted — read when the case runs. */
function namedWith(power: "reads-all" | "writes-all"): string[] {
  const line = new RegExp(`^power ("(?:[^"]|"")*"|[^\\s"]+) ${power} by \\S+$`);
  const named = realText()
    .split("\n")
    .map((text) => line.exec(text)?.[1])
    .filter((name): name is string => name !== undefined);
  return named.map((name) => (name.startsWith('"') ? name.slice(1, -1).replaceAll('""', '"') : name));
}

/** Each privilege a role that can log in, or os_owner, holds on one of the ten or on a column of one — effective, as the server counts it: `<role> <privilege> os.<table>` and `<role> <privilege> os.<table>.<column>`. */
const THE_SWEEP = `
with ten as (select t.name, pg_catalog.to_regclass('os.' || t.name) as oid from unnest($1::pg_catalog.text[]) t(name)),
     asked as (select r.oid, r.rolname::pg_catalog.text as role from pg_catalog.pg_roles r where r.rolcanlogin or r.rolname = 'os_owner')
select held.line from (
  select a.role || ' ' || p.privilege || ' os.' || ten.name as line
    from asked a cross join ten cross join unnest($2::pg_catalog.text[]) p(privilege)
   where pg_catalog.has_table_privilege(a.oid, ten.oid, p.privilege)
  union all
  select a.role || ' ' || p.privilege || ' os.' || ten.name || '.' || c.attname
    from asked a cross join ten
    join pg_catalog.pg_attribute c on c.attrelid = ten.oid and c.attnum > 0 and not c.attisdropped
    cross join unnest($3::pg_catalog.text[]) p(privilege)
   where pg_catalog.has_column_privilege(a.oid, ten.oid, c.attnum, p.privilege)
) held`;

/** Every column of the ten, `os.<table>.<column>`. */
const THE_COLUMNS = `
select 'os.' || c.relname || '.' || a.attname
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  join pg_catalog.pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
 where n.nspname = 'os' and c.relname::pg_catalog.text = any ($1::pg_catalog.text[])`;

type Swept = { asked: string[]; superusers: string[]; columns: string[]; held: string[] };

const sweptOn = async (installer: Client): Promise<Swept> => ({
  asked: byCodeUnit(await columnOf(installer, "select r.rolname::pg_catalog.text from pg_catalog.pg_roles r where r.rolcanlogin or r.rolname = 'os_owner'")),
  superusers: byCodeUnit(await columnOf(installer, "select r.rolname::pg_catalog.text from pg_catalog.pg_roles r where r.rolsuper")),
  columns: byCodeUnit(await columnOf(installer, THE_COLUMNS, [THE_TEN])),
  held: byCodeUnit(await columnOf(installer, THE_SWEEP, [THE_TEN, ON_THE_TABLE, ON_A_COLUMN])),
});

/** Each privilege of `onTheTable` on each of the ten, and each of `onAColumn` on each of `columns`, as the sweep says it of `role`. */
const holding = (role: string, onTheTable: readonly string[], onAColumn: readonly string[], columns: readonly string[]): string[] => [
  ...onTheTable.flatMap((privilege) => THE_TEN.map((table) => `${role} ${privilege} os.${table}`)),
  ...onAColumn.flatMap((privilege) => columns.map((column) => `${role} ${privilege} ${column}`)),
];

/** What the sweep may answer, and must: of each role asked, os_owner's and a superuser's every privilege, a reader's SELECT and a writer's INSERT, UPDATE and DELETE — each on all ten and every column; nothing of any other role. */
function whatMayBeHeld(swept: Swept, readers: readonly string[], writers: readonly string[]): string[] {
  const everything = new Set(["os_owner", ...swept.superusers]);
  const mayHold = (role: string) => (privilege: string): boolean =>
    everything.has(role) || (privilege === "select" && readers.includes(role)) || (THE_WRITES.includes(privilege) && writers.includes(role));
  return byCodeUnit(swept.asked.flatMap((role) => holding(role, ON_THE_TABLE.filter(mayHold(role)), ON_A_COLUMN.filter(mayHold(role)), swept.columns)));
}

const saidOf = (swept: Swept, readers: readonly string[], writers: readonly string[]): string =>
  `asked: ${swept.asked.join(" ")} · superusers: ${swept.superusers.join(" ")} · the text's readers: ${readers.join(" ")} · its writers: ${writers.join(" ")}`;

export function nobodyButTheOwnerOverEveryLogin(aCase: Step): void {
  aCase("T1.12 over every login: of every role of the cluster that can log in, and os_owner, each privilege on each of the ten and on each of their columns, effective as the server counts it — has_table_privilege for select, insert, update, delete, truncate, references, trigger and maintain, has_column_privilege for select, insert, update and references, by membership too, a superuser holding all — is held exactly by: os_owner and the superusers the catalogue marks, every privilege; the roles the committed separation text says read everything (each `power <role> reads-all by …` line), select; the roles it says write everything (each `power <role> writes-all by …` line), insert, update and delete — each on all ten and every column of them, and by no other role, of any privilege, on any", LOOK_MS, async () => {
    const [readers, writers] = [namedWith("reads-all"), namedWith("writes-all")];
    expect({ readers: readers.length > 0, writers: writers.length > 0 }, "the separation text names a reader and a writer").toEqual({ readers: true, writers: true });
    const swept = await onTheInstance(sweptOn);
    expect(byCodeUnit([...new Set(swept.columns.map((column) => column.split(".")[1]))]), "the ten stand, each with its columns").toEqual(THE_TEN);
    expect(swept.held, saidOf(swept, readers, writers)).toEqual(whatMayBeHeld(swept, readers, writers));
    // The instrument is seen to say yes: os_owner holds every privilege asked, on every table and every column.
    expect(swept.held.filter((line) => line.startsWith("os_owner "))).toEqual(byCodeUnit(holding("os_owner", ON_THE_TABLE, ON_A_COLUMN, swept.columns)));
  });

  aCase("T1.12 over every login, red apart: in a transaction rolled back, os_engine is given membership in os_owner with INHERIT — inside it the sweep finds os_engine holding every privilege on each of the ten and on each of their columns, beside what may be held and nothing else; rolled back, os_engine inherits nothing of os_owner and the sweep answers what may be held, as before", LOOK_MS, async () => {
    const [readers, writers] = [namedWith("reads-all"), namedWith("writes-all")];
    const inherits = "select pg_catalog.pg_has_role('os_engine', 'os_owner', 'USAGE')";
    const before = await onTheInstance(sweptOn);
    const mayBeHeld = whatMayBeHeld(before, readers, writers);
    expect(before.held, saidOf(before, readers, writers)).toEqual(mayBeHeld);
    expect(mayBeHeld.filter((line) => line.startsWith("os_engine ")), "os_engine may hold nothing").toEqual([]);
    const planted = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        await installer.query("grant os_owner to os_engine with inherit true");
        return { inherits: await valueOf(installer, inherits), swept: await sweptOn(installer) };
      }),
    );
    expect(planted.inherits, "os_engine inherits os_owner's privileges, inside the transaction").toBe(true);
    expect(planted.swept.held).toEqual(byCodeUnit([...mayBeHeld, ...holding("os_engine", ON_THE_TABLE, ON_A_COLUMN, before.columns)]));
    const after = await onTheInstance(async (installer) => ({ inherits: await valueOf(installer, inherits), swept: await sweptOn(installer) }));
    expect({ inherits: after.inherits, held: after.swept.held }).toEqual({ inherits: false, held: mayBeHeld });
  });
}
