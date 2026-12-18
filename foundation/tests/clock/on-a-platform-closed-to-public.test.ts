import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { columnOf, hasTheLedgersSchema, valueOf } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { answerOnItsOwn } from "../separation/fixtures/attempts-forms.ts";
import { asTheSuperuser } from "../snapshot/fixtures/superuser.ts";
import { inOrder } from "./fixtures/the-catalogue.ts";
import { aMark, aWorkerOn, answerOfTheLibrary, eventually, jobsIn, statesOf, theEnginesClock, theOwnerPlaces, whileItRuns, type Job } from "./fixtures/the-clocks.ts";

// Piece 10's SPEC §9.4 T1.9: the chain and the clock on an instance made as a platform closed to PUBLIC — PUBLIC holds
// no EXECUTE on the 21 advisory-lock functions nor on pg_notify(). The bench's superuser takes it away before the
// chain's first file; the path is then the one §9.6.1 names for such a platform: the chain is refused at
// its own lock, goes as far as 0006 once the installer may take that lock, and on once the owner may take the
// library's; the engine's login is refused its start until it is given the same. Only the superuser can give these.
// One module on an instance made for it, as ordered steps: once one has failed, the later ones fail at once. PUBLIC's
// EXECUTE is never given back — the instance is destroyed at the end, and the next file makes its own. No step runs
// `alter role all …` or calls a function of `net`.

/** The 21 advisory-lock functions of pg_catalog, by hand, as the catalogue spells a function (regprocedure). */
const THE_ADVISORY_LOCK_FUNCTIONS = [
  "pg_advisory_lock(bigint)",
  "pg_advisory_lock(integer,integer)",
  "pg_advisory_lock_shared(bigint)",
  "pg_advisory_lock_shared(integer,integer)",
  "pg_advisory_unlock(bigint)",
  "pg_advisory_unlock(integer,integer)",
  "pg_advisory_unlock_all()",
  "pg_advisory_unlock_shared(bigint)",
  "pg_advisory_unlock_shared(integer,integer)",
  "pg_advisory_xact_lock(bigint)",
  "pg_advisory_xact_lock(integer,integer)",
  "pg_advisory_xact_lock_shared(bigint)",
  "pg_advisory_xact_lock_shared(integer,integer)",
  "pg_try_advisory_lock(bigint)",
  "pg_try_advisory_lock(integer,integer)",
  "pg_try_advisory_lock_shared(bigint)",
  "pg_try_advisory_lock_shared(integer,integer)",
  "pg_try_advisory_xact_lock(bigint)",
  "pg_try_advisory_xact_lock(integer,integer)",
  "pg_try_advisory_xact_lock_shared(bigint)",
  "pg_try_advisory_xact_lock_shared(integer,integer)",
];

/** What PUBLIC does not hold on a platform closed to it: the 21 and pg_notify(text, text). */
const THE_22 = [...THE_ADVISORY_LOCK_FUNCTIONS, "pg_notify(text,text)"];

/** The lock the chain takes as the installer (piece 3), and the one the library takes — at its install, at every start, in supervision. */
const THE_CHAINS_LOCK = "pg_try_advisory_lock(bigint)";
const THE_LIBRARYS_LOCK = "pg_advisory_xact_lock(bigint)";

/** Every function of pg_catalog the catalogue itself names as an advisory lock's — so that a server version cannot add one the list above misses. */
const THE_CATALOGUES_ADVISORY_LOCK_FUNCTIONS = `
select p.oid::pg_catalog.regprocedure::text from pg_catalog.pg_proc p
 where p.pronamespace = 'pg_catalog'::pg_catalog.regnamespace and (p.proname like 'pg\\_advisory\\_%' or p.proname like 'pg\\_try\\_advisory\\_%')`;

/** For each role asked, in order, how many of the functions it may call: `<role> <count>`. */
const HOW_MANY_EACH_MAY_CALL = `
select asked.r || ' ' || pg_catalog.count(*) filter (where pg_catalog.has_function_privilege(asked.r, fns.f, 'execute'))::text
  from unnest($1::text[]) with ordinality as asked(r, at), unnest($2::text[]) as fns(f)
 group by asked.r, asked.at order by asked.at`;

const howManyEachMayCall = (roles: readonly string[], functions: readonly string[]): Promise<string[]> =>
  onTheInstance((installer) => columnOf(installer, HOW_MANY_EACH_MAY_CALL, [roles, functions]));

/** Once the chain's first file made the roles: whether PUBLIC, the installer, the owner and the engine may call `fn` — each `<role> 1` or `<role> 0`. */
const whoMayCall = (fn: string): Promise<string[]> => howManyEachMayCall(["public", "postgres", "os_owner", "os_engine"], [fn]);

/** The superuser gives `fn` to `role`: the function is the superuser's, and nobody else can (SPEC §9.2.1). */
const theSuperuserGives = (fn: string, role: string): Promise<void> => asTheSuperuser(`grant execute on function pg_catalog.${fn} to ${role}`);

const REFUSED_THE_LIBRARYS_LOCK = "42501 permission denied for function pg_advisory_xact_lock";

const QUEUE = "p10.closed";

/** SPEC §5 T1.4: "within two minutes". */
const WITHIN_MS = 120_000;

const step = orderedSteps();

describe("piece 10 — on a platform closed to PUBLIC: with PUBLIC's EXECUTE on the 21 advisory-lock functions and pg_notify() taken away before the chain, the chain and the clock run once the superuser gives exactly three grants", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing — and with it, PUBLIC's rights as they were left.
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  step("T1.9 a. before the chain, the superuser takes PUBLIC's EXECUTE away from the 22: the catalogue's own advisory-lock functions of pg_catalog are the 21 written by hand; before, PUBLIC and the installer may call all 22; after, neither may call one", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => inOrder(installer, THE_CATALOGUES_ADVISORY_LOCK_FUNCTIONS))).toEqual([...THE_ADVISORY_LOCK_FUNCTIONS].sort());
    expect(await howManyEachMayCall(["public", "postgres"], THE_22)).toEqual(["public 22", "postgres 22"]);
    await asTheSuperuser(`revoke execute on function ${THE_22.map((fn) => `pg_catalog.${fn}`).join(", ")} from public`);
    expect(await howManyEachMayCall(["public", "postgres"], THE_22)).toEqual(["public 0", "postgres 0"]);
  });

  step("T1.9 b. chain up is refused at its own lock, before any file: exit 1, nothing on stdout, the server's 42501 `permission denied for function pg_try_advisory_lock`; no ledger and no role os_owner stand", COMMAND_MS, async () => {
    const refused = await chainCommand(["up"], COMMAND_MS);
    expect(refused.lines, refused.stderr.slice(-1_500)).toEqual([]);
    expect(refused.stderr).toContain("error: permission denied for function pg_try_advisory_lock");
    expect(refused.stderr).toContain("code: '42501'");
    expect(refused.code).toBe(1);
    await onTheInstance(async (installer) => {
      expect(await hasTheLedgersSchema(installer)).toBe(false);
      expect(await valueOf(installer, "select count(*)::int from pg_catalog.pg_roles where rolname = 'os_owner'")).toBe(0);
    });
  });

  step("T1.9 c. the superuser gives pg_try_advisory_lock(bigint) to postgres: chain up applies the first five files and stops at the sixth — FAILED 0006-clock.sql permission denied for function pg_advisory_xact_lock, CHAIN_RED file-failed applied=5, exit 1", COMMAND_MS + LOOK_MS, async () => {
    await theSuperuserGives(THE_CHAINS_LOCK, "postgres");
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines, chain.stderr.slice(-1_500)).toEqual(["FAILED 0006-clock.sql permission denied for function pg_advisory_xact_lock", "CHAIN_RED file-failed applied=5"]);
    expect(chain.code).toBe(1);
    expect(await whoMayCall(THE_CHAINS_LOCK)).toEqual(["public 0", "postgres 1", "os_owner 0", "os_engine 0"]);
  });

  step("T1.9 d. the installer cannot give the library's lock to the owner: its own `grant execute on function pg_catalog.pg_advisory_xact_lock(bigint) to os_owner` is refused 42501, and nobody may call it", LOOK_MS, async () => {
    const answer = await onTheInstance((installer) => answerOnItsOwn(installer, `grant execute on function pg_catalog.${THE_LIBRARYS_LOCK} to os_owner`));
    expect(answer).toBe(REFUSED_THE_LIBRARYS_LOCK);
    expect(await whoMayCall(THE_LIBRARYS_LOCK)).toEqual(["public 0", "postgres 0", "os_owner 0", "os_engine 0"]);
  });

  step("T1.9 e. the superuser gives pg_advisory_xact_lock(bigint) to os_owner: chain up goes on from the sixth file → CHAIN_GREEN applied=18 standing=23 functions=106 reference=6", COMMAND_MS + LOOK_MS, async () => {
    await theSuperuserGives(THE_LIBRARYS_LOCK, "os_owner");
    expect(await whoMayCall(THE_LIBRARYS_LOCK)).toEqual(["public 0", "postgres 0", "os_owner 1", "os_engine 0"]);
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines, chain.stderr.slice(-1_500)).toEqual(["CHAIN_GREEN applied=18 standing=23 functions=106 reference=6"]);
    expect(chain.code).toBe(0);
  });

  step("T1.9 f. the logins set → LOGINS_SET logins=4; os_engine's clock, opened by openClock, is refused its start: 42501 permission denied for function pg_advisory_xact_lock", 2 * COMMAND_MS, async () => {
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    // A refused start leaves the library's pool open and its stop does nothing (SPEC §6.10): the instance's end closes it.
    const { clock } = theEnginesClock();
    expect(await answerOfTheLibrary(clock.start())).toBe(REFUSED_THE_LIBRARYS_LOCK);
  });

  step("T1.9 g. the superuser gives pg_advisory_xact_lock(bigint) to os_engine: the owner places a queue and a `* * * * *` schedule row carrying a mark; os_engine's clock starts, and within two minutes its worker receives the mark's job and that job is completed; the library raised no error event", WITHIN_MS + LOOK_MS, async () => {
    await theSuperuserGives(THE_LIBRARYS_LOCK, "os_engine");
    expect(await whoMayCall(THE_LIBRARYS_LOCK)).toEqual(["public 0", "postgres 0", "os_owner 1", "os_engine 1"]);
    const mark = aMark("closed-to-public");
    const { clock, errors } = theEnginesClock();
    // Nothing is taken out after: the instance is destroyed by the next step.
    await theOwnerPlaces(QUEUE, mark);
    const finished = await whileItRuns(clock, async () => {
      const received = await aWorkerOn(clock, QUEUE);
      const jobs = await eventually(() => jobsIn(),(read: readonly Job[]) => statesOf(read, QUEUE, mark).includes("completed"), WITHIN_MS);
      expect(received).toContain(mark);
      return jobs;
    });
    // The schedule is due again in every minute: a second job of it may stand beside the one that ended.
    expect(statesOf(finished, QUEUE, mark)).toContain("completed");
    expect(errors).toEqual([]);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
