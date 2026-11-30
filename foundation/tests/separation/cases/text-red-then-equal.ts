import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { CASE_MS, asTheInstaller, asTheOwner } from "../../snapshot/fixtures/changes.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";
import { expectEqual, expectRedBy } from "../fixtures/text-check.ts";
import { EVERY_TABLE_PRIVILEGE } from "../fixtures/text-form.ts";

// SPEC §6 B.2: red, then equal again. Each act is done by the test itself — as the installer, as the owner of os
// (the installer may SET its role), or as the bench's superuser where only a superuser may — and undone in its own
// step. The lines the check must name are written down here, by hand, whole, from §4's table: the database's only,
// since the real text holds every line that stood before the act. Undone, the check is equal again. What an act
// needs outside the new side — a table, a schema, a function — the case plants there itself, and removes in its undo.
//
// Every object a case makes is named `sep_text_…`; none is a chain role's name, and nothing of `net` is touched.

/** One value the installer reads. */
export const asked = (sql: string): Promise<unknown> => onTheInstance((client) => valueOf(client, sql));

export type Act = {
  /** What must hold before the act, for its lines to be the ones written down. */
  given?: () => Promise<void>;
  /**
   * The instrument the case plants outside the new side before anything else, and the lines it adds by itself —
   * written by hand, none for most: they stand beside every later line until the undo removes the instrument.
   */
  plant?: { make: () => Promise<void>; lines: readonly string[] };
  /** What is done first and must add no line: the check is still equal after it, but for what the plant stands by. */
  addingNoLine?: () => Promise<void>;
  act: () => Promise<void>;
  /** Run however the step went — so it must stand being run when the act never happened. */
  undo: () => Promise<void>;
  /** The whole difference: the lines only the database holds. */
  lines: readonly string[];
  /** And, where the act changes a line that stood, the lines only the real text holds. */
  gone?: readonly string[];
};

/** Equal, or red by exactly the lines a planted instrument stands by. */
const expectStanding = (lines: readonly string[]): Promise<void> => (lines.length === 0 ? expectEqual() : expectRedBy({ actualOnly: lines }));

export function anAct(step: Step, name: string, { given, plant, addingNoLine, act, undo, lines, gone }: Act): void {
  step(name, CASE_MS, async () => {
    await given?.();
    const standing = plant?.lines ?? [];
    try {
      if (plant !== undefined) {
        await plant.make();
        await expectStanding(standing);
      }
      if (addingNoLine !== undefined) {
        await addingNoLine();
        await expectStanding(standing);
      }
      await act();
      await expectRedBy({ actualOnly: [...standing, ...lines], expectedOnly: gone });
    } finally {
      await undo();
    }
    await expectEqual();
  });
}

export function redThenEqual(step: Step): void {
  anAct(step, "B.2 a table planted in public by the installer adds no line; grant select on it to os_engine → that grant's line, to a chain role outside; dropped → equal", {
    // The installer's default privileges in public store the table's ACL at its birth, and give os_engine nothing.
    plant: {
      make: async () => {
        await asTheInstaller("create table public.sep_text_table (id integer)");
        expect(await asked("select relacl is not null and not pg_catalog.has_table_privilege('os_engine', oid, 'select') from pg_catalog.pg_class where oid = 'public.sep_text_table'::pg_catalog.regclass")).toBe(true);
      },
      lines: [],
    },
    act: () => asTheInstaller("grant select on public.sep_text_table to os_engine"),
    undo: () => asTheInstaller("drop table if exists public.sep_text_table"),
    lines: ["grant relation public.sep_text_table to os_engine SELECT option f by postgres stored"],
  });

  anAct(step, "B.2 grant authenticated to os_reader → its member line, and the becomes line of a chain role that may now SET ROLE outward; revoked → equal", {
    act: () => asTheInstaller("grant authenticated to os_reader"),
    undo: () => asTheInstaller("revoke authenticated from os_reader"),
    lines: ["member authenticated has os_reader admin f inherit f set t by postgres", "becomes os_reader authenticated"],
  });

  anAct(step, "B.2 grant pg_read_all_data to authenticated → a member line and a power line; revoked → equal", {
    act: () => asTheInstaller("grant pg_read_all_data to authenticated"),
    undo: () => asTheInstaller("revoke pg_read_all_data from authenticated"),
    lines: ["member pg_read_all_data has authenticated admin f inherit t set t by postgres", "power authenticated reads-all by pg_read_all_data"],
  });

  anAct(step, "B.2 grant usage on schema os to anon (the owner) → that grant's line, on the new side to a role outside; revoked → equal", {
    act: () => asTheOwner("grant usage on schema os to anon"),
    undo: () => asTheOwner("revoke usage on schema os from anon"),
    lines: ["grant schema os to anon USAGE option f by os_owner stored"],
  });

  anAct(step, "B.2 a table made in os by the owner with no grant adds no line; one with select granted to authenticated adds that grant's line; both dropped → equal", {
    addingNoLine: () => asTheOwner("create table os.sep_text_plain (id integer)"),
    act: () => asTheOwner("create table os.sep_text_shown (id integer)", "grant select on os.sep_text_shown to authenticated"),
    undo: () => asTheOwner("drop table if exists os.sep_text_shown", "drop table if exists os.sep_text_plain"),
    lines: ["grant relation os.sep_text_shown to authenticated SELECT option f by os_owner stored"],
  });

  anAct(step, "B.2 a function made in os by the owner adds no line — the owner's default closes it to PUBLIC; granted to PUBLIC → that grant's line; dropped → equal", {
    addingNoLine: () => asTheOwner("create function os.sep_text_open() returns integer language sql as 'select 1'"),
    act: () => asTheOwner("grant execute on function os.sep_text_open() to public"),
    undo: () => asTheOwner("drop function if exists os.sep_text_open()"),
    lines: ["grant function os.sep_text_open() to PUBLIC EXECUTE option f by os_owner stored"],
  });

  anAct(step, "B.2 a schema planted outside by the installer adds no line; grant usage on it to public → that grant's line, to PUBLIC outside; dropped → equal", {
    plant: {
      make: async () => {
        await asTheInstaller("create schema sep_text_elsewhere");
        expect(await asked("select pg_catalog.has_schema_privilege('os_engine', 'sep_text_elsewhere', 'usage')")).toBe(false);
      },
      lines: [],
    },
    act: () => asTheInstaller("grant usage on schema sep_text_elsewhere to public"),
    undo: () => asTheInstaller("drop schema if exists sep_text_elsewhere"),
    lines: ["grant schema sep_text_elsewhere to PUBLIC USAGE option f by postgres stored"],
  });

  anAct(step, "B.2 a new role → its role line, and the member line its maker is given with it; dropped → equal", {
    // As the chain's own first file makes a role: the maker is given the one row the server gives, and no more.
    act: () => asTheInstaller("set local createrole_self_grant to ''", "create role sep_text_stranger"),
    undo: () => asTheInstaller("drop role if exists sep_text_stranger"),
    lines: [
      "role sep_text_stranger super f inherit t createrole f createdb f login f replication f bypassrls f connlimit -1 validuntil -",
      "member sep_text_stranger has postgres admin t inherit f set f by supabase_admin",
    ],
  });

  anAct(step, "B.2 a table put into os by the superuser → an owner line, and its owner's default items — on the new side, to a role outside; dropped → equal", {
    act: () => asTheSuperuser("create table os.sep_text_planted (id integer)"),
    undo: () => asTheSuperuser("drop table if exists os.sep_text_planted"),
    lines: [
      "owner relation os.sep_text_planted supabase_admin",
      ...EVERY_TABLE_PRIVILEGE.map((privilege) => `grant relation os.sep_text_planted to supabase_admin ${privilege} option f by supabase_admin default`),
    ],
  });

  anAct(step, "B.2 a default privilege of os_owner in os for anon → its default-acl line; taken back → equal", {
    act: () => asTheOwner("alter default privileges in schema os grant select on tables to anon"),
    undo: () => asTheOwner("alter default privileges in schema os revoke select on tables from anon"),
    lines: ["default-acl for os_owner in os on r to anon SELECT option f"],
  });
}
