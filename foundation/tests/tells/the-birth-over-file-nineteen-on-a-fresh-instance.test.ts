import { describe, expect } from "vitest";
import { connectionString, readInstances } from "@dxb-foundation/bench";
import { applyChain, rowsOf } from "@dxb-foundation/chain";
import { ledgerToTheInstant } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { signIn } from "../memory/fixtures/doors.ts";
import { named } from "../memory/fixtures/reading.ts";
import { COMMAND_MS } from "../roles/fixtures/the-run.ts";
import { stage } from "../runs/fixtures/stage.ts";
import { BIRTH, instanceAt, rootAt } from "./fixtures/before-memory.ts";
import { memoryAtDelivery } from "./fixtures/memory-at-delivery.ts";
import { endBeforeScreen, expectDelivery, withBirthColumns } from "./fixtures/the-upgrade.ts";

describe("piece 24 — birth over a job, run, desk and accepted memory at file 19", () => {
  const step = instanceAt(19);
  signIn(step, () => readInstances()[0].sysid);

  step("M 0020 keeps the live job, claim, evidence and memory, every earlier value and each sequence position. Cancel before 0021 because it refuses every open job", 5 * COMMAND_MS, () =>
    stage(async w => {
      const { seat, fact, writers } = await memoryAtDelivery(w);
      const committed = await writers(false);
      const history = await onTheInstance(ledgerToTheInstant);
      expect(history).toHaveLength(20);
      const target = { connectionString: connectionString() };
      const before = await rowsOf(target);
      expect(before.split("\n").filter(line => line.startsWith("sequence-position "))).toEqual([
        "sequence-position os.desk_reads_id_seq 1 called f ascending t",
        "sequence-position os.events_id_seq 6 called t ascending t",
        "sequence-position os.memory_reads_id_seq 1 called t ascending t",
      ]);

      expect(await applyChain({ target, root: rootAt(20) })).toEqual({
        state: "applied", applied: [BIRTH], standing: 20, functions: 39, reference: 5,
      });
      await expectDelivery(history, [BIRTH]);
      expect(await writers(false)).toEqual(committed);
      // The signed-in principal appears in these texts. Never print them.
      const expected = await withBirthColumns(before);
      expect((await rowsOf(target)) === expected, "complete rows text after 0020").toBe(true);
      await named(w, seat, fact, 12);
      await endBeforeScreen(seat.job);
    }, true, "before birth"),
  );
});
