import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { columnOf } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { theClasses, theClassesAtTheEnd } from "./cases/attempts-classes.ts";
import { theOtherDatabases, thePathThroughATemporaryTable } from "./cases/attempts-corrections.ts";
import { theDefinerFunctions } from "./cases/attempts-definer-functions.ts";
import { theFormControls, theFormFixtureRemoved } from "./cases/attempts-form-controls.ts";
import { theNamedExceptions, theNewSidesFixtureRemoved, theOtherDirection } from "./cases/attempts-other-direction.ts";
import { setRoleOutward } from "./cases/attempts-set-role.ts";
import { theSweep } from "./cases/attempts-sweep.ts";
import { theCatalogueShowsTheNewSide, withoutAPrivilege } from "./cases/attempts-without-a-privilege.ts";

// Piece 7's SPEC §6.C: one module, in order, on an instance made for it — it begins with `fresh` and ends with
// `down`. No library code stands under these cases: what they judge is the database as the chain and the platform
// leave it, tried on real connections. Each step stands on what the steps before it left; once one has failed, the
// later ones fail at once and do nothing. Every grant a case plants it takes back in the same step, every object it
// plants outside the new side it drops there, and both fixtures are removed by a step of their own. No case runs
// `alter role all …`, calls a function of `net` — those are judged from the catalogue alone — or advances a sequence
// the module did not make. No case writes outside the new side but into a table it planted there: the path of §9.3,
// refused since the chain's third file (piece 7b), is shown open once on the case's own objects, and dropped with them.

const step = orderedSteps();

// Everything of the module's own carries this prefix: asked for by name at the end.
const OF_THE_MODULE = `
select 'schema ' || nspname::text from pg_catalog.pg_namespace where nspname like 'sep\\_%'
union all select 'role ' || rolname::text from pg_catalog.pg_roles where rolname like 'sep\\_%'
union all select 'relation ' || relname::text from pg_catalog.pg_class where relname like 'sep\\_%'
union all select 'function ' || proname::text from pg_catalog.pg_proc where proname like 'sep\\_%'
union all select 'setting of ' || s.setrole::regrole::text from pg_catalog.pg_db_role_setting s where s.setrole::regrole::text like 'os\\_%'`;

describe("piece 7 — the attempts on a fresh instance, in order: the separation tried on real connections", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing.
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  step("chain up (the real chain, no --root) → CHAIN_GREEN, everything it applied standing; logins → LOGINS_SET logins=4", 3 * COMMAND_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
  });

  theClasses(step);
  theFormControls(step);
  theSweep(step);
  // Before the fixture goes: a refused call is counted after a call of the fixture's function, on the same connection.
  theDefinerFunctions(step);
  theFormFixtureRemoved(step);
  thePathThroughATemporaryTable(step);
  setRoleOutward(step);
  theOtherDatabases(step);
  theOtherDirection(step);
  theNamedExceptions(step);
  theCatalogueShowsTheNewSide(step);
  theNewSidesFixtureRemoved(step);
  // After both fixtures are gone: the chain's own verdict and the snapshot's are asked of the new side as it stood.
  withoutAPrivilege(step);
  theClassesAtTheEnd(step);

  step("what the module made, it removed: no schema, role, relation or function of its own stands, and no login of the new side carries a setting", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => columnOf(installer, OF_THE_MODULE))).toEqual([]);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
