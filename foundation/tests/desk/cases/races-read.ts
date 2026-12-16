import type { Client } from "pg";
import { expect } from "vitest";
import { call, one, ready, take } from "../../runs/fixtures/stage.ts";
import { endings, meet, pair, refusedAfterWait } from "../fixtures/barrier.ts";
import { snapshot, start, write, type Step } from "../fixtures/desk.ts";

const readers = [
  ["desk_read", [24_000], "slice"],
  ["desk_headlines", ["plan", 0], "headlines"],
  ["desk_open", [1], "entry"],
] as const;

export function readRaces(test: Step) {
  for (const end of endings) {
    pair(test, "C desk_open asks for the writer's uncommitted number, writer " + end, async (w, other) => {
      const { job, run } = await start(w);
      const reader = await take(w, (await ready(w, job)).part);
      const before = await snapshot(w);
      await w.engine.query("begin");
      expect(await write(w, run, { kind: "plan", headline: "new", body: "second" })).toBe(1);
      expect(await snapshot(w)).toEqual(before);
      const ask = () => other.query(...call("desk_open", reader, 1));
      if (end === "rollback") {
        await refusedAfterWait(w, w.engine, other, end, "none", "desk_open", "desk.no_such_entry", ask);
        expect(await snapshot(w)).toEqual(before);
      } else {
        const reply = await meet(w, w.engine, other, end, ask);
        expect(reply.rows).toMatchObject([{ kind: "plan", headline: "new", body: "second", desk_at: 1, replaced_by: null }]);
        expect(await one(w.reader, "select run_id,entry,desk_at,characters from os.desk_reads where job_id=$1", [job]))
          .toEqual({ run_id: reader, entry: 1, desk_at: 1, characters: 89 }); // 80 + 3 + 6
      }
    });
  }

  for (const [door, values, what] of readers) for (const same of [true, false]) {
    for (const writerFirst of [true, false]) for (const end of endings) {
      const order = writerFirst ? "write before " + door : door + " before write";
      const which = same ? "one run" : "two runs";
      pair(test, `C Plan change, ${order}, ${which}, first ${end}`, async (w, other) => {
        const { job, run } = await start(w);
        const reader = same ? run : await take(w, (await ready(w, job)).part);
        expect(await write(w, run, { kind: "plan", headline: "old", body: "first" })).toBe(1);
        const before = await snapshot(w);
        const read = async () => (await other.query(...call(door, reader, ...values))).rows;
        const change = async () => {
          expect(await write(w, run, { kind: "plan", headline: "new", body: "second", replaces: 1 })).toBe(2);
        };
        const holder: Client = writerFirst ? w.engine : other;
        await holder.query("begin");
        const reply = await (async () => {
          if (writerFirst) {
            await change();
            expect(await snapshot(w)).toEqual(before);
            return meet(w, holder, other, end, read);
          }
          const result = await read();
          expect(await snapshot(w)).toEqual(before);
          await meet(w, holder, w.engine, end, change);
          return result;
        })();

        const newPlan = writerFirst && end === "commit";
        const at = newPlan ? 2 : 1;
        const headline = newPlan ? "new" : "old";
        if (what === "entry") {
          // Entry 1 stays readable. Only its successor changed.
          expect(reply).toMatchObject([{ kind: "plan", headline: "old", body: "first", desk_at: at, replaced_by: newPlan ? 2 : null }]);
        } else if (what === "headlines") {
          expect(reply).toMatchObject([{ entry: at, ordinal: 1, headline, desk_at: at }]);
        } else {
          expect(reply).toMatchObject([
            { section: "spec", entry: null, desk_at: at },
            { section: "brief", entry: null, desk_at: at },
            { section: "plan", entry: at, headline, body: newPlan ? "second" : "first", desk_at: at },
          ]);
        }
        // A plan costs 80 + 3 + (5 or 6). Two missing rows add 160.
        const cost = what === "headlines" ? 83 : what === "entry" ? 88 : newPlan ? 249 : 248;
        const log = await w.reader.query(`select what,run_id,desk_at,entries,characters from os.desk_reads
          where job_id=$1`, [job]);
        expect(log.rows).toEqual(writerFirst || end === "commit"
          ? [{ what, run_id: reader, desk_at: at, entries: 1, characters: cost }] : []);
        const written = !writerFirst || end === "commit";
        expect(await one(w.reader, "select count(*)::int as n from os.desk_entries where job_id=$1", [job]))
          .toEqual({ n: written ? 2 : 1 });
      });
    }
  }
}
