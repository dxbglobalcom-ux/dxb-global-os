// One login's sweep of everything outside the new side (piece 7's SPEC §6.C.2), made as §6.C says a denial counts:
// on one connection the login is seen to be itself, every statement form is first seen to succeed on the fixture
// granted to it, each attempt then stands in a savepoint of its own, and the login is seen to be itself again.
import type { Client } from "pg";
import { expect } from "vitest";
import { loginConnectionString, type FoundationLogin } from "@dxb-foundation/bench";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { type Attempt, type Catalogued, type Predicted, attempted, cataloguedFor, objectsPredicted, predictedFor, said, sentAndUntried } from "./attempts-catalogue.ts";
import { OUTSIDE } from "./attempts-classes.ts";
import { EVERYTHING_GRANTED, FIXTURE_SCHEMA } from "./attempts-fixtures.ts";
import { answerTo, rolledBack, whoIs } from "./attempts-forms.ts";

export type Swept = {
  role: string;
  /** `<schema> <objects>` as the catalogue counts what the schemas hold, and as the predictions hold it: equal when the sweep met everything. */
  counted: string[];
  met: string[];
  attempts: Attempt[];
  /** What no statement was sent for, each with its reason. */
  untried: Predicted[];
};

/** Every form tried on the fixture as `role`, inside the transaction the caller opened — the test's own objects: nothing is left untried. */
export const formsOnTheFixture = async (client: Client, role: string): Promise<Attempt[]> => attempted(client, await predictedFor(role, [FIXTURE_SCHEMA]));

/**
 * The sweep as `role`. The predictions are read now, as the installer — or are the ones given, for a case that
 * holds the server against a catalogue read earlier. The transaction is rolled back, whatever it did.
 */
export async function sweptAs(role: FoundationLogin, readEarlier?: Catalogued): Promise<Swept> {
  const { predicted, counted } = readEarlier ?? (await cataloguedFor(role, OUTSIDE));
  const { sent, untried } = sentAndUntried(predicted);
  const attempts = await afterEveryFormSucceeded(role, (login) => attempted(login, sent));
  return { role, counted, met: objectsPredicted(predicted), attempts, untried };
}

/**
 * Each statement's answer as `role`, as a denial counts (§6.C): on the same connection as the sweep's — the login seen
 * to be itself, every form first seen to succeed on the fixture, each statement in a savepoint of its own, the login
 * seen to be itself again — in one transaction rolled back.
 */
export const answeredAs = (role: FoundationLogin, statements: readonly string[]): Promise<string[]> =>
  afterEveryFormSucceeded(role, async (login) => {
    const answers: string[] = [];
    for (const statement of statements) answers.push(await answerTo(login, statement));
    return answers;
  });

/** `work` on a connection of `role`'s own, inside a transaction rolled back, once every form succeeded on the fixture there; the login seen to be itself before and after. */
const afterEveryFormSucceeded = <T>(role: FoundationLogin, work: (login: Client) => Promise<T>): Promise<T> =>
  asLogin(loginConnectionString(role), async (login) => {
    expect(await whoIs(login)).toBe(`${role} ${role}`);
    const done = await rolledBack(login, async () => {
      expect((await formsOnTheFixture(login, role)).map(said), `${role}: every form on the fixture, before the attempts`).toEqual(EVERYTHING_GRANTED.answers);
      return work(login);
    });
    expect(await whoIs(login)).toBe(`${role} ${role}`);
    return done;
  });
