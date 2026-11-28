import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { BEAT, CALLERS, asItself, beatBy, expectOwnRowAlone } from "../fixtures/the-callers.ts";
import { instantOn, putBack, rowOf, theOwnerSays, theRowKept, theRows } from "../fixtures/the-table.ts";

// Piece 8's SPEC §5 T1.2 and T1.3: what a beat writes, and whose row. Every beat is a login's own session over TCP,
// judged by the owner's readings around it (fixtures/the-callers.ts) — the row that moved, how, and that no other did.
// §10.2.2 adds the row that is nobody's: one that is no process, which no beat may write.

/** A row that is no process and has no login, observed in every word a beat would write over — and a readiness. */
const A_LANE_PLANTED = `
insert into os.liveness (id, kind, observed_at, observed, failure, readiness)
values ('liv_lane', 'lane', pg_catalog.clock_timestamp(), 'failed', 'the lane is closed', 'full')`;

/** `later` is an instant after `earlier`, both said as a row's time is. */
const expectAfter = (later: string | null, earlier: string | null): void => {
  expect(earlier !== null && later !== null && earlier < later, `${earlier} < ${later}`).toBe(true);
};

export function aProcessBeats(aCase: Step): void {
  aCase("T1.2 a process beats its own row: the executor's beat — in a transaction it opened before the first reading of the clock — leaves its row observed between the two readings and after its transaction's start, answers, no failure, readiness empty; the engine's and the intake's rows are as they stood: the executor cannot beat for the engine", LOOK_MS, async () => {
    await asItself("os_executor", async (executor) => {
      // The transaction stands before the owner's first reading: a door that wrote the transaction's start, not the
      // moment of the beat (SPEC §4, `now()`), would write an instant before both readings.
      await executor.query("begin");
      const started = await instantOn(executor, "now()");
      const row = await expectOwnRowAlone("os_executor", async () => {
        await executor.query(BEAT);
        await executor.query("commit");
      });
      expectAfter(row.observed_at, started);
      expect(row).toMatchObject({ id: "executor", observed: "answers", failure: null, readiness: null });
    });
  });

  aCase("T1.2 then each of the three beats: its own row alone; a second beat of the engine moves its row's time forward, and no other row", LOOK_MS, async () => {
    const first = await expectOwnRowAlone("os_engine", () => beatBy("os_engine"));
    for (const login of ["os_executor", "os_intake"] as const) await expectOwnRowAlone(login, () => beatBy(login));
    const second = await expectOwnRowAlone("os_engine", () => beatBy("os_engine"));
    expectAfter(second.observed_at, first.observed_at);
  });

  aCase("T1.3 a beat ends a failure: the owner marks the intake's row failed with a text; the intake beats; the row says answers, holds no failure, and its time moved forward; the owner puts the row back as it stood", LOOK_MS, async () => {
    const before = await theRows();
    // The row whole, before the owner marks it: what is put back whatever happens below (§10.2.2).
    const kept = await theRowKept("intake");
    expect(kept).toEqual(expect.any(String));
    try {
      await theOwnerSays("update os.liveness set observed_at = pg_catalog.clock_timestamp(), observed = 'failed', failure = 'the socket closed' where id = 'intake'");
      const failed = rowOf(await theRows(), "intake");
      expect(failed).toMatchObject({ observed: "failed", failure: "the socket closed" });
      const row = await expectOwnRowAlone("os_intake", () => beatBy("os_intake"));
      expect(row).toMatchObject({ id: "intake", observed: "answers", failure: null });
      expectAfter(row.observed_at, failed?.observed_at ?? null);
    } finally {
      await putBack(kept);
    }
    // As it stood in every column; the transaction that wrote it is the owner's new one.
    expect(await theRows()).toEqual(before.map((row) => (row.id === "intake" ? { ...row, written_by: expect.any(String) } : row)));
  });

  // Not one of §5's nine: SPEC §4's "and leaves `readiness` alone", which no case of T1 would otherwise hold.
  aCase("§4 a beat leaves readiness alone: the owner says the engine's row full; the engine beats; the row is full still; the owner empties it again", LOOK_MS, async () => {
    await theOwnerSays("update os.liveness set readiness = 'full' where id = 'engine'");
    try {
      const row = await expectOwnRowAlone("os_engine", () => beatBy("os_engine"));
      expect(row.readiness).toBe("full");
    } finally {
      await theOwnerSays("update os.liveness set readiness = null where id = 'engine'");
    }
    expect(rowOf(await theRows(), "engine")?.readiness).toBeNull();
  });

  aCase("§10.2.2 a row that is no process stands untouched through every login's beat: the owner plants a lane — failed with a text, and full; each of the three beats its own row alone; the lane is as it was planted, to the transaction that wrote it; the owner removes it", LOOK_MS, async () => {
    const before = await theRows();
    try {
      await theOwnerSays(A_LANE_PLANTED);
      const planted = rowOf(await theRows(), "liv_lane");
      expect(planted).toMatchObject({ kind: "lane", login: null, observed: "failed", failure: "the lane is closed", readiness: "full" });
      for (const login of CALLERS) await expectOwnRowAlone(login, () => beatBy(login));
      expect(rowOf(await theRows(), "liv_lane")).toEqual(planted);
    } finally {
      await theOwnerSays("delete from os.liveness where id = 'liv_lane'");
    }
    expect((await theRows()).map((row) => row.id)).toEqual(before.map((row) => row.id));
  });
}
