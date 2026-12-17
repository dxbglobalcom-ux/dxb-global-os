import { expect } from "vitest";
import { LOGIN as INSTALLER } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ALLOWED, answersTo, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { inTheOwnersSession, rowsAlone, theOwnerSays, thePrincipals } from "../fixtures/the-principals.ts";

// Piece 15's SPEC §5 T1.2: the table's rules, tried by the owner — the one role that reaches the table. Every row of
// the list is an INSERT of its own in a savepoint of one transaction that is rolled back: a row that is taken is gone
// before the next is tried, and nothing of the set-up stays. Each refused row breaks the rule it is named for and, where
// it can, no other; where it cannot — a kind outside the four is also no kind the stands-for rule knows, and a service
// flagged CEO is also a second CEO — the server names the first it checks: a table's CHECK constraints in the order of
// their names, every CHECK before a unique index. The expected answers are written here by hand from SPEC §4 and the
// contract's file; the server's message names the constraint. Since piece 18 (db/schema/0012-who-works.sql) the
// stands-for rule admits a row of kind agent that names an agent and no login and no sign-in — foundation/tests/workers'
// case; the two agent rows here name none and are still refused by it, the one with a login breaking it twice.
// An external principal now needs a contact (0020), absent from both external probes.

/** A key no row of §4 holds, and a second for the one statement that writes two rows. */
const NEW = "00000000-0000-4000-8000-0000000000f1";
const ANOTHER = "00000000-0000-4000-8000-0000000000f2";
/** A sign-in no row holds. */
const A_SIGN_IN = "00000000-0000-4000-8000-0000000000e1";

const row = (columns: string, values: string): string => `insert into os.principals (${columns}) values (${values})`;

/** The server's refusal of a new row by one of the table's CHECK constraints, word for word. */
const refusedByTheCheck = (rule: string): string => `23514 new row for relation "principals" violates check constraint "principals_${rule}_check"`;

/** The server's refusal of a row by a unique index, word for word. */
const refusedByTheIndex = (index: string): string => `23505 duplicate key value violates unique constraint "${index}"`;

type Rule = readonly [what: string, statement: string, answer: string];

const THE_RULES: readonly Rule[] = [
  // Not said by §5: what is taken, without which a refusal below could be one of something else.
  ["a service with a login of its own and no sign-in", row("id, kind, login", `'${NEW}', 'service', 'p15_service'`), ALLOWED],
  ["a human with a sign-in of its own", row("id, kind, sign_in", `'${NEW}', 'human', '${A_SIGN_IN}'`), ALLOWED],
  ["a second human who is not the CEO", row("id, kind", `'${NEW}', 'human'`), ALLOWED],
  ["a kind outside the four", row("id, kind", `'${NEW}', 'robot'`), refusedByTheCheck("kind")],
  ["a service without a login", row("id, kind", `'${NEW}', 'service'`), refusedByTheCheck("stands_for")],
  ["a service with a sign-in", row("id, kind, login, sign_in", `'${NEW}', 'service', 'p15_service', '${A_SIGN_IN}'`), refusedByTheCheck("stands_for")],
  ["a human with a login", row("id, kind, login", `'${NEW}', 'human', 'p15_human'`), refusedByTheCheck("stands_for")],
  ["an agent row naming no agent, without a login", row("id, kind", `'${NEW}', 'agent'`), refusedByTheCheck("stands_for")],
  ["an agent row naming no agent, with a login", row("id, kind, login", `'${NEW}', 'agent', 'p15_agent'`), refusedByTheCheck("stands_for")],
  ["an external row without a login", row("id, kind", `'${NEW}', 'external'`), refusedByTheCheck("stands_for")],
  ["an external row with a login", row("id, kind, login", `'${NEW}', 'external', 'p15_external'`), refusedByTheCheck("stands_for")],
  ["an empty login", row("id, kind, login", `'${NEW}', 'service', ''`), refusedByTheCheck("login")],
  ["a second row of one login", row("id, kind, login", `'${NEW}', 'service', 'os_engine'`), refusedByTheIndex("principals_login_key")],
  ["a second row of one sign-in", row("id, kind, sign_in", `'${NEW}', 'human', '${A_SIGN_IN}'), ('${ANOTHER}', 'human', '${A_SIGN_IN}'`), refusedByTheIndex("principals_sign_in_key")],
  ["a second CEO", row("id, kind, is_ceo", `'${NEW}', 'human', true`), refusedByTheIndex("principals_one_ceo")],
  ["a service flagged CEO", row("id, kind, login, is_ceo", `'${NEW}', 'service', 'p15_service', true`), refusedByTheCheck("ceo")],
];

export function theTablesRules(aCase: Step): void {
  aCase("T1.2 the table's rules, as the owner, each alone and leaving nothing: a kind outside the four; a service without a login; a service with a sign-in; a human with a login; an agent row naming no agent and an external row naming no contact, each with and without a login; an empty login; a second row of one login; a second row of one sign-in; a second CEO; a service flagged CEO — each refused by the constraint that says it, by name. A second human who is not the CEO is taken, and removed; the five rows stand as they stood", LOOK_MS, async () => {
    const before = await thePrincipals();
    // "As they stood" of no rows would say nothing.
    expect(before).toHaveLength(5);
    const answers = await inTheOwnersSession(async (owner) => {
      expect(await whoIs(owner)).toBe(`os_owner ${INSTALLER}`);
      return answersTo(owner, THE_RULES.map(([, statement]) => statement));
    });
    expect(THE_RULES.map(([what], at) => `${what}: ${answers[at]}`)).toEqual(THE_RULES.map(([what, , answer]) => `${what}: ${answer}`));
    expect(await thePrincipals()).toEqual(before);
    // "Taken (and removed)", committed and seen: the second human stands beside the five, and is gone again.
    try {
      await theOwnerSays(row("id, kind", `'${NEW}', 'human'`));
      expect(rowsAlone(await thePrincipals())).toEqual([...rowsAlone(before), { id: NEW, kind: "human", login: null, sign_in: null, is_ceo: false, agent_id: null, contact_id: null }]);
    } finally {
      await theOwnerSays("delete from os.principals where id = $1::pg_catalog.uuid", [NEW]);
    }
    expect(await thePrincipals()).toEqual(before);
  });
}
