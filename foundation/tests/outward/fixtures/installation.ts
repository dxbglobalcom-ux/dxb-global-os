import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { connectionString } from "@dxb-foundation/bench";
import { applyChain, rowsOf, separationOf, snapshotOf } from "@dxb-foundation/chain";
import { passesRoot } from "../../passes/fixtures/passes-on-disk.ts";
import { REAL_ROOT } from "../../roles/fixtures/the-run.ts";
import { EXPECTED_REAL, REAL_SCHEMA_FILES } from "../../snapshot/fixtures/the-chains.ts";

export const migration = "0023-the-outward-path.sql";
export const events = ["action.requested", "release.answered", "outbox.queued", "action.voided", "delivery.unreadable"];
export const kept = [
  "action_rules", "action_requests", "releases", "outbox", "action_voids", "delivery_receipts",
  "delivery_reads", "delivery_faults", "delivery_accounts", "completion_profiles", "commission_terms",
  "job_completion_terms", "reply_holds", "reply_dispositions", "job_corrections", "correction_returns",
  "correction_inputs", "program_cases", "program_inputs", "program_executions", "job_completions",
];
export const tables = ["action_handlers", ...kept];
export const target = () => ({ connectionString: connectionString() });

// File 22 on the current chain, pinned before the first change in 0023.
// A locked tree has no Git. Share the older doors with the standing upgrade tests.
export const earlierDoors = `
  artifact_ask artifact_check artifact_open artifact_put artifacts_read attempt_end attempt_start
  broadcast call_end call_start choice_decide desk_headlines desk_open desk_read
  desk_write engine_start engine_sweep fn_actor fn_answers fn_answers_write fn_approval_give
  fn_artifacts fn_book_signed fn_client_card fn_desk_write fn_event fn_first_parts fn_fixed
  fn_gate_met fn_is_ceo fn_keep fn_look fn_looks_secret fn_memory_in_force fn_memory_last
  fn_moved fn_needs_unmet fn_order_texts fn_part_open fn_ruling_signed fn_rulings_in_force fn_run_may_act
  fn_run_over fn_screen fn_screen_form job_open job_transition liveness_beat memory_decide
  memory_propose memory_recall needs_sweep order_read part_transition ruling_write rulings_read
  run_claim run_end run_renew screen_decide screen_report verdict_write
`.trim().split(/\s+/);
const vocabularies = ["channel_kinds", "event_types", "memory_kinds", "platforms", "relationship_kinds"];

export function previousRoot() {
  const digest = createHash("sha256");
  function files(dir: string, names: string[]) {
    return Object.fromEntries(names.map(name => {
      const earlier = join(import.meta.dirname, "../../tells/fixtures/at-file-22", name);
      const bytes = readFileSync(dir !== "schema" && existsSync(earlier) ? earlier : join(REAL_ROOT, dir, name));
      digest.update(dir + "/" + name + "\0").update(bytes).update("\0");
      return [name, bytes];
    }));
  }
  const schema = files("schema", REAL_SCHEMA_FILES.slice(0, 22));
  const functions = files("functions", earlierDoors.map(name => name + ".sql"));
  const reference = files("reference", vocabularies.map(name => name + ".json"));
  expect(digest.digest("hex"), "0022 including all doors and words").toBe(
    "03f68fb773c99297bb161413046da53d378f6adc13ad87368d94fd41c118bf29");
  return passesRoot({ schema, functions, reference });
}

export function chainFiles(dir: string) {
  const path = join(REAL_ROOT, dir);
  return Object.fromEntries(readdirSync(path).filter(name => /\.(sql|json)$/.test(name))
    .map(name => [name, readFileSync(join(path, name), "utf8")]));
}

// Compare the full texts without ever rendering the contents of signed-in rows.
export async function state() {
  return {
    structure: await snapshotOf(target()), roles: await separationOf(target()), rows: await rowsOf(target()),
  };
}

export async function unchanged(before: Awaited<ReturnType<typeof state>>) {
  const after = await state();
  for (const key of ["structure", "roles", "rows"] as const) {
    expect(after[key] === before[key], key + " byte for byte").toBe(true);
  }
}

export async function repeat() {
  const before = await state();
  expect(before.structure).toBe(readFileSync(EXPECTED_REAL, "utf8"));
  expect(before.roles).toBe(readFileSync(join(import.meta.dirname, "../../separation/expected/real.separation.txt"), "utf8"));
  expect(await applyChain({ root: REAL_ROOT, target: target() })).toMatchObject({
    state: "applied", applied: [], standing: 23, reference: 6,
  });
  await unchanged(before);
}
