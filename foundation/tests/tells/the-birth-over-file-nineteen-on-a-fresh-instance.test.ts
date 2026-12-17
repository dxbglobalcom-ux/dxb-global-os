import { readFileSync } from "node:fs";
import { describe, expect } from "vitest";
import { connectionString, readInstances } from "@dxb-foundation/bench";
import { applyChain, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { ledgerToTheInstant } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { accept, open, signIn } from "../memory/fixtures/doors.ts";
import { item, named } from "../memory/fixtures/reading.ts";
import { COMMAND_MS } from "../roles/fixtures/the-run.ts";
import { one, stage } from "../runs/fixtures/stage.ts";
import { EXPECTED_REAL } from "../snapshot/fixtures/the-chains.ts";
import { BIRTH, instanceAt } from "./fixtures/before-memory.ts";
import { THE_ROOT } from "./fixtures/the-root.ts";
import { expectDelivery, withBirthColumns } from "./fixtures/the-upgrade.ts";

describe("piece 24 — birth over a job, run, desk and accepted memory at file 19", () => {
  const step = instanceAt(19);
  signIn(step, () => readInstances()[0].sysid);

  step("M 0020 keeps the live job, claim, evidence and memory, every earlier value and each sequence position", 5 * COMMAND_MS, () =>
    stage(async w => {
      const seat = await open(w);
      const proposal = await accept(w, seat.run, { body: "Blue ink" });
      const fact = item(proposal, "ink", "Blue", "Blue ink");
      await named(w, seat, fact, 12);

      // Every write committed before delivery. A rewrite to identical values
      // would still change the writer observed from this separate session.
      const writers = () => one(w.reader, `
        select j.xmin::text as job, r.xmin::text as run, e.xmin::text as evidence,
               p.xmin::text as proposal, d.xmin::text as decision, m.xmin::text as memory
          from os.jobs j join os.runs r on r.job_id = j.id
          join os.memory_proposals p on p.run_id = r.id and p.job_id = j.id
          join os.desk_entries e on e.job_id = j.id and e.number = p.evidence and e.run_id = r.id
          join os.memory_decisions d on d.proposal_id = p.id and d.accepted
          join os.memory_entries m on m.proposal_id = d.proposal_id
         where j.id = $1 and r.id = $2 and p.id = $3 and r.ended_at is null
           and e.number = 1 and e.kind = 'decision' and m.version = 1`,
      [seat.job, seat.run, proposal]);
      const committed = await writers();
      const history = await onTheInstance(ledgerToTheInstant);
      expect(history).toHaveLength(20);
      const target = { connectionString: connectionString() };
      const before = await rowsOf(target);
      expect(before.split("\n").filter(line => line.startsWith("sequence-position "))).toEqual([
        "sequence-position os.desk_reads_id_seq 1 called f ascending t",
        "sequence-position os.events_id_seq 6 called t ascending t",
        "sequence-position os.memory_reads_id_seq 1 called t ascending t",
      ]);

      expect(await applyChain({ target, root: THE_ROOT })).toEqual({
        state: "applied", applied: [BIRTH], standing: 20, functions: 39, reference: 5,
      });
      await expectDelivery(history, [BIRTH]);
      expect(await writers()).toEqual(committed);
      // The signed-in principal appears in these texts. Never print them.
      const expected = await withBirthColumns(before);
      expect((await rowsOf(target)) === expected, "complete rows text after 0020").toBe(true);
      expect(await snapshotOf(target)).toBe(readFileSync(EXPECTED_REAL, "utf8"));
      await named(w, seat, fact, 12);
    }, true, "before birth"),
  );
});
