import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect } from "vitest";
import { connectionString, readInstances } from "@dxb-foundation/bench";
import { applyChain, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { ledgerToTheInstant } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { passesRoot } from "../passes/fixtures/passes-on-disk.ts";
import { loginsSaying } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { one, ready, stage, take } from "../runs/fixtures/stage.ts";
import { EXPECTED_REAL } from "../snapshot/fixtures/the-chains.ts";
import { THE_ROOT } from "./fixtures/the-root.ts";

// Piece 22 §5 M. The root at a65b357f must stand without Git in the locked copy.
// Only the introductory comments of fn_look changed among these files.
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
const WORDS = [
  "channel_kinds.json",
  "event_types.json",
  "platforms.json",
  "relationship_kinds.json",
];
const DESK = "0018-the-desk.sql";

function atSeventeen(): string {
  const files = (dir: string, names: string[]) => Object.fromEntries(names.map((name) => [name, readFileSync(join(THE_ROOT, dir, name))]));
  return passesRoot({
    schema: files("schema", SCHEMA),
    functions: files("functions", FUNCTIONS),
    reference: files("reference", WORDS),
  });
}

const step = orderedSteps();

describe("piece 22 — file 18 over a run claimed at file 17", () => {
  afterAll(async () => {
    try {
      removeTheChainRoots();
    } finally {
      await removeTheInstanceAndProveItGone(DESTROY_MS);
    }
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh instance, file 17 with its own doors and four logins", MAKE_MS + DESTROY_MS + 2 * COMMAND_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    const instances = readInstances();
    expect(instances).toHaveLength(1);
    expect(await applyChain({ target: { connectionString: connectionString() }, root: atSeventeen() })).toEqual({
      state: "applied", applied: SCHEMA, standing: 17, functions: 22, reference: 4,
    });
    await loginsSaying(`LOGINS_SET logins=4 sysid=${instances[0].sysid}`, 0, COMMAND_MS);
  });

  step("M 0018 adds the desk over an open run without rewriting it or changing any earlier row or sequence", 5 * COMMAND_MS, () =>
    stage(async (w) => {
      const { job, part } = await ready(w);
      const run = await take(w, part);
      // A separate session sees the entire committed row and the transaction that wrote it.
      const readRun = () => one(w.reader, `select r::text as contents, r.xmin::text as writer from os.runs r
        where r.id = $1 and r.job_id = $2 and r.part_id = $3 and r.ended_at is null`, [run, job, part]);
      const claimed = await readRun();
      const target = { connectionString: connectionString() };
      const history = await onTheInstance(ledgerToTheInstant);
      expect(history).toHaveLength(18);
      const before = await rowsOf(target);
      // Routing, readiness and the two moves to working each wrote one event.
      const events = "\nsequence-position os.events_id_seq 4 called t ascending t\n";
      expect(before.endsWith(events)).toBe(true);
      expect(await applyChain({ target, root: THE_ROOT })).toEqual({
        state: "applied", applied: [DESK], standing: 18, functions: 27, reference: 4,
      });
      expect(await readRun()).toEqual(claimed);
      const after = await onTheInstance(ledgerToTheInstant);
      expect(after).toHaveLength(19);
      if (after === "no ledger") throw new Error("the ledger disappeared after 0018");
      expect(after.filter((entry) => !entry.includes(DESK))).toEqual(history);
      // The new identity sorts immediately before the existing events sequence.
      expect(await rowsOf(target)).toBe(before.replace(events, "\nsequence-position os.desk_reads_id_seq 1 called f ascending t" + events));
      expect(await snapshotOf(target)).toBe(readFileSync(EXPECTED_REAL, "utf8"));
    }),
  );
});
