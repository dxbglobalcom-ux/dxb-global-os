import type { Client } from "pg";
import { expect } from "vitest";
import { call, claim, engine, one, ready, stage, take, type Stage } from "../../runs/fixtures/stage.ts";
import { endings, meet, pair, refusedAfterWait, together, whileHeld } from "../fixtures/barrier.ts";
import { snapshot, start, write, type Step } from "../fixtures/desk.ts";

const again = { answer: "again", job: null, part: null, run: null, agent: null };
const taken = (w: Stage, target: { job: string; part: string }) =>
  ({ answer: "taken", ...target, run: expect.any(String), agent: w.agent });

function specAgainstClaim(test: Step) {
  for (const first of ["spec", "claim"]) for (const end of endings) {
    pair(test, `C A spec against its own part's claim, ${first} first, ${end}`, async (w, other) => {
      const { job, run } = await start(w);
      const target = await ready(w, job);
      const spec = { kind: "spec", part: target.part, body: "old" };
      expect(await write(w, run, { kind: "decision" })).toBe(1);
      expect(await write(w, run, spec)).toBe(2);
      const change = () => write(w, run, {
        ...spec, replaces: 2, body: "new", inputs: [1], places: [null], reasons: ["read first"],
      });
      const before = await snapshot(w);
      const kept = end === "commit";
      const changed = first === "spec" ? kept : !kept;
      const holder = first === "spec" ? w.engine : other;
      await holder.query("begin");
      let worker: string;
      if (first === "spec") {
        expect(await change()).toBe(3);
        expect(await snapshot(w)).toEqual(before);
        const result = await meet(w, w.engine, other, end, () => claim(w, other));
        expect(result).toEqual(taken(w, target));
        worker = result.run;
      } else {
        worker = await take(w, target.part, "seat", other);
        expect(await snapshot(w)).toEqual(before);
        if (kept) {
          await refusedAfterWait(w, other, w.engine, end, "claim", "desk_write", "desk.part_worked", change);
        } else {
          expect(await meet(w, other, w.engine, end, change)).toBe(3);
          worker = await take(w, target.part, "seat", other);
        }
      }
      const result = await other.query(...call("desk_read", worker, 24_000));
      expect(result.rows.filter((r) => r.section === "spec")).toMatchObject([
        { entry: changed ? 3 : 2, body: changed ? "new" : "old", desk_at: changed ? 3 : 2 },
      ]);
      expect(result.rows.filter((r) => r.section === "input")).toMatchObject(
        changed ? [{ entry: 1, why: "read first" }] : []);
      expect((await w.reader.query("select number,body from os.desk_entries where job_id=$1 and kind='spec' order by number",
        [job])).rows).toEqual(changed ? [{ number: 2, body: "old" }, { number: 3, body: "new" }] : [{ number: 2, body: "old" }]);
    });
  }
}

function otherWork(test: Step) {
  for (const end of endings) {
    pair(test, "C The only job held by a writer gives again at the bound, writer " + end, async (w, other) => {
      const { job, run } = await start(w);
      const target = await ready(w, job);
      const before = await snapshot(w);
      await w.engine.query("begin");
      expect(await write(w, run, { kind: "decision" })).toBe(1);
      await other.query("begin");
      await other.query("set local statement_timeout = '1800ms'");
      const started = performance.now();
      const answer = await meet(w, w.engine, other, end, () => claim(w, other), async () => {
        expect(await snapshot(w)).toEqual(before);
      }, true);
      expect(answer).toEqual(again);
      expect(performance.now() - started).toBeGreaterThanOrEqual(950);
      await other.query("commit");
      const after = await snapshot(w);
      expect(after).toEqual(end === "commit" ? { ...before, desk_entries: after.desk_entries, messages: after.messages } : before);
      expect(await claim(w, other)).toEqual(taken(w, target));
      expect((await w.reader.query("select number from os.desk_entries where job_id=$1", [job])).rows)
        .toEqual(end === "commit" ? [{ number: 1 }] : []);
    });

    pair(test, "C A claim passes a writer for the second job, writer " + end, async (w, other) => {
      const { job, run } = await start(w);
      const first = await ready(w, job);
      const second = await ready(w);
      await w.engine.query("begin");
      expect(await write(w, run, { kind: "decision" })).toBe(1);
      await whileHeld(w, job, end, async () => {
        expect(await claim(w, other)).toEqual(taken(w, second));
        expect(await one(w.reader, "select status from os.parts where id=$1", [first.part])).toEqual({ status: "ready" });
      });
      expect(await claim(w, other)).toEqual(taken(w, first));
      expect((await w.reader.query("select number from os.desk_entries where job_id=$1", [job])).rows)
        .toEqual(end === "commit" ? [{ number: 1 }] : []);
    });
  }
}

function sessions(body: (workers: Client[]) => Promise<void>, workers: Client[]): Promise<void> {
  if (workers.length === 6) return body(workers);
  return engine((client) => sessions(body, [...workers, client]));
}

// Six independent sessions on the same job. Change who holds its row,
// and never let that transaction go until all five are seen queueing.
function many(test: Step) {
  for (const claimFirst of [true, false]) for (const end of endings) {
    const order = claimFirst ? "claim" : "write";
    test(`C Five writers and a sixth claiming, ${order} first, ${end}`, 60_000, () => stage((w) =>
      sessions(async (clients) => {
        const { job, run } = await start(w);
        const runs = [run];
        while (runs.length < 5) runs.push(await take(w, (await ready(w, job)).part));
        const actors = clients.map((client, i) => ({ client, index: i }));
        const [holder, ...queue] = claimFirst ? [actors[5], ...actors.slice(0, 5)] : actors;
        const expected = new Map<number, { run_id: string; request_id: string; headline: string }>();
        for (let round = 0; round < 8; round++) {
          const target = await ready(w, job);
          const entries = runs.map((_, i) => ({ kind: "open_item", request: w.id(), headline: `round ${round} seat ${i}` }));
          const act = async (c: Client, index: number) => index === 5
            ? { answer: await claim(w, c), index }
            : { number: await write(w, runs[index], entries[index], c), index };
          await holder.client.query("begin");
          const first = await act(holder.client, holder.index);
          if ("answer" in first) expect(first.answer).toEqual(taken(w, target));
          else expect(first.number).toBe(expected.size + 1);
          const rest = await together(w, holder.client, queue.map((a) => a.client), end,
            (client, i) => act(client, queue[i].index));
          let claimed = false;
          for (const result of end === "commit" ? [first, ...rest] : rest) {
            if ("answer" in result) {
              expect(result.answer).toEqual(taken(w, target));
              claimed = true;
            } else {
              const { index, number } = result;
              expect(expected.has(number)).toBe(false);
              expected.set(number, { run_id: runs[index], request_id: entries[index].request, headline: entries[index].headline });
            }
          }
          if (!claimed) {
            expect(claimFirst && end === "rollback").toBe(true);
            expect(await claim(w, clients[5])).toEqual(taken(w, target));
          }
          const work = await one(w.reader, "select count(*)::int as n from os.runs where part_id=$1", [target.part]);
          expect(work.n).toBe(1);
          const rows = await w.reader.query(`select number,run_id,request_id,headline from os.desk_entries
            where job_id=$1 order by number`, [job]);
          expect(rows.rows).toHaveLength(expected.size);
          rows.rows.forEach((row, i) => {
            expect(row.number).toBe(i + 1);
            expect(row).toEqual({ number: i + 1, ...expected.get(i + 1) });
          });
        }
      }, [w.engine])));
  }
}

export function claimRaces(test: Step) {
  specAgainstClaim(test);
  otherWork(test);
  many(test);
}
