import { expect } from "vitest";
import type { Scene } from "../../birth/fixtures/scene.ts";
import { decide, delivery, receipt, request, sweep } from "../../outward/fixtures/delivery.ts";
import { call, one, take } from "../../runs/fixtures/stage.ts";
import { message } from "./answers.ts";

// Use the real owner, choice, checks, release and queue. Only the receiver
// lacks a writer until 41. Capture the reply clock before posing the question.
export async function confirmed(w: Scene) {
  expect(w.outward).toBe(true);
  const proposal = await request(w, await delivery(w));
  await decide(proposal);
  const sent = await receipt(w, proposal);
  const { at } = await one(w.reader, "select clock_timestamp()::text at");
  await sweep(w);
  const run = await take(w, proposal.part);
  const { job, part, artifact, request: sending } = proposal;
  const ask = (reference: string | null = sending, version = artifact) =>
    call("artifact_ask", run, "approval", "Review", [version], reference);
  return { job, part, run, artifact, sending, sent, at: at as string, ask };
}

export async function sentReply(w: Scene, prior?: Awaited<ReturnType<typeof confirmed>>) {
  const { job, part, run, artifact, sending, at, ask } = prior ?? await confirmed(w);
  const { artifact_ask: id } = await one(w.engine, ...ask());
  const seat = { job, part, run, id: id as string };
  const q = { ...message(w, id), artifact, sending, said_at: at, received_at: at };
  return { seat, q };
}
