import { afterAll, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { applyChain } from "@dxb-foundation/chain";
import { orderedSteps, type Step } from "../../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../../bench/fixtures/real-bench.ts";
import { installer } from "../../birth/fixtures/scene.ts";
import { removeTheChainRoots } from "../../chain/fixtures/chain-on-disk.ts";
import { ledgerToTheInstant } from "../../chain/fixtures/looking.ts";
import { signIn } from "../../memory/fixtures/doors.ts";
import { passesRoot } from "../../passes/fixtures/passes-on-disk.ts";
import { theAnchorsRoot, THE_ANCHORS_SCHEMA_FILES } from "../../principals/fixtures/the-runs.ts";
import { loginsSaying } from "../../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS, REAL_ROOT } from "../../roles/fixtures/the-run.ts";
import { chainFiles, migration, previousRoot, state, target, unchanged } from "./installation.ts";

export function atAnchor() {
  const test = orderedSteps();
  afterAll(async () => {
    try { removeTheChainRoots(); }
    finally { await removeTheInstanceAndProveItGone(DESTROY_MS); }
  }, DESTROY_MS + PROVED_GONE_MS);

  test("A Fresh instance at the unchanged seven-file anchor", MAKE_MS + DESTROY_MS + COMMAND_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
    expect(await applyChain({ root: theAnchorsRoot(), target: target() })).toEqual({
      state: "applied", applied: [...THE_ANCHORS_SCHEMA_FILES], standing: 7, functions: 2, reference: 0,
    });
  });
  return test;
}

export function atFile22(): Step {
  const test = atAnchor();
  const sysid = () => readInstances()[0].sysid;
  test("A Install the complete earlier chain through 0022 before any new functions", 2 * COMMAND_MS, async () => {
    expect(await applyChain({ root: previousRoot(), target: target() })).toMatchObject({
      state: "applied", standing: 22, functions: 62, reference: 5,
    });
    await loginsSaying("LOGINS_SET logins=4 sysid=" + sysid(), 0, COMMAND_MS);
  });
  let ready = false;
  signIn((name, timeout, body) => test(name, timeout, async () => {
    await body();
    ready = true;
  }), sysid);
  return (name, timeout, body) => {
    it(name, { timeout }, async () => {
      if (!ready) throw new Error("the file-22 instance and sign-in did not stand");
      await body();
    });
  };
}

export async function refuses(reason: string, root = REAL_ROOT) {
  const before = await state();
  const ledger = await installer(ledgerToTheInstant);
  const result = await applyChain({ root, target: target() });
  expect(result).toEqual({ state: "file-failed", file: migration, message: "0023: " + reason, applied: [] });
  expect(await installer(ledgerToTheInstant)).toEqual(ledger);
  await unchanged(before);
}

// The installer supplies the reviewed data once as part of this migration.
// Never load a mapping from a setting, session, ordinary role or later call.
export function reviewedRoot(sql: string) {
  const schema = chainFiles("schema");
  const marker = "-- reviewed completion mappings";
  expect(schema[migration], migration).toBeTypeOf("string");
  expect(schema[migration].split(marker)).toHaveLength(2);
  schema[migration] = schema[migration].replace(marker, () => sql);
  return passesRoot({ schema, functions: chainFiles("functions"), reference: chainFiles("reference") });
}
