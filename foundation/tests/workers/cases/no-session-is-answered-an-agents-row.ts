import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { decisionProbe } from "../../identity/fixtures/the-decision.ts";
import { anAccountMade, hisSession, say, signedIn, theAccountRemoved, type Request, type Token } from "../../identity/fixtures/the-platform.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerOnItsOwn, refusedAtTheSchema, rolledBack, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { ACCEPTED, asExpected, asTheOwner, byKeys, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { committedWhole, removedByKey, type Removal } from "../fixtures/rows-a-case-commits.ts";
import { THE_LOGINS_ROWS, WHO_AM_I, agent, department, inserted, keysOf, principal, seatRole, slugsOf } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.7, its last sentence (§2 decision 10: os.fn_actor() does not change — an agent never opens a
// session): no session is answered an agent's row. A real session of a login cannot see a row no transaction has
// committed, so this case commits an agent and its principal under keys of its own — a department, a seat role, the
// agent, the principal — its set-up judged before the commit, so that nothing half-written is committed
// (fixtures/rows-a-case-commits.ts); and removes them in a `finally`, by key, the principal first, each removal tolerant
// of a row never written and saying how many rows it touched. Whatever failed before the `finally`, what the removals
// touched and what stands after them are judged after it — softly, beside each other — and only then is the first
// failure thrown. Every session is asked before the agent's principal is written and while it stands, and answers alike: each of
// os_engine, os_executor and os_intake its own seeded row; os_reader refused at the schema; the installer itself
// refused the door (42501 — it holds no EXECUTE on os.fn_actor()), and answered nobody only under `set local role
// os_owner`; and over HTTP, as piece 16's cases ask the data API at rpc/fn_is_ceo, his token answered true and
// a second account's false. At rpc/memory_decide only his reaches argument validation. The second account is made by the
// case with the admin key and removed after it. The expected answers are written here by hand, settled at
// evidence/trial-2-cases.txt (P13) and at piece 16's cases.

/** The keys this case commits its four rows under — a department, a seat role, an agent, its principal: what the module's last case finds empty. */
export const COMMITTED_UNDER: readonly string[] = [1, 2, 3, 4].map(keysOf(7, 5));

/** The identity question, asked as piece 16's cases ask it. */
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
  "his decision 400 22023 os.memory_decide: give a proposal, an answer and a reason for a refusal",
  "a second account decision 403 42501 os.memory_decide: only the CEO may decide",
];

/** Each session's answer, as `<who> <answer>`: os.fn_actor() on the logins' own sessions and the installer's, and both signed-in calls over HTTP. */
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
  const his = await hisSession();
  said.push(`his token ${await say(isTheCeo(his))}`);
  said.push(`a second account ${await say(isTheCeo(second))}`);
  said.push(`his decision ${await say(decisionProbe({ bearer: his }))}`);
  said.push(`a second account decision ${await say(decisionProbe({ bearer: second }))}`);
  return said;
}

export function noSessionIsAnsweredAnAgentsRow(aCase: Step): void {
  aCase("T1.7 no session is answered an agent's row: an agent and its principal committed under keys of the case's own — the set-up judged before its commit, committed only whole — and removed by key in a finally, the principal first. Before it is written and while it stands, os.fn_actor() answers os_engine, os_executor and os_intake each its own seeded row; os_reader is refused at the schema (42501); the installer itself is refused the door (42501 permission denied for function fn_actor), and is answered nobody (null) only under set local role os_owner; over HTTP his token is answered 200 true at rpc/fn_is_ceo — his own row — and a second account 200 false. At rpc/memory_decide the same null proposal reaches validation for him (400 22023) and is refused for the second account (403 42501); the four rows are then removed, each removal saying it touched its one, and nothing stands under the case's keys — both judged after the finally whatever failed before it", 6 * LOOK_MS, async () => {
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
    const removals: Removal[] = [
      ["removed by key: the agent's principal", "os.principals", K(4)],
      ["removed by key: the agent", "os.agents", K(3)],
      ["removed by key: the seat role", "os.seat_roles", K(2)],
      ["removed by key: the department", "os.departments", K(1)],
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
      let failed: { error: unknown } | undefined;
      try {
        // Judged before the commit: a set-up that does not answer as expected is rolled back whole, and the case fails here.
        expect(await committedWhole(written), "the agent and its principal, committed whole or not at all").toEqual([...asExpected(written), `commit: ${ACCEPTED}`]);
        expect(await standing(), "the agent's principal stands").toEqual({ principals: [itsPrincipal], agents: [theAgent], seat_roles: 1, departments: 1 });
        expect.soft(await theAnswers(secondsSession), "with the agent's principal standing").toEqual(AS_BEFORE);
      } catch (error) {
        failed = { error };
      } finally {
        removed = await removedByKey(removals);
      }
      // Run whatever failed above: each is soft, so the two are said side by side; the first failure is thrown after them.
      expect.soft(removed, "each removal by key, and the rows it touched").toEqual([...removals.map(([what]) => `${what}: touched 1`), `commit: ${ACCEPTED}`]);
      expect.soft(await standing(), "nothing stands under the case's keys").toEqual({ principals: [], agents: [], seat_roles: 0, departments: 0 });
      if (failed !== undefined) throw failed.error;
    } finally {
      expect(await theAccountRemoved(second.id), "the second account removed").toMatch(/^200 /);
    }
  });
}
