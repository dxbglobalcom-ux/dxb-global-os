import { readFileSync } from "node:fs";
import { describe, expect } from "vitest";
import { connectionString } from "@dxb-foundation/bench";
import { applyChain, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { ledgerToTheInstant } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { COMMAND_MS } from "../roles/fixtures/the-run.ts";
import { one, ready, stage, take } from "../runs/fixtures/stage.ts";
import { EXPECTED_REAL } from "../snapshot/fixtures/the-chains.ts";
import { instanceAt } from "./fixtures/before-memory.ts";
import { THE_ROOT } from "./fixtures/the-root.ts";

const MEMORY = "0019-memory.sql";

describe("piece 23 — memory over a run and a desk entry at file 18", () => {
  const step = instanceAt(18);

  step("M 0019 preserves the open run, its committed result, every earlier row and each sequence position", 5 * COMMAND_MS, () =>
    stage(async (w) => {
      const { job, part } = await ready(w);
      const run = await take(w, part);
      const request = w.id();
      expect(await one(w.engine, `select os.desk_write($1, $2, 'result', null,
        'First result', 'Written before memory', null, false, null, null, null) as number`, [run, request])).toEqual({ number: 1 });

      // The reader sees both commits. Compare the full rows and the transactions that wrote them.
      const readBoth = () => one(w.reader, `
        select r::text as run, r.xmin::text as claimed_by, e::text as entry, e.xmin::text as written_by
          from os.runs r join os.desk_entries e on e.run_id = r.id and e.job_id = r.job_id and e.from_part_id = r.part_id
         where r.id = $1 and r.job_id = $2 and r.part_id = $3 and r.ended_at is null
           and e.number = 1 and e.request_id = $4 and e.kind = 'result' and e.body = 'Written before memory'`,
      [run, job, part, request]);
      const committed = await readBoth();
      const history = await onTheInstance(ledgerToTheInstant);
      expect(history).toHaveLength(19);
      const target = { connectionString: connectionString() };
      const before = await rowsOf(target);
      expect(before.split("\n").filter((line) => line.startsWith("sequence-position "))).toEqual([
        "sequence-position os.desk_reads_id_seq 1 called f ascending t",
        "sequence-position os.events_id_seq 4 called t ascending t",
      ]);

      expect(await applyChain({ target, root: THE_ROOT })).toEqual({
        state: "applied", applied: [MEMORY], standing: 19, functions: 33, reference: 5,
      });
      expect(await readBoth()).toEqual(committed);
      const after = await onTheInstance(ledgerToTheInstant);
      expect(after).toHaveLength(20);
      if (after === "no ledger") throw new Error("the ledger disappeared after 0019");
      expect(after.filter((entry) => !entry.includes(MEMORY))).toEqual(history);
      expect(await rowsOf(target)).toBe(before + "sequence-position os.memory_reads_id_seq 1 called f ascending t\n");
      expect(await snapshotOf(target)).toBe(readFileSync(EXPECTED_REAL, "utf8"));
    }),
  );
});
