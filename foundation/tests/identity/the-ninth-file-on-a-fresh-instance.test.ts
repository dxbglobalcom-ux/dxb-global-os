import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { chainRoot } from "../chain/fixtures/chain-on-disk.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { columnOf } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { THE_CEO, THE_CLAIMS_ALONE, answered, eachOnASessionOfItsOwn, theApisLoginSwitched, withTheMadeUpSignInBound } from "../principals/fixtures/the-claims.ts";
import { THE_FIVE_BEFORE_0012 } from "../principals/fixtures/the-principals.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, REAL_ROOT, type Step } from "../roles/fixtures/the-run.ts";
import { THE_FALLBACK, whatTheApiServes } from "./fixtures/the-start-up-list.ts";
import { anAccountMade, signedIn, theAccountRemoved, thePlatformIsRead } from "./fixtures/the-platform.ts";

// Piece 16's audit, on an instance made for this module — `fresh` first, `down` last — in the states around the
// chain's ninth file that a clean build with the real chain never shows:
// - BEFORE THE CHAIN (Sol and Astra (b)): the data API serves the fallback the bench's config gives it — the platform's
//   GraphQL placeholder alone — to the anon key and to a signed-in client (an account the admin key makes, removed).
// - THE TIMEOUT IS 0009's (Sol (d): "the platform starts at 8s, so the cases stay green without 0009's statement"):
//   the installer sets authenticated's statement timeout to 3s before the chain; after the chain it is 8s.
// - A FAILED FUNCTIONS PASS LEAVES THE WAY CLOSED, A LATER GOOD RUN OPENS IT (Sol and Astra (b)): a root whose ninth
//   schema file is the real one and whose fn_is_ceo.sql is made to fail — as the passes directory makes a pass fail, by
//   a text the server refuses — answers CHAIN_RED functions-failed, the schema files applied and the pass rolled back
//   whole; the CEO's door stands in the ninth file's closed first form: on the data API's own login switched to
//   authenticated, his claims (the made-up sign-in bound to the CEO's row by the owner) are answered false. Then `chain
//   up` of the real root gives the door its body: the same claims, true. SQL level, the ways of fixtures/the-claims.ts.

/** fn_is_ceo.sql made to fail: its own function, in the house form, whose body names a relation that does not exist. */
const A_DOOR_THE_SERVER_REFUSES = `-- Made to fail by piece 16's tests: its body names a relation that does not exist.
create or replace function os.fn_is_ceo() returns pg_catalog.bool
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select exists (select 1 from os.no_such_relation)
$door$;
`;

/** A root of its own: the real chain's first nine schema files — the chain as its ninth file left it, before any vocabulary (piece 17 brought the first) — and its four function files, fn_is_ceo.sql's text the one above; reference/ empty. */
function theRealChainWithItsDoorRefused(): string {
  const schema = ["0001-roles.sql", "0002-os.sql", "0003-definer-functions-closed.sql", "0004-liveness.sql", "0005-broadcast.sql", "0006-clock.sql", "0007-clock-engine.sql", "0008-principals.sql", "0009-his-sign-in.sql"];
  const root = chainRoot(Object.fromEntries(schema.map((name) => [name, readFileSync(join(REAL_ROOT, "schema", name))])));
  mkdirSync(join(root, "functions"));
  for (const name of ["broadcast.sql", "fn_actor.sql", "liveness_beat.sql"]) writeFileSync(join(root, "functions", name), readFileSync(join(REAL_ROOT, "functions", name)));
  writeFileSync(join(root, "functions", "fn_is_ceo.sql"), A_DOOR_THE_SERVER_REFUSES);
  mkdirSync(join(root, "reference"));
  return root;
}

/** authenticated's own settings for every database, as the catalogue holds them. */
const authenticatedsSettings = (): Promise<string[]> =>
  onTheInstance((installer) =>
    columnOf(installer, "select item from pg_catalog.pg_db_role_setting s cross join pg_catalog.unnest(s.setconfig) as item where s.setrole = 'authenticated'::pg_catalog.regrole and s.setdatabase = 0 order by item collate \"C\""),
  );

/** The CEO's door's body as the catalogue holds it, its white space folded — and whether os.fn_actor() stands. */
const theDoors = (): Promise<string[]> =>
  onTheInstance((installer) =>
    columnOf(
      installer,
      `select 'fn_is_ceo ' || coalesce((select pg_catalog.btrim(pg_catalog.regexp_replace(p.prosrc, '\\s+', ' ', 'g')) from pg_catalog.pg_proc p where p.oid = pg_catalog.to_regprocedure('os.fn_is_ceo()')), '(none)')
       union all select 'fn_actor ' || (pg_catalog.to_regprocedure('os.fn_actor()') is not null)::text`,
    ),
  );

/** His claims said alone, for the session and for a transaction, on the API's own login switched to authenticated: the CEO's door's answers. */
const hisClaimsAsked = (): Promise<string[]> => eachOnASessionOfItsOwn(theApisLoginSwitched, THE_CLAIMS_ALONE, "authenticated through authenticator", [THE_CEO]);
const asItAnswers = (believed: boolean): string[] => answered(THE_CLAIMS_ALONE, (_way, once) => `fn_is_ceo() ${String(believed && once === "said")}`);

const step = orderedSteps();
let theSetUpStood = false;

const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 16's audit — around the chain's ninth file on a fresh instance: the API's fallback before the chain, authenticated's timeout said by 0009, and a failed functions pass that leaves the way closed until a good run", () => {
  afterAll(async () => {
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  step("before the chain, the API serves its fallback alone — the bench's stack says its API address and keys; for the anon key and for a signed-in client (an account made by the admin key, signed in with its password, removed after) alike: the profiles public, os, extensions and auth not served for reads or calls of fn_is_ceo, memory_decide, ruling_write or screen_decide (406 PGRST106), the hint naming graphql_public alone, GET /rest/v1/ listing / and /rpc/graphql alone, rpc/graphql answering that pg_graphql is not enabled, his door not found", COMMAND_MS + LOOK_MS, async () => {
    await thePlatformIsRead();
    const anAccount = await anAccountMade("before-the-chain");
    try {
      const session = await signedIn(anAccount);
      expect({ anonymous: await whatTheApiServes({ apikey: "the anon key", bearer: "the anon key" }), signedIn: await whatTheApiServes({ bearer: session }) }).toEqual({ anonymous: THE_FALLBACK, signedIn: THE_FALLBACK });
    } finally {
      expect(await theAccountRemoved(anAccount.id)).toMatch(/^200 /);
    }
  });

  step("before the chain, the installer sets authenticated's statement timeout to another value: alter role authenticated set statement_timeout = '3s' — the catalogue says statement_timeout=3s", LOOK_MS, async () => {
    await onTheInstance((installer) => installer.query("alter role authenticated set statement_timeout = '3s'"));
    expect(await authenticatedsSettings()).toEqual(["statement_timeout=3s"]);
  });

  step('chain up --root <the first nine schema files of the real chain, its fn_is_ceo.sql made to fail> → FAILED functions/fn_is_ceo.sql relation "os.no_such_relation" does not exist, then CHAIN_RED functions-failed applied=9, exit 1: the nine schema files applied, the functions pass rolled back whole', COMMAND_MS, async () => {
    const chain = await chainCommand(["up", "--root", theRealChainWithItsDoorRefused()], COMMAND_MS);
    expect(chain.lines, chain.stderr.slice(-1_500)).toEqual(['FAILED functions/fn_is_ceo.sql relation "os.no_such_relation" does not exist', "CHAIN_RED functions-failed applied=9"]);
    expect(chain.code).toBe(1);
    theSetUpStood = true;
  });

  aCase("after the failed functions pass the way stays closed: the CEO's door stands in the ninth file's closed first form (its body `select false`; os.fn_actor() does not stand — the pass was rolled back whole), and on the data API's own login switched to authenticated, his claims — the made-up sign-in bound to the CEO's row — said alone for the session and for a transaction, each on a session of its own, are answered os.fn_is_ceo() false", LOOK_MS, async () => {
    expect(await theDoors()).toEqual(["fn_is_ceo select false", "fn_actor false"]);
    // The first nine files stand: os.principals as 0008 made it, without the column 0012 adds.
    await withTheMadeUpSignInBound(async () => {
      expect(await hisClaimsAsked()).toEqual(asItAnswers(false));
    }, THE_FIVE_BEFORE_0012);
  });

  step("chain up (the real chain) → CHAIN_GREEN applied=13 standing=22 functions=62 reference=5 — its tenth to twenty-second files, its sixty-two function files and its five vocabularies beside the nine: the functions pass gives the doors their bodies", COMMAND_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toBe("CHAIN_GREEN applied=13 standing=22 functions=62 reference=5");
  });

  aCase("the later good run opens the way: the CEO's door has its file's body and os.fn_actor() stands; the same claims on the API's login switched to authenticated are answered true while they stand, false once a transaction that said them is rolled back", LOOK_MS, async () => {
    expect(await theDoors()).toEqual(["fn_is_ceo select exists (select 1 from os.principals p where p.id = os.fn_actor() and p.is_ceo)", "fn_actor true"]);
    await withTheMadeUpSignInBound(async () => {
      expect(await hisClaimsAsked()).toEqual(asItAnswers(true));
    });
  });

  aCase("authenticated's statement timeout is the ninth file's: where the installer had said 3s before the chain, the catalogue says statement_timeout=8s after it (0009: alter role authenticated set statement_timeout = '8s') — today's cases, on a platform that starts at 8s, would be green without that statement", LOOK_MS, async () => {
    expect(await authenticatedsSettings()).toEqual(["statement_timeout=8s"]);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
