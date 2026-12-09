// The platform's baseline (piece 16's SPEC §5 T1.8; PLAN.md §12 row 14): what the platform itself holds that no text
// of the chain's holds and a platform upgrade could move under it. Read from the catalogue by the installer, one line
// each thing, in four forms — the text's own first line, `baseline-format 1`, says which:
//   setting <role|*> in <database|*> <name>=<value>
//       each per-role and per-database setting (pg_db_role_setting) of every role that is not one of the chain's five,
//       `*` where it holds for every role or every database. A setting whose name holds `secret`, `key`, `token` or
//       `password` (any case) never says its value: it says `(set)` — inside the database, so that the value never
//       reaches this process (since piece 16's audit, Fable B7: `secret` alone before).
//   extension <name> <version> in <schema>
//   event-trigger <name> on <event> tags <tag,…|(any)> enabled <O|D|R|A> owner <role> executes <schema>.<function>(<arguments>)
//   member <role> of <role> admin <true|false> inherit <true|false> set <true|false> by <grantor>
//       every membership authenticator holds, and every one held in authenticator.
// The lines are sorted by their bytes, here — never by the database's collation — and the text ends with one newline.
// Since piece 16, authenticator's `pgrst.db_schemas=os` is one of its lines: the data API's schema list is a setting
// of that role (SPEC §2 decision 2), and a platform upgrade that resets it turns this text red.
import { readFileSync } from "node:fs";
import type { Client } from "pg";
import { columnOf } from "../../chain/fixtures/looking.ts";

export const BASELINE_FORMAT = "baseline-format 1";

/** The committed text: written by hand from the contract and settled at the catalogue. */
export const EXPECTED_BASELINE = new URL("../expected/platform.baseline.txt", import.meta.url);

/** The chain's five roles (foundation/contracts/the-chain.md §4): their settings are the chain's texts', not this one's. */
const THE_CHAINS_ROLES = ["os_owner", "os_engine", "os_executor", "os_intake", "os_reader"];

// Every object is named with its schema, so the reading session's search path changes nothing it says.
const THE_LINES = `
select 'setting ' || coalesce(r.rolname, '*') || ' in ' || coalesce(d.datname, '*') || ' '
       || split_part(c.item, '=', 1) || '='
       || case when split_part(c.item, '=', 1) ~* '(secret|key|token|password)' then '(set)'
               else substr(c.item, pg_catalog.strpos(c.item, '=') + 1) end
  from pg_catalog.pg_db_role_setting s
  left join pg_catalog.pg_roles r on r.oid = s.setrole
  left join pg_catalog.pg_database d on d.oid = s.setdatabase
  cross join lateral pg_catalog.unnest(s.setconfig) c(item)
 where r.rolname is null or not (r.rolname = any ($1::text[]))
union all
select 'extension ' || e.extname || ' ' || e.extversion || ' in ' || n.nspname
  from pg_catalog.pg_extension e join pg_catalog.pg_namespace n on n.oid = e.extnamespace
union all
select 'event-trigger ' || t.evtname || ' on ' || t.evtevent
       || ' tags ' || coalesce(pg_catalog.array_to_string(t.evttags, ','), '(any)')
       || ' enabled ' || t.evtenabled::text || ' owner ' || pg_catalog.pg_get_userbyid(t.evtowner)
       || ' executes ' || pn.nspname || '.' || p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || ')'
  from pg_catalog.pg_event_trigger t
  join pg_catalog.pg_proc p on p.oid = t.evtfoid
  join pg_catalog.pg_namespace pn on pn.oid = p.pronamespace
union all
select 'member ' || pg_catalog.pg_get_userbyid(m.member) || ' of ' || pg_catalog.pg_get_userbyid(m.roleid)
       || ' admin ' || m.admin_option::text || ' inherit ' || m.inherit_option::text || ' set ' || m.set_option::text
       || ' by ' || pg_catalog.pg_get_userbyid(m.grantor)
  from pg_catalog.pg_auth_members m
 where m.member = (select oid from pg_catalog.pg_roles where rolname = 'authenticator')
    or m.roleid = (select oid from pg_catalog.pg_roles where rolname = 'authenticator')`;

/** Sorted by their bytes (UTF-8), as the text is. */
export const byBytes = (lines: readonly string[]): string[] => [...lines].sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));

/** The baseline's lines as the session sees the catalogue now — without the format line, sorted by their bytes. */
export const baselineOn = async (client: Client): Promise<string[]> => byBytes(await columnOf(client, THE_LINES, [THE_CHAINS_ROLES]));

/** The text the lines make: the format line, the lines, one newline after the last. */
export const textOfTheLines = (lines: readonly string[]): string => `${[BASELINE_FORMAT, ...lines].join("\n")}\n`;

/** The words that make a setting's value one never written: in its name, in any case. */
export const A_SECRETS_NAME = /secret|key|token|password/i;

/**
 * What is wrong with a text's form, each said — none for a text that keeps it: the format line first; each line after
 * the one before it by its bytes, so no line twice; no empty line; one newline at the end; and no setting line whose
 * name holds `secret`, `key`, `token` or `password` that says anything but `(set)`.
 */
export function offencesOfTheForm(text: string): string[] {
  const offences: string[] = [];
  if (!text.endsWith("\n") || text.endsWith("\n\n")) offences.push("the text does not end with exactly one newline");
  const [first, ...lines] = text.replace(/\n$/, "").split("\n");
  if (first !== BASELINE_FORMAT) offences.push(`the first line is not "${BASELINE_FORMAT}"`);
  lines.forEach((line, index) => {
    if (line === "") offences.push(`line ${index + 2} is empty`);
    const before = lines[index - 1];
    if (before !== undefined && Buffer.compare(Buffer.from(before), Buffer.from(line)) >= 0) offences.push(`line ${index + 2} does not come after line ${index + 1} by its bytes`);
    const setting = /^setting \S+ in \S+ ([^=]*)=(.*)$/.exec(line);
    if (setting !== null && A_SECRETS_NAME.test(setting[1] ?? "") && setting[2] !== "(set)") offences.push(`line ${index + 2} says the value of a setting whose name holds "${A_SECRETS_NAME.exec(setting[1] ?? "")?.[0]?.toLowerCase()}"`);
  });
  return offences;
}

/** The text's lines, the format line left out. */
export const linesOfTheText = (text: string): string[] => text.replace(/\n$/, "").split("\n").slice(1);

/** The committed text as it stands in the repository. */
export const theExpectedText = (): string => readFileSync(EXPECTED_BASELINE, "utf8");

/** Two sets of lines compared, as the chain's checks say a difference: the text's own lines, and the database's own. */
export type Comparison = { expectedOnly: string[]; databaseOnly: string[] };
export const EQUAL: Comparison = { expectedOnly: [], databaseOnly: [] };

export function compared(expected: readonly string[], database: readonly string[]): Comparison {
  const inDatabase = new Set(database);
  const inExpected = new Set(expected);
  return { expectedOnly: expected.filter((line) => !inDatabase.has(line)), databaseOnly: database.filter((line) => !inExpected.has(line)) };
}

/** The committed text compared with the catalogue as the session sees it now. */
export const theBaselineComparedOn = async (client: Client): Promise<Comparison> => compared(linesOfTheText(theExpectedText()), await baselineOn(client));
