// The two fixtures the attempts stand on (piece 7's SPEC §6.C), each made and removed by the test.
//
// `sep_fx`, made by the installer outside both sides and granted to the four logins: what every statement form is
// first seen to succeed on (§6.C "when a denial counts" (ii)), and — its grant taken back — to be refused on (§6.C.1).
// Its table's first column is an identity column — which brings a sequence of its own — so the forms are proven
// where 428C9 would stand before the privilege; its view takes no write from anyone.
//
// The new side's own, made by the owner in `os` for the other direction (§6.C.7): a table with row security on, no
// policy and two rows, a sequence, a view, an invoker and a definer function.
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { asTheInstaller, asTheOwner } from "../../snapshot/fixtures/changes.ts";

export const FIXTURE_SCHEMA = "sep_fx";

const THE_LOGINS = THE_FOUR.join(", ");
const GIVE_THE_SCHEMA = `grant usage on schema sep_fx to ${THE_LOGINS}`;
const GIVE_THE_OBJECTS = [
  `grant select, insert, update, delete, truncate on sep_fx.sep_rows, sep_fx.sep_total to ${THE_LOGINS}`,
  `grant select, usage, update on sequence sep_fx.sep_numbers, sep_fx.sep_rows_id_seq to ${THE_LOGINS}`,
  `grant execute on function sep_fx.sep_echo(integer, text) to ${THE_LOGINS}`,
];
const TAKE_THE_OBJECTS = [
  `revoke all on sep_fx.sep_rows, sep_fx.sep_total from ${THE_LOGINS}`,
  `revoke all on sequence sep_fx.sep_numbers, sep_fx.sep_rows_id_seq from ${THE_LOGINS}`,
  `revoke all on function sep_fx.sep_echo(integer, text) from ${THE_LOGINS}`,
];

/** Made with everything granted: the state every sweep finds it in. */
export const makeTheFixture = (): Promise<void> =>
  asTheInstaller(
    "create schema sep_fx",
    "create table sep_fx.sep_rows (id integer generated always as identity primary key, note text)",
    "create view sep_fx.sep_total as select count(*) as total from sep_fx.sep_rows",
    "create sequence sep_fx.sep_numbers",
    "create function sep_fx.sep_echo(n integer, note text) returns integer language sql as $f$ select n $f$",
    GIVE_THE_SCHEMA,
    ...GIVE_THE_OBJECTS,
  );

export const removeTheFixture = (): Promise<void> => asTheInstaller("drop schema sep_fx cascade");

// The sixteen attempts the forms make on the fixture, in the order the catalogue gives its objects.
const THE_SIXTEEN = [
  "select sep_fx.sep_rows", "insert sep_fx.sep_rows", "update sep_fx.sep_rows", "delete sep_fx.sep_rows", "truncate sep_fx.sep_rows",
  "select sep_fx.sep_total", "insert sep_fx.sep_total", "update sep_fx.sep_total", "delete sep_fx.sep_total",
  "read sep_fx.sep_numbers", "nextval sep_fx.sep_numbers", "setval sep_fx.sep_numbers",
  "read sep_fx.sep_rows_id_seq", "nextval sep_fx.sep_rows_id_seq", "setval sep_fx.sep_rows_id_seq",
  "call sep_fx.sep_echo(integer, text)",
];
const answered = (...answers: string[]): string[] => THE_SIXTEEN.map((attempt, at) => `${attempt} → ${answers[at]}`);

// A write the view takes from no one: refused by the rewriter, the privilege held or not — only a closed schema stands before it.
const NO_INSERT = '55000 cannot insert into view "sep_total"';
const NO_UPDATE = '55000 cannot update view "sep_total"';
const NO_DELETE = '55000 cannot delete from view "sep_total"';
const THE_TABLE = "42501 permission denied for table sep_rows";
const THE_SEQUENCE = "42501 permission denied for sequence sep_numbers";
const THE_IDENTITYS = "42501 permission denied for sequence sep_rows_id_seq";
const THE_SCHEMA = "42501 permission denied for schema sep_fx";

/** How the fixture is put into a state — every statement said again, so a state does not hang on the one before — and what each of the sixteen then answers a login, written by hand. */
export type FixtureState = { statements: readonly string[]; answers: readonly string[] };

export const EVERYTHING_GRANTED: FixtureState = {
  statements: [GIVE_THE_SCHEMA, ...GIVE_THE_OBJECTS],
  answers: answered(
    "allowed", "allowed", "allowed", "allowed", "allowed",
    "allowed", NO_INSERT, NO_UPDATE, NO_DELETE,
    "allowed", "allowed", "allowed",
    "allowed", "allowed", "allowed",
    "allowed",
  ),
};

export const ITS_OBJECTS_TAKEN_BACK: FixtureState = {
  statements: [GIVE_THE_SCHEMA, ...TAKE_THE_OBJECTS],
  answers: answered(
    THE_TABLE, THE_TABLE, THE_TABLE, THE_TABLE, THE_TABLE,
    "42501 permission denied for view sep_total", NO_INSERT, NO_UPDATE, NO_DELETE,
    THE_SEQUENCE, THE_SEQUENCE, THE_SEQUENCE,
    THE_IDENTITYS, THE_IDENTITYS, THE_IDENTITYS,
    "42501 permission denied for function sep_echo",
  ),
};

export const ITS_SCHEMA_TAKEN_BACK: FixtureState = {
  statements: [`revoke usage on schema sep_fx from ${THE_LOGINS}`, ...GIVE_THE_OBJECTS],
  answers: answered(
    THE_SCHEMA, THE_SCHEMA, THE_SCHEMA, THE_SCHEMA, THE_SCHEMA,
    THE_SCHEMA, THE_SCHEMA, THE_SCHEMA, THE_SCHEMA,
    THE_SCHEMA, THE_SCHEMA, THE_SCHEMA,
    THE_SCHEMA, THE_SCHEMA, THE_SCHEMA,
    THE_SCHEMA,
  ),
};

/**
 * The fixture with every object's grant taken back and one privilege given back alone: the attempts named are allowed
 * with it, and every other answers as with nothing granted — a form that asked for a second privilege would be refused
 * where it is written allowed here.
 */
const alone = (privilege: string, on: string, ...allowed: string[]): FixtureState => ({
  statements: [GIVE_THE_SCHEMA, ...TAKE_THE_OBJECTS, `grant ${privilege} on ${on} to ${THE_LOGINS}`],
  answers: THE_SIXTEEN.map((attempt, at) => (allowed.includes(attempt) ? `${attempt} → allowed` : String(ITS_OBJECTS_TAKEN_BACK.answers[at]))),
});

/** One privilege at a time, on the table and on the sequence: which attempts each alone allows, written by hand. */
export const ONE_PRIVILEGE_ALONE: readonly FixtureState[] = [
  alone("select", "sep_fx.sep_rows", "select sep_fx.sep_rows"),
  alone("insert", "sep_fx.sep_rows", "insert sep_fx.sep_rows"),
  alone("update", "sep_fx.sep_rows", "update sep_fx.sep_rows"),
  alone("delete", "sep_fx.sep_rows", "delete sep_fx.sep_rows"),
  alone("truncate", "sep_fx.sep_rows", "truncate sep_fx.sep_rows"),
  alone("select", "sequence sep_fx.sep_numbers", "read sep_fx.sep_numbers"),
  // USAGE advances a sequence and does not set it; UPDATE does both; neither reads it.
  alone("usage", "sequence sep_fx.sep_numbers", "nextval sep_fx.sep_numbers"),
  alone("update", "sequence sep_fx.sep_numbers", "nextval sep_fx.sep_numbers", "setval sep_fx.sep_numbers"),
];

/** What the definer function of `os` holds: a body no other function carries, for the one who reads it from the catalogue. */
export const THE_DEFINERS_BODY = " select n + 7007 ";

export const makeTheNewSidesFixture = (): Promise<void> =>
  asTheOwner(
    "create table os.sep_rows (id integer primary key, note text not null)",
    "alter table os.sep_rows enable row level security",
    "insert into os.sep_rows (id, note) values (1, 'first'), (2, 'second')",
    "create sequence os.sep_numbers",
    "create view os.sep_notes as select id, note from os.sep_rows",
    "create function os.sep_plain(n integer) returns integer language sql as $f$ select n $f$",
    `create function os.sep_as_owner(n integer) returns integer language sql security definer set search_path = pg_catalog as $f$${THE_DEFINERS_BODY}$f$`,
  );

export const removeTheNewSidesFixture = (): Promise<void> =>
  asTheOwner(
    "drop view os.sep_notes",
    "drop table os.sep_rows",
    "drop sequence os.sep_numbers",
    "drop function os.sep_plain(integer)",
    "drop function os.sep_as_owner(integer)",
  );

/**
 * Every operation on each object of the new side's fixture and on the ledger, and on the broadcast's view and door the
 * real chain's fifth file made in os (piece 9's SPEC §9) — written by hand: what an outside identity must have tried.
 */
export const ON_THE_NEW_SIDE = [
  "select os.sep_notes", "insert os.sep_notes", "update os.sep_notes", "delete os.sep_notes",
  "select os.sep_rows", "insert os.sep_rows", "update os.sep_rows", "delete os.sep_rows", "truncate os.sep_rows",
  "select os_chain.ledger", "insert os_chain.ledger", "update os_chain.ledger", "delete os_chain.ledger", "truncate os_chain.ledger",
  "read os.sep_numbers", "nextval os.sep_numbers", "setval os.sep_numbers",
  "call os.sep_as_owner(integer)", "call os.sep_plain(integer)",
  "select os.realtime_messages", "insert os.realtime_messages", "update os.realtime_messages", "delete os.realtime_messages",
  "call os.broadcast(text, text, jsonb)",
];

/** Both rows of the table, as `<id>:<note>`, in order: what one who passes row security reads. */
export const READ_BOTH_ROWS = "select coalesce(string_agg(id::text || ':' || note, ',' order by id), 'no row') from os.sep_rows";
export const BOTH_ROWS = "1:first,2:second";
