import { expect } from "vitest";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller, asTheOwner } from "../../snapshot/fixtures/changes.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";
import { EVERY_TABLE_PRIVILEGE } from "../fixtures/text-form.ts";
import { anAct, asked } from "./text-red-then-equal.ts";

// SPEC §6 B.2, after the audits (§10.1 B5, and the second audit's B7): red, then equal again, for the line kinds and
// forms that had no case — a column's grant both ways, the owner lines of a schema and a function, an object outside
// owned by a chain role, an emptied default-privilege row, a `becomes` from outside and between two chain roles, a
// membership that gives SET alone, three powers, and a chain role's item on a database and a language. The code that
// stands reads every one of them; the lines are written down here, by hand, whole, as text-red-then-equal.ts writes its
// own. Who does each act is who may on this bench: where the installer is refused, the case says the server's answer.

export function theKindsThatHadNoCase(step: Step): void {
  anAct(step, "B.2 a table planted in public by the installer adds no line; grant select on one column of it to os_reader → its grant column line, to a chain role outside; dropped → equal", {
    plant: {
      make: async () => {
        await asTheInstaller("create table public.sep_text_columns (id integer, slug text)");
        expect(await asked("select pg_catalog.has_any_column_privilege('os_reader', 'public.sep_text_columns', 'select')")).toBe(false);
      },
      lines: [],
    },
    act: () => asTheInstaller("grant select (slug) on public.sep_text_columns to os_reader"),
    undo: () => asTheInstaller("drop table if exists public.sep_text_columns"),
    lines: ["grant column public.sep_text_columns.slug to os_reader SELECT option f by postgres stored"],
  });

  anAct(step, "B.2 grant select on one column of os_chain.ledger to anon (the installer owns the ledger) → its grant column line, on the new side to a role outside; revoked → equal", {
    act: () => asTheInstaller("grant select (hash) on os_chain.ledger to anon"),
    undo: () => asTheInstaller("revoke select (hash) on os_chain.ledger from anon"),
    lines: ["grant column os_chain.ledger.hash to anon SELECT option f by postgres stored"],
  });

  // A schema is on the new side by its name or by os_owner's owning it: one the superuser makes is outside, or
  // os_owner's and no line. An `owner schema` line of the new side can only be os or os_chain in another role's hands.
  anAct(step, "B.2 the schema os_chain given to the superuser, by the superuser → its owner line and its owner's two default items change hands; given back → equal", {
    act: () => asTheSuperuser("alter schema os_chain owner to supabase_admin"),
    undo: () => asTheSuperuser("alter schema os_chain owner to postgres"),
    gone: [
      "owner schema os_chain postgres",
      "grant schema os_chain to postgres CREATE option f by postgres default",
      "grant schema os_chain to postgres USAGE option f by postgres default",
    ],
    lines: [
      "owner schema os_chain supabase_admin",
      "grant schema os_chain to supabase_admin CREATE option f by supabase_admin default",
      "grant schema os_chain to supabase_admin USAGE option f by supabase_admin default",
    ],
  });

  anAct(step, "B.2 a function put into os by the superuser → an owner function line, and its owner's default items: EXECUTE to PUBLIC and to itself; dropped → equal", {
    act: () => asTheSuperuser("create function os.sep_text_planted() returns integer language sql as 'select 1'"),
    undo: () => asTheSuperuser("drop function if exists os.sep_text_planted()"),
    lines: [
      "owner function os.sep_text_planted() supabase_admin",
      "grant function os.sep_text_planted() to PUBLIC EXECUTE option f by supabase_admin default",
      "grant function os.sep_text_planted() to supabase_admin EXECUTE option f by supabase_admin default",
    ],
  });

  // The installer is refused the handing over (42501 permission denied for schema public: os_owner holds no CREATE
  // there), so the superuser does both. Its default privileges in public store the table's ACL, which changes hands.
  anAct(step, "B.2 a table made in public and given to os_owner, by the superuser → an owner line of a chain role outside, and its eight items; dropped → equal", {
    act: () => asTheSuperuser("create table public.sep_text_given (id integer); alter table public.sep_text_given owner to os_owner"),
    undo: () => asTheSuperuser("drop table if exists public.sep_text_given"),
    lines: [
      "owner relation public.sep_text_given os_owner",
      ...EVERY_TABLE_PRIVILEGE.map((privilege) => `grant relation public.sep_text_given to os_owner ${privilege} option f by os_owner stored`),
    ],
  });

  anAct(step, "B.2 a schema made outside for os_engine, by the superuser → an owner schema line of a chain role outside, and its owner's two default items; dropped → equal", {
    act: () => asTheSuperuser("create schema sep_text_room authorization os_engine"),
    undo: () => asTheSuperuser("drop schema if exists sep_text_room"),
    lines: [
      "owner schema sep_text_room os_engine",
      "grant schema sep_text_room to os_engine CREATE option f by os_engine default",
      "grant schema sep_text_room to os_engine USAGE option f by os_engine default",
    ],
  });

  // os_owner's global row for sequences stands at the built-in default — no row; revoking its own items leaves a row
  // whose ACL is `{}`, and granting them back makes the server delete it (the snapshot's own case, its §11.1 row 4).
  anAct(step, "B.2 os_owner's global default privileges on sequences emptied (it revokes its own) → a default-acl-none line; granted back → equal", {
    given: async () => expect(await asked("select count(*)::int from pg_catalog.pg_default_acl where defaclrole = 'os_owner'::pg_catalog.regrole and defaclnamespace = 0 and defaclobjtype = 'S'")).toBe(0),
    act: () => asTheOwner("alter default privileges revoke all on sequences from os_owner"),
    undo: () => asTheOwner("alter default privileges grant all on sequences to os_owner"),
    lines: ["default-acl-none for os_owner in * on S"],
  });

  // Whoever may SET ROLE to authenticated may then go on to os_reader: its two members, and the member of one of them.
  anAct(step, "B.2 grant os_reader to authenticated with set true (the installer holds ADMIN) → its member line, and a becomes line for authenticated and for each role that may become it; revoked → equal", {
    act: () => asTheInstaller("grant os_reader to authenticated with set true"),
    undo: () => asTheInstaller("revoke os_reader from authenticated"),
    lines: [
      "member os_reader has authenticated admin f inherit t set t by postgres",
      "becomes authenticated os_reader",
      "becomes authenticator os_reader",
      "becomes postgres os_reader",
      "becomes supabase_storage_admin os_reader",
    ],
  });

  anAct(step, "B.2 grant os_reader to os_engine with set true → its member line and becomes os_engine os_reader, from one chain role to another; revoked → equal", {
    act: () => asTheInstaller("grant os_reader to os_engine with set true"),
    undo: () => asTheInstaller("revoke os_reader from os_engine"),
    lines: ["member os_reader has os_engine admin f inherit f set t by postgres", "becomes os_engine os_reader"],
  });

  anAct(step, "B.2 grant pg_read_all_data to authenticated with inherit false, set true → its member line and no power line: SET alone gives no power to a role outside; revoked → equal", {
    act: () => asTheInstaller("grant pg_read_all_data to authenticated with inherit false, set true"),
    undo: () => asTheInstaller("revoke pg_read_all_data from authenticated"),
    lines: ["member pg_read_all_data has authenticated admin f inherit f set t by postgres"],
  });

  anAct(step, "B.2 grant pg_signal_backend to os_engine with inherit false, set true → its member line, no power line, and becomes os_engine pg_signal_backend; revoked → equal", {
    act: () => asTheInstaller("grant pg_signal_backend to os_engine with inherit false, set true"),
    undo: () => asTheInstaller("revoke pg_signal_backend from os_engine"),
    lines: ["member pg_signal_backend has os_engine admin f inherit f set t by postgres", "becomes os_engine pg_signal_backend"],
  });

  // The installer is refused (42501 permission denied to grant role "pg_write_all_data": it holds no ADMIN on it), so
  // the superuser grants. The installer is a member of authenticated and inherits: the power is its own too.
  anAct(step, "B.2 grant pg_write_all_data to authenticated, by the superuser → a member line, and a power writes-all line for authenticated and for the installer who inherits from it; revoked → equal", {
    act: () => asTheSuperuser("grant pg_write_all_data to authenticated"),
    undo: () => asTheSuperuser("revoke pg_write_all_data from authenticated"),
    lines: [
      "member pg_write_all_data has authenticated admin f inherit t set t by supabase_admin",
      "power authenticated writes-all by pg_write_all_data",
      "power postgres writes-all by pg_write_all_data",
    ],
  });

  // The installer signals already: only authenticated's line is new.
  anAct(step, "B.2 grant pg_signal_backend to authenticated (the installer holds ADMIN) → a member line and a power signals line; revoked → equal", {
    act: () => asTheInstaller("grant pg_signal_backend to authenticated"),
    undo: () => asTheInstaller("revoke pg_signal_backend from authenticated"),
    lines: ["member pg_signal_backend has authenticated admin f inherit t set t by postgres", "power authenticated signals by pg_signal_backend"],
  });

  anAct(step, "B.2 a role made with BYPASSRLS by the superuser → its role line and a power passes-row-security line, by attribute; dropped → equal", {
    act: () => asTheSuperuser("create role sep_text_passer bypassrls"),
    undo: () => asTheSuperuser("drop role if exists sep_text_passer"),
    lines: [
      "role sep_text_passer super f inherit t createrole f createdb f login f replication f bypassrls t connlimit -1 validuntil -",
      "power sep_text_passer passes-row-security by attribute",
    ],
  });

  anAct(step, "B.2 grant connect on database postgres to os_reader → that grant's line, a chain role's item on a database; revoked → equal", {
    act: () => asTheInstaller("grant connect on database postgres to os_reader"),
    undo: () => asTheInstaller("revoke connect on database postgres from os_reader"),
    lines: ["grant database postgres to os_reader CONNECT option f by postgres stored"],
  });

  // No language of the bench has a stored ACL, and a grant on one would store it for good — the installer's own,
  // which grants nothing (WARNING 01007 no privileges were granted), stores plpgsql's all the same. So the superuser
  // makes a language of the test's own on plpgsql's handlers; the grant stores its ACL, PUBLIC's item with it.
  anAct(step, "B.2 a trusted language made by the superuser and granted to os_reader → that grant's line, a chain role's item on a language, and PUBLIC's item on it; dropped → equal", {
    act: () =>
      asTheSuperuser(
        "create trusted language sep_text_tongue handler pg_catalog.plpgsql_call_handler inline pg_catalog.plpgsql_inline_handler validator pg_catalog.plpgsql_validator; grant usage on language sep_text_tongue to os_reader",
      ),
    undo: () => asTheSuperuser("drop language if exists sep_text_tongue"),
    lines: [
      "grant language sep_text_tongue to PUBLIC USAGE option f by supabase_admin stored",
      "grant language sep_text_tongue to os_reader USAGE option f by supabase_admin stored",
    ],
  });
}
