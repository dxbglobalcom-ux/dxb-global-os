import { onlyPart } from "../fixtures/work.ts";
import { scene, screening } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { args, deny, write, type Step } from "../../desk/fixtures/desk.ts";
import { one, scalar } from "../../runs/fixtures/stage.ts";
import { page, read, lastPage } from "../../desk/fixtures/slice.ts";
import { longWords, master, olderDesk, terms, termsTitle } from "../fixtures/desk.ts";
import { born, deal, mail, order, own, unchanged, type Scene } from "../fixtures/scene.ts";

const dated = '{"output" : "Ship", "done" : "Delivered", "measure" : "Receipt", "value" : "normal", "due" : "2027-03-01T06:30:15.987654Z", "budget" : "€10", "assumptions" : ["A","B"]}'; // 168
const due = "2027-03-01T12:15:15.987654+05:45";

export async function firstEntries(w: Scene, job: string, client: boolean, text: string, words: string, deadline: string | null = null) {
  const id = await onlyPart(w, job);
  const entries = await w.reader.query(`select number, kind, headline, body, part_id, run_id, from_part_id, replaces, closes
    from os.desk_entries where job_id=$1 order by number`, [job]);
  const initial = { part_id: null, run_id: null, from_part_id: null, replaces: null, closes: false };
  expect(entries.rows).toEqual([
    { ...initial, number: 1, kind: "brief", headline: "G", body: words },
    { ...initial, number: 2, kind: "terms", headline: termsTitle, body: text },
    ...(client ? [{ ...initial, number: 3, kind: "card", headline: "Kept of this client: 0", body: null }] : []),
    { ...initial, number: client ? 4 : 3, kind: "spec", headline: "Vellun", body: "Dovren",
      part_id: await screening(w, job) },
    { ...initial, number: client ? 5 : 4, kind: "spec", headline: "First", body: "First body", part_id: id },
  ]);
  expect(await one(w.reader, `select value_tier, due_at is not distinct from $2::timestamptz as same_due
    from os.jobs where id=$1`, [job, deadline])).toEqual({ value_tier: "normal", same_due: true });
}

export function words(test: Step) {
  test("D1 Giver bytes, empty terms fields and the empty client card", 30_000, () => scene(async w => {
    expect(Array.from(longWords)).toHaveLength(200_000);
    const job = await born(w, { ...mail(w), headline: "G", words: longWords });
    await firstEntries(w, job, true, terms, longWords);
    expect(await one(w.owner, "select * from os.fn_client_card($1,$2)", [w.company, w.client]))
      .toEqual({ headline: "Kept of this client: 0", body: null });
    await firstEntries(w, await born(w, { ...own(w), headline: "G", words: terms }), false, terms, terms);
  }));

  test("D2 UTC microseconds and literal terms from a deal and an internal order in two zones", 30_000,
    () => scene(async w => {
      const initial = (await one(w.owner, "select current_setting('TimeZone') as zone")).zone;
      const fields = { headline: "G", words: "Begin", budget: "€10", assumptions: ["A", "B"] };
      try {
        for (const zone of ["UTC", "Pacific/Chatham"]) {
          await w.owner.query("select set_config('TimeZone',$1,false)", [zone]);
          const commission = await deal(w, { due_at: due });
          for (const args of [{ ...mail(w), deal: commission }, { ...order(w), deal: await deal(w, { due_at: due }) }]) {
            await firstEntries(w, await born(w, { ...args, ...fields }), true, dated, "Begin", due);
          }
          await firstEntries(w, await born(w, { ...own(w), ...fields, due_at: due }), false, dated, "Begin", due);
        }
      } finally {
        await w.owner.query("select set_config('TimeZone',$1,false)", [initial]);
      }
      const sold = { output: 'Map "Ö"', done: "Visible", measure: "On paper" };
      const expected = String.raw`{"output" : "Map \"Ö\"", "done" : "Visible", "measure" : "On paper", "value" : "normal", "due" : null, "budget" : null, "assumptions" : ["One"]}`; // 144
      for (const args of [{ ...mail(w), deal: await deal(w, sold) }, { ...own(w), ...sold }]) {
        const id = await born(w, { ...args, assumptions: ["One"], headline: "G", words: "Map" });
        await firstEntries(w, id, args.deal !== null, expected, "Map");
      }
    }));

  test("D3 A worker cannot write or replace the brief, terms or card", 30_000, () => scene(async w => {
    // No second-first constraint can mask a worker allowed to start one of these lines.
    const previous = await olderDesk(w);
    expect((await read(w, previous, 0)).map(row => row.section)).toEqual(["spec", "brief"]);
    for (const section of ["terms", "card"]) expect(await page(w, previous, 0, section)).toEqual(lastPage(0));
    const { run } = await master(w, await born(w, mail(w)));
    for (const [kind, original] of [["brief", 1], ["terms", 2], ["card", 3]] as const) {
      for (const [worker, replaces] of [[previous.run, null], [run, original]] as const) {
        const values = args(w, worker, { kind, replaces, headline: "canary", body: "Change" });
        await unchanged(w, () => deny(w, "desk_write", values, "22023"));
      }
    }
    expect(await write(w, run, { kind: "decision", body: "Change" })).toBe(6);
  }));

  test("D4 The inner writer has no second length ceiling for terms and card", 30_000, () => scene(async w => {
    const job = await born(w, mail(w));
    // Stand in for a subsequent inner caller. Keep the synthetic replacements out of the committed record.
    await w.owner.query("begin");
    try {
      for (const [kind, original, n] of [["terms", 2, 6], ["card", 3, 7]] as const) {
        expect(await scalar(w.owner, "fn_desk_write", job, null, null, w.worker, w.id(), kind, null,
          "Long", longWords, original, false, null, null, null)).toBe(n);
        expect(await one(w.owner, "select body from os.desk_entries where job_id=$1 and number=$2", [job, n]))
          .toEqual({ body: longWords });
      }
    } finally {
      await w.owner.query("rollback");
    }
  }));
}
