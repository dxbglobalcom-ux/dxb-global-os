import { describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { signIn } from "../memory/fixtures/doors.ts";
import { COMMAND_MS } from "../roles/fixtures/the-run.ts";
import { move, one, scalar, stage } from "../runs/fixtures/stage.ts";
import { instanceAt } from "./fixtures/before-memory.ts";
import { memoryAtDelivery } from "./fixtures/memory-at-delivery.ts";
import { deliverScreen } from "./fixtures/the-upgrade.ts";

describe("piece 25 — screen over an ended job at file 20", () => {
  const step = instanceAt(20);
  signIn(step, () => readInstances()[0].sysid);

  step("M 0021 preserves the closed job, completed run, desk evidence, accepted memory, every row and sequence",
    5 * COMMAND_MS, () => stage(async w => {
      const { seat, writers } = await memoryAtDelivery(w);
      expect(await scalar(w.engine, "run_end", seat.run, "done")).toBe("done");
      await move(w, "job", seat.job, "delivered");
      await move(w, "job", seat.job, "closed");
      const ended = () => one(w.reader, `
        select j.status, r.outcome, r.ended_at is not null as ended,
               exists (select 1 from os.parts p where p.job_id=j.id and p.rule='halal.screen') as screened
          from os.jobs j join os.runs r on r.job_id=j.id
         where j.id=$1 and r.id=$2`, [seat.job, seat.run]);
      const closed = { status: "closed", outcome: "done", ended: true, screened: false };
      expect(await ended()).toEqual(closed);
      const committed = await writers(true);
      await deliverScreen();
      expect(await writers(true)).toEqual(committed);
      expect(await ended()).toEqual(closed);
    }));
});
