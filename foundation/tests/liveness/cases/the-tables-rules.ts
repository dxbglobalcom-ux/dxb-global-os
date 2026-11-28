import { expect } from "vitest";
import { LOGIN as INSTALLER } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, answersTo, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { inTheOwnersSession, theRows } from "../fixtures/the-table.ts";

// Piece 8's SPEC §5 T1.9: the table's rules, tried by the owner — the one role that reaches the table. Every row is
// an INSERT of its own in a savepoint of one transaction that is rolled back: a row that is taken is gone before the
// next is tried, each refused row breaks one rule and no other, and nothing of the set-up stays. The server names the
// constraint that refused in its message; the expected answers are written here by hand from SPEC §4.

const row = (columns: string, values: string): string => `insert into os.liveness (${columns}) values (${values})`;

/** The server's refusal of a new row by the table's CHECK on this column, word for word. */
const refusedByTheCheckOn = (column: string): string => `23514 new row for relation "liveness" violates check constraint "liveness_${column}_check"`;

/** The server's refusal of a second row of one login. */
const REFUSED_A_SECOND_ROW_OF_A_LOGIN = '23505 duplicate key value violates unique constraint "liveness_login_key"';

/** What is tried, the row, and the answer SPEC §5 T1.9 gives it. */
const THE_RULES: readonly (readonly [what: string, statement: string, answer: string])[] = [
  ["the kind process, with a login", row("id, kind, login", "'liv', 'process', 'liv_login'"), ALLOWED],
  ["the kind lane", row("id, kind", "'liv', 'lane'"), ALLOWED],
  ["the kind channel_link", row("id, kind", "'liv', 'channel_link'"), ALLOWED],
  ["the kind connector", row("id, kind", "'liv', 'connector'"), ALLOWED],
  ["the kind tool_server", row("id, kind", "'liv', 'tool_server'"), ALLOWED],
  ["the kind model_door", row("id, kind", "'liv', 'model_door'"), ALLOWED],
  ["unknown with a time", row("id, kind, observed_at, observed", "'liv', 'lane', now(), 'unknown'"), ALLOWED],
  ["failed with a text", row("id, kind, observed_at, observed, failure", "'liv', 'lane', now(), 'failed', 'the link is down'"), ALLOWED],
  ["a kind outside the six", row("id, kind", "'liv', 'daemon'"), refusedByTheCheckOn("kind")],
  ["a process without a login", row("id, kind", "'liv', 'process'"), refusedByTheCheckOn("login")],
  ["another kind with a login", row("id, kind, login", "'liv', 'lane', 'liv_login'"), refusedByTheCheckOn("login")],
  ["a second row of one login", row("id, kind, login", "'liv', 'process', 'os_engine'"), REFUSED_A_SECOND_ROW_OF_A_LOGIN],
  ["observed without its time", row("id, kind, observed", "'liv', 'lane', 'answers'"), refusedByTheCheckOn("observed_at")],
  ["a time without what was observed", row("id, kind, observed_at", "'liv', 'lane', now()"), refusedByTheCheckOn("observed_at")],
  ["observed outside its three words", row("id, kind, observed_at, observed", "'liv', 'lane', now(), 'alive'"), refusedByTheCheckOn("observed")],
  ["failed without a text", row("id, kind, observed_at, observed", "'liv', 'lane', now(), 'failed'"), refusedByTheCheckOn("failure")],
  ["a text on a row that answers", row("id, kind, observed_at, observed, failure", "'liv', 'lane', now(), 'answers', 'a text'"), refusedByTheCheckOn("failure")],
  ["a text on a row never observed", row("id, kind, failure", "'liv', 'lane', 'a text'"), refusedByTheCheckOn("failure")],
  ["a readiness outside its two words", row("id, kind, readiness", "'liv', 'lane', 'busy'"), refusedByTheCheckOn("readiness")],
  // Not said by §5: the two words a readiness may be, without which the refusal above proves no vocabulary.
  ["the readiness free", row("id, kind, readiness", "'liv', 'lane', 'free'"), ALLOWED],
  ["the readiness full", row("id, kind, readiness", "'liv', 'lane', 'full'"), ALLOWED],
];

type Rule = readonly [what: string, statement: string, answer: string];

/** SPEC §10.2.1: what means nothing — each row taken by the fourth file as it stood before the audit, and refused by the file corrected. */
const WHAT_MEANS_NOTHING: readonly Rule[] = [
  ["an empty id", row("id, kind", "'', 'lane'"), refusedByTheCheckOn("id")],
  ["an empty login on a process", row("id, kind, login", "'liv', 'process', ''"), refusedByTheCheckOn("login")],
  ["an empty text on a failed row", row("id, kind, observed_at, observed, failure", "'liv', 'lane', now(), 'failed', ''"), refusedByTheCheckOn("failure")],
  ["an observation at infinity", row("id, kind, observed_at, observed", "'liv', 'lane', 'infinity', 'answers'"), refusedByTheCheckOn("observed_at")],
  ["an observation at -infinity", row("id, kind, observed_at, observed", "'liv', 'lane', '-infinity', 'unknown'"), refusedByTheCheckOn("observed_at")],
];

/** SPEC §10.2.2: the rules T1.9 did not try — said by the columns themselves, not by a CHECK. */
const THE_COLUMNS_OWN_RULES: readonly Rule[] = [
  ["a kind left empty", row("id, kind", "'liv', null"), '23502 null value in column "kind" of relation "liveness" violates not-null constraint'],
  ["a second row of one id", row("id, kind", "'engine', 'lane'"), '23505 duplicate key value violates unique constraint "liveness_pkey"'],
  ["two rows without a login, together", "insert into os.liveness (id, kind) values ('liv', 'lane'), ('liv_other', 'connector')", ALLOWED],
];

/** Each row tried by the owner as T1.9 tries them — a savepoint each, in one transaction rolled back — is answered as written, and the rows stand as they stood. */
async function expectAnsweredAsWritten(rules: readonly Rule[]): Promise<void> {
  const before = await theRows();
  const answers = await inTheOwnersSession((owner) => answersTo(owner, rules.map(([, statement]) => statement)));
  expect(rules.map(([what], at) => `${what}: ${answers[at]}`)).toEqual(rules.map(([what, , answer]) => `${what}: ${answer}`));
  expect(await theRows()).toEqual(before);
}

export function theTablesRules(aCase: Step): void {
  aCase("T1.9 the table's rules, as the owner: each of the six kinds is taken, unknown with a time and failed with a text are taken; a kind outside the six, a process without a login, another kind with one, a second row of one login, observed without its time and the reverse, observed outside its three words, failed without a text, a text without failed, a readiness outside its two words — each is refused by the constraint that says it, by name; nothing of the set-up stays", LOOK_MS, async () => {
    const before = await theRows();
    const answers = await inTheOwnersSession(async (owner) => {
      expect(await whoIs(owner)).toBe(`os_owner ${INSTALLER}`);
      return answersTo(owner, THE_RULES.map(([, statement]) => statement));
    });
    expect(THE_RULES.map(([what], at) => `${what}: ${answers[at]}`)).toEqual(THE_RULES.map(([what, , answer]) => `${what}: ${answer}`));
    expect(await theRows()).toEqual(before);
  });

  aCase("§10.2.1 the table refuses what means nothing, as the owner: an empty id, an empty login on a process, an empty text on a failed row, an observation at infinity and one at -infinity — each is refused by the constraint that says it, by name; nothing of the set-up stays", LOOK_MS, async () => {
    await expectAnsweredAsWritten(WHAT_MEANS_NOTHING);
  });

  aCase("§10.2.2 the columns' own rules, as the owner: a kind left empty is refused (23502), a second row of one id is refused by liveness_pkey (23505), and two rows without a login are taken together; nothing of the set-up stays", LOOK_MS, async () => {
    await expectAnsweredAsWritten(THE_COLUMNS_OWN_RULES);
  });
}
