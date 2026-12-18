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

// The locked copy has no Git. Files 17 (a65b357f) and 18 (d9ef910e) share
// the earlier doors with 19 (8e8943d2), except for the fn_look comment at 17.
// Where 0020 changed a door, use the file-19 copy through 19. Where only
// 0021 changed one, the file-20 copy (d489b2ff with the turn correction
// in job_open) also serves earlier roots.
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
export const MEMORY = "0019-memory.sql";
export const BIRTH = "0020-the-birth.sql";
const DESK_FUNCTIONS = ["desk_headlines.sql", "desk_open.sql", "desk_read.sql", "desk_write.sql", "fn_desk_write.sql"];

const MEMORY_FUNCTIONS = [
  "fn_looks_secret.sql", "fn_memory_in_force.sql", "fn_memory_last.sql",
  "memory_decide.sql", "memory_propose.sql", "memory_recall.sql",
];
const BIRTH_FUNCTIONS = [
  "fn_book_signed.sql", "fn_client_card.sql", "fn_needs_unmet.sql",
  "fn_part_open.sql", "job_open.sql", "needs_sweep.sql",
];
export const SCREEN = "0021-the-halal-screen.sql";
const SCREEN_FUNCTIONS = [
  "fn_answers.sql", "fn_first_parts.sql", "fn_order_texts.sql",
  "fn_ruling_signed.sql", "fn_rulings_in_force.sql", "fn_screen.sql",
  "fn_screen_form.sql", "order_read.sql", "ruling_write.sql",
  "rulings_read.sql", "screen_decide.sql", "screen_report.sql",
];
export const ARTIFACTS = "0022-what-a-job-makes.sql";
const ARTIFACT_FUNCTIONS = [
  "artifact_ask.sql", "artifact_check.sql", "artifact_open.sql", "artifact_put.sql",
  "artifacts_read.sql", "choice_decide.sql", "fn_answers_write.sql", "fn_approval_give.sql",
  "fn_artifacts.sql", "fn_gate_met.sql", "verdict_write.sql",
];
// The last pre-0023 revision (1ee521d5) supplies all earlier roots
// for doors unchanged since their first appearance until this file.
const CHANGED_BY_OUTWARD = new Set([
  "artifact_ask.sql",
  "artifact_check.sql",
  "desk_read.sql",
  "fn_answers.sql",
  "fn_approval_give.sql",
  "fn_desk_write.sql",
  "fn_first_parts.sql",
  "fn_gate_met.sql",
  "fn_moved.sql",
  "fn_part_open.sql",
  "fn_run_may_act.sql",
  "fn_run_over.sql",
  "job_open.sql",
  "job_transition.sql",
  "needs_sweep.sql",
  "part_transition.sql",
  "rulings_read.sql",
  "run_claim.sql",
  "screen_decide.sql",
  "screen_report.sql",
]);
const atTwentyTwo = (name: string) => readFileSync(new URL(`./at-file-22/${name}`, import.meta.url));
// The last pre-0022 revision (0267c65c) also supplies earlier roots
// where a function stayed unchanged until the artifact doors arrived.
const CHANGED_BY_ARTIFACTS = new Set([
  "call_start.sql", "desk_headlines.sql", "desk_open.sql",
  "desk_read.sql", "desk_write.sql", "fn_answers.sql",
  "fn_desk_write.sql", "fn_part_open.sql", "fn_run_over.sql",
  "job_transition.sql", "needs_sweep.sql", "part_transition.sql",
  "screen_decide.sql",
]);
const atTwentyOne = (name: string) => readFileSync(new URL(`./at-file-21/${name}`, import.meta.url));
const CHANGED_BY_SCREEN = new Set([
  "desk_headlines.sql", "desk_read.sql", "fn_desk_write.sql",
  "fn_part_open.sql", "job_open.sql", "job_transition.sql",
  "needs_sweep.sql", "part_transition.sql",
]);
const atTwenty = (name: string) => readFileSync(new URL(`./at-file-20/${name}`, import.meta.url));
const CHANGED_BY_BIRTH = new Set(["desk_headlines.sql", "desk_read.sql", "fn_desk_write.sql", "job_transition.sql", "run_claim.sql"]);
const atNineteen = (name: string) => readFileSync(new URL(`./at-file-19/${name}`, import.meta.url));

const files = (dir: string, names: string[]) =>
  Object.fromEntries(names.map((name) => [name, readFileSync(join(THE_ROOT, dir, name))]));

// Files 16–18 had the same thirteen event words. The three memory words arrive with 0019.
export function vocabulariesBeforeMemory() {
  return {
    ...files("reference", ["channel_kinds.json", "platforms.json", "relationship_kinds.json"]),
    "event_types.json": readFileSync(new URL("./at-file-16/event_types.json", import.meta.url)),
  };
}

type File = 17 | 18 | 19 | 20 | 21 | 22;
const schemaAt = (file: File) => [...SCHEMA, ...[DESK, MEMORY, BIRTH, SCREEN, ARTIFACTS].slice(0, file - 17)];

export function rootAt(file: File) {
  const functions = [...FUNCTIONS];
  if (file >= 18) functions.push(...DESK_FUNCTIONS);
  if (file >= 19) functions.push(...MEMORY_FUNCTIONS);
  if (file >= 20) functions.push(...BIRTH_FUNCTIONS);
  if (file >= 21) functions.push(...SCREEN_FUNCTIONS);
  if (file === 22) functions.push(...ARTIFACT_FUNCTIONS);
  function door(name: string) {
    if (file === 17 && name === "fn_look.sql") return readFileSync(new URL("./at-file-16/fn_look.sql", import.meta.url));
    if (file < 20 && CHANGED_BY_BIRTH.has(name)) return atNineteen(name);
    if (file < 21 && CHANGED_BY_SCREEN.has(name)) return atTwenty(name);
    if (file < 22 && CHANGED_BY_ARTIFACTS.has(name)) return atTwentyOne(name);
    if (CHANGED_BY_OUTWARD.has(name)) return atTwentyTwo(name);
    return readFileSync(join(THE_ROOT, "functions", name));
  }
  return passesRoot({
    schema: files("schema", schemaAt(file)),
    functions: Object.fromEntries(functions.map(name => [name, door(name)])),
    reference: file >= 19 ? {
      ...files("reference", ["channel_kinds.json", "platforms.json", "relationship_kinds.json", "memory_kinds.json"]),
      "event_types.json": (file === 19 ? atNineteen : file === 20 ? atTwenty : file === 21 ? atTwentyOne : atTwentyTwo)("event_types.json"),
    } : vocabulariesBeforeMemory(),
  });
}

export function instanceAt(file: File) {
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
    const root = rootAt(file);
    expect(await applyChain({ target: { connectionString: connectionString() }, root })).toEqual({
      state: "applied", applied: schemaAt(file), standing: file,
      functions: { 17: 22, 18: 27, 19: 33, 20: 39, 21: 51, 22: 62 }[file], reference: file >= 19 ? 5 : 4,
    });
    await loginsSaying(`LOGINS_SET logins=4 sysid=${instances[0].sysid}`, 0, COMMAND_MS);
  });
  return step;
}
