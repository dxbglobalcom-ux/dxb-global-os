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
}
