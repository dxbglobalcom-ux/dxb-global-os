import { expect } from "vitest";
import { one } from "../../runs/fixtures/stage.ts";
import { fact, read, state, type Seat, type Stage } from "./doors.ts";

export function item(id: string, key = "ink", headline = "Blue", body: string | null = null,
  version = 1, kind = fact, front = false, origin = "inside") {
  return { id, kind, key, version, front, headline, body, origin };
}
type Item = ReturnType<typeof item>;

export async function recalled(w: Stage, seat: Seat, q: ReturnType<typeof read>, items: Item[], characters: number) {
  const prior = await state(w);
  const old = await one(w.reader, "select count(*)::int n,array_agg(id) ids from os.memory_reads");
  const reply = await w.engine.query(...q);
  expect(reply.fields.map(f => f.name)).toEqual([
    "kind", "key", "version", "front", "headline", "body", "origin", "accepted_at",
  ]);
  const times = await w.reader.query("select proposal_id,decided_at from os.memory_decisions where accepted and proposal_id=any($1)",
    [items.map(i => i.id)]);
  expect(times.rows).toHaveLength(items.length);
  const entry = q[1][2] !== null;
  expect(reply.rows).toEqual(items.map(({ id, ...words }) => ({
    ...words, body: entry ? words.body : null, accepted_at: times.rows.find(t => t.proposal_id === id)!.decided_at,
  })));
  const after = await state(w);
  expect(after).toEqual({ ...prior, memory_reads: after.memory_reads });
  expect(await one(w.reader, "select count(*)::int n from os.memory_reads")).toEqual({ n: old.n + 1 });
  expect(await one(w.reader, `select job_id,part_id,run_id,what,proposal_id,entries,characters,isfinite(read_at) finite
    from os.memory_reads where id<>all($1::bigint[])`, [old.ids ?? []])).toEqual({
    job_id: seat.job, part_id: seat.part, run_id: seat.run, what: entry ? "entry" : "list",
    proposal_id: entry ? items[0].id : null, entries: items.length, characters, finite: true,
  });
}

export const named = (w: Stage, s: Seat, expected: Item, characters: number) =>
  recalled(w, s, read(s.run, expected.kind, expected.key), [expected], characters);
export const list = (w: Stage, s: Seat, expected: Item[], characters: number, kind: string | null = null, after: string | null = null) =>
  recalled(w, s, read(s.run, kind, null, after), expected, characters);
