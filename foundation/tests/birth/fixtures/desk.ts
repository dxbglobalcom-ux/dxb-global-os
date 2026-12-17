import { expect } from "vitest";
import { job, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { born, deal, order, type Scene } from "./scene.ts";

export const termsTitle = "What is owed, and when it is done"; // 33
export const terms = '{"output" : "Ship", "done" : "Delivered", "measure" : "Receipt", "value" : "normal", "due" : null, "budget" : null, "assumptions" : []}'; // 135
export const longWords = "  " + terms + "\r\n\tÖ🌍\n" + "ş".repeat(199_855) + "  "; // 200,000

export async function master(w: Scene, job: string) {
  const { id } = await one(w.reader, "select id from os.parts where job_id=$1", [job]);
  return { job, part: id as string, run: await take(w, id) };
}

// The owner supplies a standing pre-0020 job, without birth entries.
export async function olderDesk(w: Scene) {
  const old = await job(w, { owner_id: w.worker, giver_id: w.ceo });
  await scalar(w.owner, "fn_part_open", old, w.worker, null,
    "work", "own", null, null, true, "seat", null, null, 3, null);
  await move(w, "job", old, "routed");
  return master(w, old);
}

// Each order has its own commission and its own number. Only the memory can travel.
export async function next(w: Scene, client_id = w.client, company_id = w.company) {
  const commission = await deal(w, { company_id, client_id });
  return born(w, { ...order(w), deal: commission, headline: "G", words: "Hello" });
}

export async function card(w: Scene, job: string, headline: string) {
  const row = await one(w.reader, `select number, headline, body from os.desk_entries
    where job_id=$1 and kind='card'`, [job]);
  expect(row).toEqual({ number: 3, headline, body: expect.any(String) });
  expect(Array.from(row.body).length).toBeLessThanOrEqual(8_000);
  return row.body as string;
}
