import { expect } from "vitest";
import { UUID } from "../../bench/fixtures/the-ceo-step.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, asTheOwner, byKeys, rowsOf, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { contact, inserted as shape, party } from "../../shape/fixtures/the-shape.ts";
import { BOUND, rowsWithoutHim } from "../fixtures/the-rows-that-stand.ts";
import { THE_CEOS, THE_FIVE_KEYS, THE_LOGINS_ROWS, agent, inserted, principal, theSeats } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.7, the table's half (§2 decision 10): a principal of kind agent stands for exactly one agent's
// row — os.principals gains agent_id, unique and a key onto os.agents, and principals_stands_for_check its third branch:
// an agent's principal names an agent and neither a login nor a sign-in; a human's and a service's name no agent;
// since 0020 someone outside must name exactly one contact and no agent. The five rows the chain seeds are read by their own keys, each whole. Each refused
// row breaks the one rule it is named for; the expected answers are written here by hand from the contract and settled
// at evidence/trial-2-cases.txt. The owner's acts, in a transaction rolled back: the seeded rows stay as they stand.

/** The five seeded rows after 0020, by key — the CEO's with the sign-in the install bound, said `<bound>`, each standing for no agent. */
const THE_FIVE_AS_THEY_STAND = [
  { id: THE_CEOS, kind: "human", login: null, sign_in: BOUND, is_ceo: true, agent_id: null, contact_id: null },
  { id: THE_LOGINS_ROWS.os_engine, kind: "service", login: "os_engine", sign_in: null, is_ceo: false, agent_id: null, contact_id: null },
  { id: THE_LOGINS_ROWS.os_executor, kind: "service", login: "os_executor", sign_in: null, is_ceo: false, agent_id: null, contact_id: null },
  { id: THE_LOGINS_ROWS.os_intake, kind: "service", login: "os_intake", sign_in: null, is_ceo: false, agent_id: null, contact_id: null },
  { id: THE_LOGINS_ROWS.os_reader, kind: "service", login: "os_reader", sign_in: null, is_ceo: false, agent_id: null, contact_id: null },
];

/** Rows read back as a case shows them: the bound sign-in said `<bound>` in every row and column, and the CEO's own said `<another sign-in>` where it is not the bound one (fixtures/the-rows-that-stand.ts) — no expectation here prints an account's key. */
const withHisSignInSaid = rowsWithoutHim;

export function theAgentsPrincipal(aCase: Step, hisSignIn: () => string): void {
  aCase("T1.7 the five seeded rows as they stand, each with no agent — read by their own keys, each whole: the CEO's, a human with no login, the sign-in the install bound (said <bound>) and the CEO's flag; and os_engine's, os_executor's, os_intake's and os_reader's, each a service with its login, no sign-in, not the CEO — every one with agent_id and contact_id null and no other column", LOOK_MS, async () => {
    const bound = hisSignIn();
    expect(UUID.test(bound), "the set-up kept the sign-in the install bound").toBe(true);
    const read = await asTheOwner((owner) => byKeys(owner, "os.principals", THE_FIVE_KEYS));
    expect(withHisSignInSaid(read, bound)).toEqual(THE_FIVE_AS_THEY_STAND);
  });

  aCase("T1.7 an agent's principal accepted and read back whole — kind agent, the agent it stands for, no login, no sign-in, not the CEO; refused at the stands-for rule (23514 principals_stands_for_check): an agent's principal with no agent, with a login, with a sign-in; refused at the key onto os.agents (23503 principals_agent_id_fkey): an agent no row holds; refused at the agent's unique key (23505 principals_agent_id_key): a second principal for one agent — each try for an agent of its own; and an agent may stand with no principal: the second and the third agents, which no row names", LOOK_MS, async () => {
    const S = theSeats(7, 2);
    const itsPrincipal = principal(S.K(20), "agent", S.K(10));
    const acts: Act[] = [
      ...S.acts,
      ["set-up: an agent", inserted("agents", agent(S.K(10), S.slug("a10"), S.id.walled, S.id.home, "active")), ACCEPTED],
      ["set-up: a second agent", inserted("agents", agent(S.K(11), S.slug("a11"), S.id.walled, S.id.home, "active")), ACCEPTED],
      ["set-up: a third agent", inserted("agents", agent(S.K(12), S.slug("a12"), S.id.walled, S.id.home, "active")), ACCEPTED],
      ["the first agent's principal", inserted("principals", itsPrincipal), ACCEPTED],
      ["an agent's principal with no agent", inserted("principals", principal(S.K(21), "agent", null)), "23514 principals_stands_for_check"],
      ["an agent's principal with a login, for the second agent", inserted("principals", principal(S.K(22), "agent", S.K(11), "t1_7_2_login")), "23514 principals_stands_for_check"],
      ["an agent's principal with a sign-in, for the third agent", inserted("principals", principal(S.K(23), "agent", S.K(12), null, S.K(90))), "23514 principals_stands_for_check"],
      ["an agent's principal naming an agent no row holds", inserted("principals", principal(S.K(24), "agent", S.K(99))), "23503 principals_agent_id_fkey"],
      ["a second principal for the first agent", inserted("principals", principal(S.K(25), "agent", S.K(10))), "23505 principals_agent_id_key"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.principals", [20, 21, 22, 23, 24, 25].map(S.K))).toEqual([itsPrincipal]);
      expect(await rowsOf(owner, "os.principals", "t.agent_id = any($1::pg_catalog.uuid[]) order by t.id", [[S.K(10), S.K(11), S.K(12)]])).toEqual([itsPrincipal]);
    });
  });

  aCase("T1.7 a service and a human are given no agent, at their making and afterwards (23514 principals_stands_for_check): a service with a login and an agent, a human with an agent, a human with a sign-in and an agent, each at its making; a service and a human of the case's own given an agent afterwards; each of the five seeded rows — the CEO's among them — given an agent: refused each; the case's two and the five read back with no agent", LOOK_MS, async () => {
    const S = theSeats(7, 3);
    const bound = hisSignIn();
    const aService = principal(S.K(20), "service", null, "t1_7_3_service");
    const aHuman = principal(S.K(21), "human", null, null, S.K(91));
    const givenTheAgent = (what: string, id: string): Act => [`${what} given the agent afterwards`, ["update os.principals set agent_id = $2 where id = $1", [id, S.K(10)]], "23514 principals_stands_for_check"];
    const acts: Act[] = [
      ...S.acts,
      ["set-up: an agent", inserted("agents", agent(S.K(10), S.slug("a10"), S.id.walled, S.id.home, "active")), ACCEPTED],
      ["a service with a login and an agent, at its making", inserted("principals", principal(S.K(22), "service", S.K(10), "t1_7_3_other")), "23514 principals_stands_for_check"],
      ["a human with an agent, at its making", inserted("principals", principal(S.K(23), "human", S.K(10))), "23514 principals_stands_for_check"],
      ["a human with a sign-in and an agent, at its making", inserted("principals", principal(S.K(24), "human", S.K(10), null, S.K(92))), "23514 principals_stands_for_check"],
      ["set-up: a service of the case's own", inserted("principals", aService), ACCEPTED],
      ["set-up: a human of the case's own, with a sign-in", inserted("principals", aHuman), ACCEPTED],
      givenTheAgent("the case's service", S.K(20)),
      givenTheAgent("the case's human", S.K(21)),
      givenTheAgent("the CEO's row", THE_CEOS),
      givenTheAgent("os_engine's row", THE_LOGINS_ROWS.os_engine),
      givenTheAgent("os_executor's row", THE_LOGINS_ROWS.os_executor),
      givenTheAgent("os_intake's row", THE_LOGINS_ROWS.os_intake),
      givenTheAgent("os_reader's row", THE_LOGINS_ROWS.os_reader),
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.principals", [20, 21, 22, 23, 24].map(S.K))).toEqual([aService, aHuman]);
      expect(withHisSignInSaid(await byKeys(owner, "os.principals", THE_FIVE_KEYS), bound)).toEqual(THE_FIVE_AS_THEY_STAND);
    });
  });

  theOutsideTheRemovalAndTheCeo(aCase);
}

/** The last case of the module: what every case before it set up, taken back — by keys, never by a sweep of the table. */
export function whatTheCasesTookBack(aCase: Step, hisSignIn: () => string, committedUnder: readonly string[]): void {
  aCase("T1.7 what the cases set up, they took back: the five seeded rows, read by their own keys, stand as they stood — each whole, with no agent — and nothing stands, in os.principals, os.agents, os.seat_roles or os.departments, under the keys of the case that committed its rows", LOOK_MS, async () => {
    const bound = hisSignIn();
    const read = await asTheOwner(async (owner) => ({
      five: withHisSignInSaid(await byKeys(owner, "os.principals", THE_FIVE_KEYS), bound),
      committed: [
        ...(await byKeys(owner, "os.principals", committedUnder)),
        ...(await byKeys(owner, "os.agents", committedUnder)),
        ...(await byKeys(owner, "os.seat_roles", committedUnder)),
        ...(await byKeys(owner, "os.departments", committedUnder)),
      ],
    }));
    expect(read).toEqual({ five: THE_FIVE_AS_THEY_STAND, committed: [] });
  });
}

function theOutsideTheRemovalAndTheCeo(aCase: Step): void {
  aCase("T1.7 since piece 24 a contact alone admits an external principal. An external row without a contact or with an agent is refused (23514 principals_stands_for_check); an agent a principal stands for cannot be removed (23503 principals_agent_id_fkey); an agent's principal cannot be the CEO — flagged so at its making, or afterwards (23514 principals_ceo_check) — the agent and its principal read back as written", LOOK_MS, async () => {
    const S = theSeats(7, 4);
    const theAgent = agent(S.K(10), S.slug("a10"), S.id.walled, S.id.home, "active");
    const itsPrincipal = principal(S.K(20), "agent", S.K(10));
    const external = { ...principal(S.K(24), "external", null), contact_id: S.K(31) };
    const acts: Act[] = [
      ...S.acts,
      ["set-up: an agent", inserted("agents", theAgent), ACCEPTED],
      ["set-up: a second agent", inserted("agents", agent(S.K(11), S.slug("a11"), S.id.walled, S.id.home, "active")), ACCEPTED],
      ["set-up: the first agent's principal", inserted("principals", itsPrincipal), ACCEPTED],
      ["set-up: a party", shape("parties", party(S.K(30), "organisation")), ACCEPTED],
      ["set-up: a contact", shape("contacts", contact(S.K(31), S.K(30), "Ali", null)), ACCEPTED],
      ["someone outside, standing for nothing", inserted("principals", principal(S.K(21), "external", null)), "23514 principals_stands_for_check"],
      ["someone outside, given an agent", inserted("principals", principal(S.K(22), "external", S.K(11))), "23514 principals_stands_for_check"],
      ["a contact given an agent", inserted("principals", { ...external, id: S.K(25), agent_id: S.K(11) }), "23514 principals_stands_for_check"],
      ["someone outside with a contact only", inserted("principals", external), ACCEPTED],
      ["the agent a principal stands for removed", ["delete from os.agents where id = $1", [S.K(10)]], "23503 principals_agent_id_fkey"],
      ["the second agent's principal flagged the CEO, at its making", inserted("principals", principal(S.K(23), "agent", S.K(11), null, null, true)), "23514 principals_ceo_check"],
      ["the first agent's principal flagged the CEO, afterwards", ["update os.principals set is_ceo = true where id = $1", [S.K(20)]], "23514 principals_ceo_check"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.agents", [S.K(10)])).toEqual([theAgent]);
      expect(await byKeys(owner, "os.principals", [20, 21, 22, 23, 24, 25].map(S.K))).toEqual([itsPrincipal, external]);
    });
  });
}
