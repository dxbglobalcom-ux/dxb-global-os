import { readFileSync } from "node:fs";
import { describe, expect } from "vitest";
import { connectionString } from "@dxb-foundation/bench";
import { applyChain, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { ledgerToTheInstant } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { COMMAND_MS } from "../roles/fixtures/the-run.ts";
import { one, ready, stage, take } from "../runs/fixtures/stage.ts";
import { EXPECTED_REAL } from "../snapshot/fixtures/the-chains.ts";
import { DESK, instanceAt } from "./fixtures/before-memory.ts";
import { THE_ROOT } from "./fixtures/the-root.ts";

const MEMORY = "0019-memory.sql";

describe("piece 22 — files 18 and 19 over a run claimed at file 17", () => {
  const step = instanceAt(17);

  step("M 0018 and 0019 add the desk and memory over an open run without rewriting it or changing any earlier row or sequence", 5 * COMMAND_MS, () =>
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
        state: "applied", applied: [DESK, MEMORY], standing: 19, functions: 33, reference: 5,
      });
      expect(await readRun()).toEqual(claimed);
      const after = await onTheInstance(ledgerToTheInstant);
      expect(after).toHaveLength(20);
      if (after === "no ledger") throw new Error("the ledger disappeared after 0018 and 0019");
      expect(after.filter((entry) => !entry.includes(DESK) && !entry.includes(MEMORY))).toEqual(history);
      // The two new identities sort on either side of the existing events sequence.
      const withDesk = before.replace(events, "\nsequence-position os.desk_reads_id_seq 1 called f ascending t" + events);
      expect(await rowsOf(target)).toBe(withDesk + "sequence-position os.memory_reads_id_seq 1 called f ascending t\n");
      expect(await snapshotOf(target)).toBe(readFileSync(EXPECTED_REAL, "utf8"));
    }),
  );
});
