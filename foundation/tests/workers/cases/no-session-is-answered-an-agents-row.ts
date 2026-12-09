import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { anAccountMade, hisSession, say, signedIn, theAccountRemoved, type Request, type Token } from "../../identity/fixtures/the-platform.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerOnItsOwn, refusedAtTheSchema, rolledBack, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { ACCEPTED, asExpected, asTheOwner, byKeys, committed, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { THE_LOGINS_ROWS, WHO_AM_I, agent, department, inserted, keysOf, principal, seatRole, slugsOf } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.7, its last sentence (§2 decision 10: os.fn_actor() does not change — an agent never opens a
// session): no session is answered an agent's row. A real session of a login cannot see a row no transaction has
// committed, so this case commits an agent and its principal under keys of its own — a department, a seat role, the
// agent, the principal — and removes them in a `finally`, by key, the principal first, each removal touching its one
// row. Every session is asked before the agent's principal is written and while it stands, and answers alike: each of
// os_engine, os_executor and os_intake its own seeded row; os_reader refused at the schema; the installer itself
// refused the door (42501 — it holds no EXECUTE on os.fn_actor()), and answered nobody only under `set local role
// os_owner`; and over HTTP, as piece 16's cases ask the data API (rpc/fn_is_ceo, the one door of os a signed-in client
// may call), his token answered true — his own row, the CEO's — and a second account's false, the account made by the
// case with the admin key and removed after it. The expected answers are written here by hand, settled at
// evidence/trial-2-cases.txt (P13) and at piece 16's cases.

/** The keys this case commits its four rows under — a department, a seat role, an agent, its principal: what the module's last case finds empty. */
export const COMMITTED_UNDER: readonly string[] = [1, 2, 3, 4].map(keysOf(7, 5));

/** The door of the data API a signed-in client may call, asked as piece 16's cases ask it. */
const isTheCeo = (bearer: Token): Request => ({ method: "POST", path: "/rest/v1/rpc/fn_is_ceo", apikey: "the anon key", bearer, body: {} });

/** What every session is answered, before the agent's principal stands and while it stands. */
const AS_BEFORE = [
  `os_engine ${THE_LOGINS_ROWS.os_engine}`,
  `os_executor ${THE_LOGINS_ROWS.os_executor}`,
  `os_intake ${THE_LOGINS_ROWS.os_intake}`,
  `os_reader ${refusedAtTheSchema("os")}`,
  "the installer 42501 permission denied for function fn_actor",
  "the installer as the owner null",
  "his token 200 true",
  "a second account 200 false",
];

/** Each session's answer, as `<who> <answer>`: os.fn_actor() on the logins' own sessions and the installer's, and the CEO's door over HTTP. */
async function theAnswers(second: Token): Promise<string[]> {
  const said: string[] = [];
  for (const login of ["os_engine", "os_executor", "os_intake"] as const) said.push(`${login} ${String(await asItself(login, (client) => valueOf(client, WHO_AM_I)))}`);
  said.push(`os_reader ${await asItself("os_reader", (reader) => answerOnItsOwn(reader, WHO_AM_I))}`);
  const itself = await onTheInstance(async (installer) => {
    expect(await whoIs(installer)).toBe(`${INSTALLER} ${INSTALLER}`);
    return answerOnItsOwn(installer, WHO_AM_I);
  });
  said.push(`the installer ${itself}`);
  const asTheOwnerItIs = await onTheInstance((installer) =>
    rolledBack(installer, async () => {
      await installer.query("set local role os_owner");
      expect(await whoIs(installer)).toBe(`os_owner ${INSTALLER}`);
      return valueOf(installer, WHO_AM_I);
    }),
  );
  said.push(`the installer as the owner ${String(asTheOwnerItIs)}`);
  said.push(`his token ${await say(isTheCeo(await hisSession()))}`);
  said.push(`a second account ${await say(isTheCeo(second))}`);
  return said;
}

export function noSessionIsAnsweredAnAgentsRow(aCase: Step): void {
  aCase("T1.7 no session is answered an agent's row: an agent and its principal committed under keys of the case's own, and removed by key in a finally, the principal first. Before it is written and while it stands, os.fn_actor() answers os_engine, os_executor and os_intake each its own seeded row; os_reader is refused at the schema (42501); the installer itself is refused the door (42501 permission denied for function fn_actor), and is answered nobody (null) only under set local role os_owner; over HTTP his token is answered 200 true at rpc/fn_is_ceo — his own row — and a second account 200 false; the four rows are then removed, each touching its one, and nothing stands under the case's keys", 6 * LOOK_MS, async () => {
    const K = keysOf(7, 5);
    const { slug } = slugsOf(7, 5);
    const theAgent = agent(K(3), slug("agent"), K(2), K(1), "active");
    const itsPrincipal = principal(K(4), "agent", K(3));
    const written: Act[] = [
      ["a department", inserted("departments", department(K(1), slug("studio"))), ACCEPTED],
      ["a seat role", inserted("seat_roles", seatRole(K(2), slug("walled"), "walled")), ACCEPTED],
      ["an agent in it", inserted("agents", theAgent), ACCEPTED],
      ["the agent's principal", inserted("principals", itsPrincipal), ACCEPTED],
    ];
    const removing: Act[] = [
      ["removed by key: the agent's principal", ["delete from os.principals where id = $1", [K(4)]], ACCEPTED],
      ["removed by key: the agent", ["delete from os.agents where id = $1", [K(3)]], ACCEPTED],
      ["removed by key: the seat role", ["delete from os.seat_roles where id = $1", [K(2)]], ACCEPTED],
      ["removed by key: the department", ["delete from os.departments where id = $1", [K(1)]], ACCEPTED],
    ];
    const standing = () =>
      asTheOwner(async (owner) => ({
        principals: await byKeys(owner, "os.principals", [K(4)]),
        agents: await byKeys(owner, "os.agents", [K(3)]),
        seat_roles: (await byKeys(owner, "os.seat_roles", [K(2)])).length,
        departments: (await byKeys(owner, "os.departments", [K(1)])).length,
      }));
    const second = await anAccountMade("t1-7-5-second");
    try {
      const secondsSession = await signedIn(second);
      expect.soft(await theAnswers(secondsSession), "before the agent's principal is written").toEqual(AS_BEFORE);
      let removed: string[] = [];
      try {
        expect(await committed(written), "the agent and its principal, committed").toEqual([...asExpected(written), `commit: ${ACCEPTED}`]);
        expect(await standing(), "the agent's principal stands").toEqual({ principals: [itsPrincipal], agents: [theAgent], seat_roles: 1, departments: 1 });
        expect.soft(await theAnswers(secondsSession), "with the agent's principal standing").toEqual(AS_BEFORE);
      } finally {
        removed = await committed(removing);
      }
      expect(removed, "each removal by key took its one row").toEqual([...asExpected(removing), `commit: ${ACCEPTED}`]);
      expect(await standing(), "nothing stands under the case's keys").toEqual({ principals: [], agents: [], seat_roles: 0, departments: 0 });
    } finally {
      expect(await theAccountRemoved(second.id), "the second account removed").toMatch(/^200 /);
    }
  });
}
