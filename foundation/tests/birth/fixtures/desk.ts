import { expect } from "vitest";
import { job, move, one, take } from "../../runs/fixtures/stage.ts";
import { clear } from "./screened.ts";
import { onlyPart } from "./work.ts";
import { opened } from "./part-opening.ts";
import { born, deal, order, type Scene } from "./scene.ts";

export const termsTitle = "What is owed, and when it is done"; // 33
export const terms = '{"output" : "Ship", "done" : "Delivered", "measure" : "Receipt", "value" : "normal", "due" : null, "budget" : null, "assumptions" : []}'; // 135
export const longWords = "  " + terms + "\r\n\tÖ🌍\n" + "ş".repeat(199_855) + "  "; // 200,000

// Keep the raw body at 1,000 characters. Against the one-letter sample,
// a quote adds one extra encoded character and U+0001 adds five.
export function fillCard(sampleSize: number, target: number) {
  const extra = target - sampleSize - 999;
  const body = ("\x01".repeat(Math.floor(extra / 5)) + '"'.repeat(extra % 5)).padEnd(1_000, "x");
  expect(body).toHaveLength(1_000);
  expect(sampleSize + JSON.stringify(body).length - JSON.stringify("x").length).toBe(target);
  return body;
}

export async function master(w: Scene, job: string) {
  await clear(w, job);
  const part = await onlyPart(w, job);
  return { job, part, run: await take(w, part) };
}

// The owner supplies a standing pre-0020 job, without birth entries.
export async function olderDesk(w: Scene) {
  const old = await job(w, { owner_id: w.worker, giver_id: w.ceo });
  const part = await opened(w, old, {});
  await move(w, "job", old, "routed");
  return { job: old, part, run: await take(w, part) };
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
