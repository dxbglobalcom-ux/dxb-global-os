import { expect } from "vitest";
import { authority, add, accountant, deal, type Row, type Scene } from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { call, one } from "../../runs/fixtures/stage.ts";
import type { Answer } from "../../identity/fixtures/the-platform.ts";
import { ask, deny, end, gate, make, refusal, risky, rpc, start, still } from "./world.ts";

export type His = "choice_decide" | "verdict_write";
export type Question = { job: string; part: string; run: string; id: string };
export const pick = (ask: string, picked: number | null = 2, words: string | null = null) =>
  ({ ask, picked, words });
export const verdict = (w: Scene, job: string) =>
  ({ request: w.id(), job, artifact: 2, level: "praised", words: "Zelvi" });

export function refused(door: His, reply: Answer, rule: string) {
  expect(reply.status).toBe(rule === "42501" ? 403 : 400);
  refusal(door, rule, reply.body as Row);
  expect(JSON.stringify(reply.body).includes(risky)).toBe(false);
}
export async function rejectHis(w: Scene, door: His, args: Row, rule: string) {
  refused(door, await still(w, () => rpc(door, args)), rule);
}

// The two desks use the same local numbers, paths and names. The file
// contents are Zen or Vox followed by the colour, with no trailing LF.
export async function designs(w: Scene, run: string, twin: boolean) {
  const values = twin ? [
    "artifact 1\n245a9cd606c55da8554122fec3e4e147a6c799b5aff9f4a1326f4dee0b5be6d1 7 blue\n",
    "artifact 1\n6c0d8538db7f7a7eb2d9c8497992bfde7d06e00dea8ce0ec9afb6e48e71563bb 8 green\n",
    "artifact 1\ne05b570a787b152ea9292c4d2fdbcf39ba2840ea076c4a5dc8ea6a0a97f4a001 7 gold\n",
  ] : [
    "artifact 1\nbbc69689e0a7a35e26ca844836af96165c80c91ec75e5a432a649f3deb7d5dfb 7 blue\n",
    "artifact 1\n23dcb12f2128332951bf5d18f4279216183ed699fcc21a86408f50d3eaad5875 8 green\n",
    "artifact 1\nb0a4fe008e8290b07101c392112638fe543fb4f8613382e43d7c080c0d460d21 7 gold\n",
  ];
  const label = twin ? "Vox" : "Zen";
  expect(await make(w, run, "blue", 0, label + " blue", values[0])).toBe(1);
  expect(await make(w, run, "green", 0, label + " green", values[1])).toBe(2);
  expect(await make(w, run, "gold", 0, label + " gold", values[2])).toBe(3);
  await end(w, run);
}

export async function question(w: Scene, kind: "choice" | "approval" = "choice", twin = false): Promise<Question> {
  const maker = await start(w, { words: twin ? "Voxa" : "Zena" });
  if (kind === "approval") {
    await datedDesigns(w, maker.run, twin);
  } else await designs(w, maker.run, twin);
  const seat = await gate(w, maker.job, kind);
  const id = await ask(w, seat.run, kind, kind === "choice" ? [2, 1] : [2], twin ? "Vox" : "Zen");
  return { ...seat, id };
}

export async function neighbour(w: Scene): Promise<Scene> {
  const { party_id: party } = await one(w.owner, "select party_id from os.clients where id=$1", [w.neighbour]);
  const contact = await accountant(w, party);
  const giver = await add(w, "principals", { kind: "external", contact_id: contact });
  return { ...w, party, contact, giver, client: w.neighbour,
    authority: await authority(w, { contact_id: contact, relationship_id: w.neighbour, party_id: party }),
    deal: await deal(w, { client_id: w.neighbour }) };
}

export const said = "2023-01-02T00:00:00Z";
export const message = (w: Scene, ask: string) => ({
  ask, artifact: 2, deal: w.deal, approved: true, words: null as string | null, source: w.source,
  use: w.use, authority: w.authority, source_key: w.id(), digest: "ad".repeat(32), said_at: said,
});
export type Message = ReturnType<typeof message>;
export const approval = (q: Row) => call("fn_approval_give", q.ask, q.artifact, q.deal, q.approved, q.words,
  q.source, q.use, q.authority, q.source_key, q.digest, q.said_at, ...("sending" in q ? [q.sending, q.received_at] : []));
export const give = (w: Scene, q: Message) => one(w.owner, ...approval(q)).then(row => Object.values(row));
export const refuse = (w: Scene, q: Message, changes: Row, rule: string) =>
  deny(w, approval({ ...q, ...changes }), rule, w.owner);

export async function failAfter(w: Scene, table: string, act: () => Promise<unknown>) {
  await plant(w, "after insert", table, "raise exception 'Voxa' using errcode='P0026';", async () => {
    expect(await still(w, act), table).toMatchObject({ code: "P0026", message: "Voxa" });
  });
}

export async function datedDesigns(w: Scene, run: string, twin = false) {
  // Stamp the incoming rows once, while still new. No sleep or round
  // trip through Date can decide a boundary separated by a microsecond.
  await plant(w, "before insert", "artifacts", "new.made_at := '2023-01-01 00:00:00+00';",
    () => designs(w, run, twin));
}
