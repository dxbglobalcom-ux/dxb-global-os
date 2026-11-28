import { describe, expect, it } from "vitest";
import { kindOf, sortedByBytes } from "../../snapshot/fixtures/the-check.ts";
import { MALFORMED, checked, differencePrinted, equalVerdict, redVerdict } from "../fixtures/text-check.ts";
import { FIRST_LINE, KINDS, offencesOf } from "../fixtures/text-form.ts";

// SPEC §6 A.1 and A.2, without the bench: the check as the pure function under the command — a text of every line
// kind against itself and against one line's difference, each line named with its sign; and the expected file judged
// before it is compared. Every line here is written by hand from §4's table.

const ROLE = "role os_owner super f inherit f createrole f createdb f login f replication f bypassrls f connlimit -1 validuntil -";
const MEMBER = "member os_owner has postgres admin f inherit f set t by postgres";
const BECOMES = "becomes postgres os_owner";
const OWNER = "owner relation os.planted supabase_admin";
const DEFINER = "definer function public.fn_risk_rank(text) owner postgres";
const DEFINER_PROCEDURE = "definer procedure os.closes(double precision) owner os_owner";
const DEPENDS = 'depends rule "_RETURN" on public.window on table column os.parts.id';
const EVENT_TRIGGER = "event-trigger pgrst_ddl_watch on ddl_command_end enabled O executes extensions.pgrst_ddl_watch() owner supabase_admin";
const PUBLISHES = "publishes supabase_realtime relation os.parts";

/** One line of every kind §4 names, and of each form a kind has. */
const SAMPLE: readonly string[] = [
  BECOMES,
  "default-acl for os_owner in * on f to os_owner EXECUTE option f",
  "default-acl-none for os_owner in os on T",
  DEFINER,
  DEFINER_PROCEDURE,
  DEPENDS,
  EVENT_TRIGGER,
  "grant column public.agents.name to os_reader SELECT option f by postgres stored",
  "grant database postgres to PUBLIC CONNECT option f by postgres stored",
  "grant function net.http_delete(text,jsonb,jsonb,integer,jsonb) to PUBLIC EXECUTE option f by supabase_admin default",
  "grant relation os.parts to authenticated SELECT option t by os_owner stored",
  "grant schema os to anon USAGE option f by os_owner stored",
  MEMBER,
  "owner function os.f(double precision) supabase_admin",
  OWNER,
  "owner schema os_chain postgres",
  "power dashboard_user reads-changes by attribute",
  "power postgres reads-all by pg_read_all_data",
  "power service_role passes-row-security by attribute",
  "power supabase_admin signals by superuser",
  "power supabase_admin writes-all by superuser",
  "publishes supabase_realtime all-tables",
  PUBLISHES,
  "publishes supabase_realtime schema os",
  ROLE,
];

/** A text of these lines as a reading gives one: the first line, then the lines by their bytes, each ended by `\n`. */
const textOf = (lines: readonly string[]): string => [FIRST_LINE, ...sortedByBytes(lines)].map((line) => `${line}\n`).join("");

const WHOLE = textOf(SAMPLE);

/** For each kind: a line of the sample, and what the database says in its place. */
const CHANGED: [string, string, string][] = [
  ["role", ROLE, ROLE.replace(" login f ", " login t ")],
  ["member", MEMBER, MEMBER.replace(" inherit f ", " inherit t ")],
  ["grant", "grant schema os to anon USAGE option f by os_owner stored", "grant schema os to anon USAGE option t by os_owner stored"],
  ["grant, its last word", "grant function net.http_delete(text,jsonb,jsonb,integer,jsonb) to PUBLIC EXECUTE option f by supabase_admin default", "grant function net.http_delete(text,jsonb,jsonb,integer,jsonb) to PUBLIC EXECUTE option f by supabase_admin stored"],
  ["owner", OWNER, "owner relation os.planted postgres"],
  ["default-acl", "default-acl for os_owner in * on f to os_owner EXECUTE option f", "default-acl for os_owner in * on f to PUBLIC EXECUTE option f"],
  ["default-acl-none", "default-acl-none for os_owner in os on T", "default-acl-none for os_owner in os on f"],
  ["power", "power postgres reads-all by pg_read_all_data", "power postgres reads-all by superuser"],
  ["becomes", BECOMES, "becomes postgres os_engine"],
  ["definer", DEFINER, "definer function public.fn_risk_rank(text) owner supabase_admin"],
  ["depends", DEPENDS, 'depends rule "_RETURN" on public.window on table os.parts'],
  ["event-trigger", EVENT_TRIGGER, EVENT_TRIGGER.replace(" enabled O ", " enabled D ")],
  ["publishes", PUBLISHES, "publishes supabase_realtime relation os.ledger"],
];

export function theCheckCases(): void {
  describe("A.1 a text of every line kind, checked against itself and against one line's difference", () => {
    it("the sample is in the form and holds a line of every kind §4 names", () => {
      expect(offencesOf(WHOLE)).toEqual([]);
      expect([...new Set(SAMPLE.map(kindOf))].sort()).toEqual([...KINDS].sort());
    });

    it("checked against itself → SEPARATION_EQUAL lines=<every line, the first among them>, exit 0", () => {
      expect(checked(WHOLE, WHOLE)).toEqual({ lines: [equalVerdict(SAMPLE.length + 1)], code: 0 });
    });

    it.each(CHANGED)("one line changed (%s) → the file's line named with `-`, the database's with `+`, exit 1", (_kind, was, is) => {
      expect(SAMPLE).toContain(was);
      const said = checked(WHOLE, textOf(SAMPLE.map((line) => (line === was ? is : line))));
      expect(differencePrinted(said)).toEqual({ expectedOnly: [was], actualOnly: [is] });
    });

    it("one line added by the database → that line with `+` and nothing else, expected_only=0 database_only=1", () => {
      const added = "grant schema os to authenticator USAGE option f by os_owner stored";
      expect(checked(WHOLE, textOf([...SAMPLE, added]))).toEqual({ lines: [`+ ${added}`, redVerdict(0, 1)], code: 1 });
    });

    it("one line gone from the database → that line with `-` and nothing else, expected_only=1 database_only=0", () => {
      expect(checked(WHOLE, textOf(SAMPLE.filter((line) => line !== OWNER)))).toEqual({ lines: [`- ${OWNER}`, redVerdict(1, 0)], code: 1 });
    });

    it("a line said twice by the database against once in the file → named once with `+`; twice in the file against once → once with `-`; twice in both → equal", () => {
      const twice = textOf([...SAMPLE, MEMBER]);
      expect(checked(WHOLE, twice)).toEqual({ lines: [`+ ${MEMBER}`, redVerdict(0, 1)], code: 1 });
      expect(checked(twice, WHOLE)).toEqual({ lines: [`- ${MEMBER}`, redVerdict(1, 0)], code: 1 });
      expect(checked(twice, twice)).toEqual({ lines: [equalVerdict(SAMPLE.length + 2)], code: 0 });
    });

    it("several differences, the answer written down whole: every line by its bytes whatever its sign, then the verdict", () => {
      const onlyInTheDatabase = "member authenticated has os_reader admin f inherit f set t by postgres";
      const file = textOf([BECOMES, MEMBER, OWNER, ROLE]);
      const database = textOf([MEMBER, onlyInTheDatabase, OWNER]);
      expect(checked(file, database)).toEqual({ lines: [`- ${BECOMES}`, `+ ${onlyInTheDatabase}`, `- ${ROLE}`, redVerdict(2, 1)], code: 1 });
    });
  });

  describe("A.2 the expected file is judged before it is compared", () => {
    const UTF16_FIRST = 'becomes "\u{1F600}" os_owner';
    const BYTES_FIRST = 'becomes "！" os_owner';

    const malformations: [string, string][] = [
      ["no bytes at all", ""],
      ["a wrong first line: a snapshot's", WHOLE.replace(FIRST_LINE, "snapshot-format 1")],
      ["a wrong first line: separation-format 2", WHOLE.replace(FIRST_LINE, "separation-format 2")],
      ["a first line missing", WHOLE.slice(FIRST_LINE.length + 1)],
      ["an unsorted file: two lines out of order", `${FIRST_LINE}\n${ROLE}\n${MEMBER}\n`],
      ["an unsorted file: in order by UTF-16 code units, out of order by UTF-8 bytes", `${FIRST_LINE}\n${UTF16_FIRST}\n${BYTES_FIRST}\n`],
      ["a line of no kind: a snapshot's schema line", textOf([...SAMPLE, "schema os owner os_owner"])],
      ["a line of no kind: a snapshot's publication line", textOf([...SAMPLE, "publication supabase_realtime has os.parts columns * where -"])],
      ["a line of no kind: a snapshot's role-setting line", textOf([...SAMPLE, "role-setting * in postgres app.settings.jwt_exp=<hidden>"])],
      ["a line of no kind: a kind's word misspelled", textOf([...SAMPLE, "grants schema os to anon USAGE option f by os_owner stored"])],
      ["a line of no kind: a kind's word in capitals", textOf([...SAMPLE, ROLE.replace("role ", "Role ")])],
      ["a line of no kind: a kind's word and nothing after it", textOf([...SAMPLE, "becomes"])],
      ["a line of no kind: the word definer and nothing after it", textOf([...SAMPLE, "definer"])],
      ["an unescaped file: a backslash that begins no escape", textOf([...SAMPLE, 'becomes postgres "os_a\\b"'])],
      ["an unescaped file: a backslash that ends its line", textOf([...SAMPLE, "becomes postgres os_owner\\"])],
      ["a carriage return ending each line", WHOLE.replaceAll("\n", "\r\n")],
      ["no final newline", WHOLE.slice(0, -1)],
      ["an empty line", WHOLE.replace(`${FIRST_LINE}\n`, `${FIRST_LINE}\n\n`)],
      ["an empty last line", `${WHOLE}\n`],
    ];
    it.each(malformations)("%s → SEPARATION_REFUSED expected-malformed, exit 2 — against a good text, and against its own bytes", (_what, content) => {
      expect(checked(content, WHOLE)).toEqual({ lines: [MALFORMED], code: 2 });
      expect(checked(content, content)).toEqual({ lines: [MALFORMED], code: 2 });
    });

    const notUtf8: [string, Buffer][] = [
      ["a byte-order mark before the first line", Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(WHOLE, "utf8")])],
      ["a byte that is never UTF-8 (0xff)", Buffer.concat([Buffer.from(`${FIRST_LINE}\nbecomes postgres `, "utf8"), Buffer.from([0xff]), Buffer.from("\n", "utf8")])],
    ];
    it.each(notUtf8)("%s → SEPARATION_REFUSED expected-malformed, exit 2", (_what, bytes) => {
      expect(checked(bytes, WHOLE)).toEqual({ lines: [MALFORMED], code: 2 });
    });

    it.each([DEPENDS, EVENT_TRIGGER, PUBLISHES])("the judge knows the kinds the audits added (§10.1): the first line and `%s` → SEPARATION_EQUAL lines=2", (line) => {
      const text = `${FIRST_LINE}\n${line}\n`;
      expect(checked(text, text)).toEqual({ lines: [equalVerdict(2)], code: 0 });
    });

    it("the judge knows the kind piece 7b added (its SPEC §9.1 C3): the first line and a definer line of each form → SEPARATION_EQUAL lines=3", () => {
      const text = `${FIRST_LINE}\n${DEFINER}\n${DEFINER_PROCEDURE}\n`;
      expect(checked(text, text)).toEqual({ lines: [equalVerdict(3)], code: 0 });
    });

    it("the judge refuses no file in the form: the same two lines by their bytes, the three escapes inside a name, the first line alone", () => {
      const inOrder = `${FIRST_LINE}\n${BYTES_FIRST}\n${UTF16_FIRST}\n`;
      expect(checked(inOrder, inOrder)).toEqual({ lines: [equalVerdict(3)], code: 0 });
      const escaped = `${FIRST_LINE}\nbecomes postgres "os_a\\\\b\\nc\\rd"\n`;
      expect(checked(escaped, escaped)).toEqual({ lines: [equalVerdict(2)], code: 0 });
      expect(checked(`${FIRST_LINE}\n`, `${FIRST_LINE}\n`)).toEqual({ lines: [equalVerdict(1)], code: 0 });
    });
  });
}
