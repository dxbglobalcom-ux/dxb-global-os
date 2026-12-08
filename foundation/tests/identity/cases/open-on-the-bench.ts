import { createHash } from "node:crypto";
import { expect } from "vitest";
import type { FoundationLogin } from "@dxb-foundation/bench";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { THE_CEOS, rowsAlone, thePrincipals } from "../../principals/fixtures/the-principals.ts";
import { aMessage, aTopicName } from "../../broadcast/fixtures/delivery-senders.ts";
import { ANSWERED_WITHIN_MS, expectDelivered, ready, saw } from "../../broadcast/fixtures/delivery-subscriber.ts";
import { say, signed, thePlatform } from "../fixtures/the-platform.ts";
import { inATopicScene } from "../fixtures/the-topic-clients.ts";
import type { Account } from "../fixtures/the-platform.ts";

// Piece 16's SPEC §5 T1.9 and §2 decision 9: what is OPEN on the bench, held as it is, each case named OPEN. The bench's
// secrets are the platform tool's public ones — the signing secret is its built-in constant, every database login reads
// it from the database's own defaults, and the admin key is derived from it — so on the bench the piece proves the
// mechanism (every HTTP way closed, the door believing the platform's two logins and nobody else) and holds here what is
// open. WHAT TURNS EACH: PLAN.md §12, the rows this piece adds with its records (SPEC §2 decision 9) — the signing secret
// out of the database's defaults (a superuser's step: the installer is refused, 42501) and out of every resident
// service's reach; the admin key's custody — landing in stage 5, the company's platform (PLAN.md §6). The day one turns,
// its case goes red here and is turned with it. Nothing of a secret is printed: a token is signed in memory, and the
// secret a login reads is compared by its digest, computed inside the database.

const THE_DOOR = "/rest/v1/rpc/fn_is_ceo";
const NOBODYS_SIGN_IN = "0a0a0a0a-0000-4000-8000-0000000000f1";

/** The digest of the signing secret as a session of the login reads it from the database's defaults: only the digest leaves the database. */
const DIGEST_OF_THE_DEFAULT = "select pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(coalesce(pg_catalog.current_setting('app.settings.jwt_secret', true), ''), 'UTF8')), 'hex')";

export function aTokenSignedUnderHisSignInIsBelieved(aCase: Step): void {
  aCase(`T1.9 OPEN (turned by PLAN.md §12's row for the signing secret's custody — stage 5): a token signed with the platform's signing secret under his sign-in — claims the test wrote itself: his row's sign-in as sub, the role and the audience authenticated, an hour to live; no sign-in service issued it — is answered 200 true by the door; the same with a sign-in nobody holds, 200 false`, LOOK_MS, async () => {
    const hisSignIn = rowsAlone(await thePrincipals()).find((row) => row.id === THE_CEOS)?.sign_in;
    expect(typeof hisSignIn, "the CEO's row is bound").toBe("string");
    const now = Math.floor(Date.now() / 1000);
    const under = (sub: unknown) => signed({ sub, role: "authenticated", aud: "authenticated", iat: now, exp: now + 3_600 }, thePlatform().signingSecret);
    const asking = (sub: unknown) => say({ method: "POST", path: THE_DOOR, bearer: under(sub), body: {} });
    expect([await asking(hisSignIn), await asking(NOBODYS_SIGN_IN)]).toEqual(["200 true", "200 false"]);
  });
}

export function aChainLoginReadsTheSigningSecret(aCase: Step): void {
  aCase("T1.9 OPEN (turned by PLAN.md §12's row for the signing secret out of the database's defaults — stage 5): each of the chain's four logins, on a session of its own, reads app.settings.jwt_secret from the database's defaults — its digest, computed in the database, equals the digest of the signing secret the bench's stack names", LOOK_MS, async () => {
    const theStacks = createHash("sha256").update(thePlatform().signingSecret).digest("hex");
    const read: Record<string, boolean> = {};
    for (const login of THE_FOUR) read[login] = (await asItself(login as FoundationLogin, (client) => valueOf(client, DIGEST_OF_THE_DEFAULT))) === theStacks;
    expect(read).toEqual({ os_engine: true, os_executor: true, os_intake: true, os_reader: true });
  });
}

export function theAdminKeyJoinsAPrivateTopic(aCase: Step, theSecondAccount: () => Account): void {
  aCase(`T1.9 OPEN (turned by PLAN.md §12's row for the admin key's custody — stage 5): a client that holds the admin key joins a private os: topic — acknowledged and made ready — and receives a "look" a door of os sent through os.broadcast, whole, with its row's id; on the same topic a client that holds the anon key alone is refused (CHANNEL_ERROR within ${ANSWERED_WITHIN_MS} ms): the join is the key's, not an open topic's`, LOOK_MS, () =>
    inATopicScene(theSecondAccount(), async (scene) => {
      const topic = `os:${aTopicName()}`;
      const admin = scene.joined(scene.holdingTheAdminKey(), "a client holding the admin key", topic);
      await ready(admin, scene.throughTheDoor);
      const look = aMessage(topic, "look", { to: "whoever holds the admin key" });
      expect(await scene.throughTheDoor(look)).toBe(ALLOWED);
      await expectDelivered(admin, look, await scene.rowIdOf(look));
      const anonymous = scene.joined(scene.anonymous(), "an anonymous client", topic);
      const answer = await anonymous.status(() => true, ANSWERED_WITHIN_MS);
      expect(answer?.status, `${anonymous.name} saw ${saw(anonymous)}`).toBe("CHANNEL_ERROR");
    }),
  );
}
