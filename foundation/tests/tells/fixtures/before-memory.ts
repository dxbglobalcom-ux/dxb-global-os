import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, expect } from "vitest";
import { connectionString, readInstances } from "@dxb-foundation/bench";
import { applyChain } from "@dxb-foundation/chain";
import { orderedSteps } from "../../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../../chain/fixtures/chain-on-disk.ts";
import { passesRoot } from "../../passes/fixtures/passes-on-disk.ts";
import { loginsSaying } from "../../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS } from "../../roles/fixtures/the-run.ts";
import { THE_ROOT } from "./the-root.ts";

// The locked copy has no Git. File 17 (a65b357f) and file 18 (d9ef910e) share
// these files apart from the introductory comments of fn_look.
const SCHEMA = [
  "0001-roles.sql",
  "0002-os.sql",
  "0003-definer-functions-closed.sql",
  "0004-liveness.sql",
  "0005-broadcast.sql",
  "0006-clock.sql",
  "0007-clock-engine.sql",
  "0008-principals.sql",
  "0009-his-sign-in.sql",
  "0010-who-is-dealt-with.sql",
  "0011-accounts.sql",
  "0012-who-works.sql",
  "0013-the-menu-and-the-register.sql",
  "0014-what-stands-fixed.sql",
  "0015-what-the-system-tells.sql",
  "0016-jobs-parts-and-the-law.sql",
  "0017-runs-and-the-claim.sql",
];
const FUNCTIONS = [
  "attempt_end.sql",
  "attempt_start.sql",
  "broadcast.sql",
  "call_end.sql",
  "call_start.sql",
  "engine_start.sql",
  "engine_sweep.sql",
  "fn_actor.sql",
  "fn_event.sql",
  "fn_fixed.sql",
  "fn_is_ceo.sql",
  "fn_keep.sql",
  "fn_look.sql",
  "fn_moved.sql",
  "fn_run_may_act.sql",
  "fn_run_over.sql",
  "job_transition.sql",
  "liveness_beat.sql",
  "part_transition.sql",
  "run_claim.sql",
  "run_end.sql",
  "run_renew.sql",
];
export const DESK = "0018-the-desk.sql";
const DESK_FUNCTIONS = ["desk_headlines.sql", "desk_open.sql", "desk_read.sql", "desk_write.sql", "fn_desk_write.sql"];

const files = (dir: string, names: string[]) =>
  Object.fromEntries(names.map((name) => [name, readFileSync(join(THE_ROOT, dir, name))]));

// Files 16–18 had the same thirteen event words. The three memory words arrive with 0019.
export function vocabulariesBeforeMemory() {
  return {
    ...files("reference", ["channel_kinds.json", "platforms.json", "relationship_kinds.json"]),
    "event_types.json": readFileSync(new URL("./at-file-16/event_types.json", import.meta.url)),
  };
}

export function instanceAt(file: 17 | 18) {
  const step = orderedSteps();
  afterAll(async () => {
    try {
      removeTheChainRoots();
    } finally {
      await removeTheInstanceAndProveItGone(DESTROY_MS);
    }
  }, DESTROY_MS + PROVED_GONE_MS);

  step(`fresh instance, file ${file} with its own doors and four logins`, MAKE_MS + DESTROY_MS + 2 * COMMAND_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    const instances = readInstances();
    expect(instances).toHaveLength(1);
    const schema = file === 17 ? SCHEMA : [...SCHEMA, DESK];
    const functions = file === 17 ? FUNCTIONS : [...FUNCTIONS, ...DESK_FUNCTIONS];
    const root = passesRoot({
      schema: files("schema", schema),
      functions: files("functions", functions),
      reference: vocabulariesBeforeMemory(),
    });
    expect(await applyChain({ target: { connectionString: connectionString() }, root })).toEqual({
      state: "applied", applied: schema, standing: file, functions: file === 17 ? 22 : 27, reference: 4,
    });
    await loginsSaying(`LOGINS_SET logins=4 sysid=${instances[0].sysid}`, 0, COMMAND_MS);
  });
  return step;
}
