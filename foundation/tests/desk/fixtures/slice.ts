import { expect } from "vitest";
import { call, one, type Stage } from "../../runs/fixtures/stage.ts";

export type Reader = { job: string; part: string; run: string };
export type Row = Record<string, any>;

export const sections = ["spec", "answer", "card", "brief", "terms", "decision", "plan", "handover", "check_note", "input",
  "own_result", "own_note", "note", "open_item", "result"];

// Missing entries still have an ordinal and cost 80. Only the end of a page is free.
export function lastPage(at: number) {
  return [asHeadline(line("", at, {}))];
}

const letters = (words: string | null) => Array.from(words ?? "").length;

// Recount the actual answer, independently of any decision about what fits.
// Each opening has one extra charge per input. Page and missing rows pay 80 too.
export function cost(rows: Row[]) {
  let total = 0;
  for (const row of rows) {
    if (row.ordinal === null && !("section" in row)) continue;
    total += 80 + letters(row.headline) + letters(row.body) + letters(row.place) + letters(row.why);
    for (let i = 0; i < (row.inputs?.length ?? 0); i++) {
      total += 80 + letters(row.places[i]) + letters(row.reasons[i]);
    }
  }
  return total;
}

type Question = { what: "slice"; budget: number }
  | { what: "headlines"; section: string; after: number }
  | { what: "entry"; entry: number };

// Only the slice carries the key. Compare it to the retained row before
// comparing each displayed field to its independently constructed value.
export function reviewedRows(rows: Row[], key: string) {
  expect(key).toMatch(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
  expect(rows.length).toBeGreaterThan(0);
  return rows.map(({ slice_key, ...content }) => {
    expect(slice_key).toBe(key);
    return content;
  });
}

async function answer(w: Stage, r: Reader, deskAt: number, question: Question) {
  // The reader sees all desks. Find the new row by set difference, even if a
  // rollback skipped an id or a faulty door wrote under a different run.
  const before = await one(w.reader, `select array(select id from os.desk_reads) ids,
    (select count(*) from realtime.messages) messages,
    (select coalesce(max(id),0) from os.events where job_id=$1) mark`, [r.job]);
  const wakes = w.wakes.slice();
  const ask = question.what === "slice" ? call("desk_read", r.run, question.budget)
    : question.what === "headlines" ? call("desk_headlines", r.run, question.section, question.after)
    : call("desk_open", r.run, question.entry);
  const { rows } = await w.engine.query(...ask);
  const after = await one(w.reader, `with added as (
      select id from os.desk_reads except select unnest($1::bigint[])
    ) select job_id, part_id, run_id, what, desk_at, entries, characters, entry, section, budget,
             ${w.outward ? "slice_key, event_at," : ""}
             left_out, isfinite(read_at) as finite, (select count(*) from realtime.messages) messages
        from os.desk_reads d join added using (id)`, [before.ids]);
  if (question.what === "headlines") {
    expect(rows.length).toBeGreaterThan(0);
    if (rows.some((row) => row.ordinal == null)) expect(rows).toEqual(lastPage(deskAt));
  }
  const review = question.what === "slice" && w.outward;
  const characters = cost(rows);
  expect(after).toEqual({
    job_id: r.job, part_id: r.part, run_id: r.run, what: question.what, desk_at: deskAt,
    entries: question.what === "entry" ? 1 : rows.filter((x) => x.entry != null).length, characters,
    entry: question.what === "entry" ? question.entry : null,
    section: question.what === "headlines" ? question.section : null,
    budget: question.what === "slice" ? question.budget : null,
    left_out: question.what === "slice" ? rows.reduce((n, x) => n + (x.left_out ?? 0), 0) : null,
    ...(w.outward ? { slice_key: review ? expect.any(String) : null, event_at: review ? before.mark : null } : {}),
    finite: true, messages: before.messages,
  });
  expect(w.wakes).toEqual(wakes);
  if (question.what === "slice") expect(characters).toBeLessThanOrEqual(question.budget);
  for (const row of rows) expect(row.desk_at).toBe(deskAt);
  return review ? reviewedRows(rows, after.slice_key) : rows;
}

export const read = (w: Stage, r: Reader, deskAt: number, budget = 24_000) =>
  answer(w, r, deskAt, { what: "slice", budget });

export const page = (w: Stage, r: Reader, deskAt: number, section: string, after = 0) =>
  answer(w, r, deskAt, { what: "headlines", section, after });

export async function open(w: Stage, r: Reader, deskAt: number, entry: number) {
  const rows = await answer(w, r, deskAt, { what: "entry", entry });
  expect(rows).toHaveLength(1);
  // Compare to what was written, not the current head of the line.
  const record = await one(w.reader, `select e.kind, e.part_id as part, e.from_part_id as from_part,
      e.written_at, e.headline, e.body, e.replaces, newer.number as replaced_by, e.closes
    from os.desk_entries e left join os.desk_entries newer
      on newer.job_id=e.job_id and newer.replaces=e.number
    where e.job_id=$1 and e.number=$2`, [r.job, entry]);
  expect(rows[0]).toMatchObject(record);
  if (record.kind !== "result") expect(rows[0].stands).toBeNull();
  if (!["result", "handover"].includes(record.kind)) expect(rows[0].outcome).toBeNull();
  if (record.kind !== "spec") expect(rows[0]).toMatchObject({ inputs: null, places: null, reasons: null, artifacts: null });
  return rows[0];
}

// Unspecified fields here have exactly one expected answer, SQL NULL.
export function line(section: string, desk_at: number, values: Row): Row {
  return {
    section, ordinal: null, entry: null, kind: null, part: null, headline: null, body: null, whole: null,
    place: null, why: null, outcome: null, stands: null, latest: null, ended: null, left_out: null, desk_at, artifact: null,
    ...values,
  };
}

export function asHeadline({ section, body, whole, left_out, ...heading }: Row) {
  return heading;
}
