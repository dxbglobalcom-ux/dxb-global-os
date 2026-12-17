import { expect } from "vitest";
import { rpc } from "../../memory/fixtures/doors.ts";
import { designs } from "../../runs/fixtures/offer.ts";
import { one, scalar, take } from "../../runs/fixtures/stage.ts";
import { opened } from "./part-opening.ts";
import { born, deal, mail, own, type Scene } from "./scene.ts";
import { clear } from "./screened.ts";
import { onlyPart } from "./work.ts";

export async function pick(ask: string, picked: number) {
  expect(await rpc("choice_decide", { ask, picked, words: null })).toEqual({ status: 200, body: "picked" });
}

type Reply = Pick<Scene, "owner" | "source" | "use" | "authority" | "id">;
export async function approve(w: Reply, ask: string, version: number, deal: string) {
  const reply = await one(w.owner,
    "select os.fn_approval_give($1,$2,$3,true,null,$4,$5,$6,$7,$8,clock_timestamp())",
    [ask, version, deal, w.source, w.use, w.authority, w.id(), "cd".repeat(32)]);
  expect(reply).toEqual({ fn_approval_give: "approved" });
}

// Ask while the gate is working. Ending its run before answering leaves
// work open. A yes before the end lets the last part finish during the wait.
export async function offer(w: Scene, kind: "choice" | "approval") {
  const commission = kind === "approval" ? await deal(w) : null;
  const job = await born(w, commission ? { ...mail(w), deal: commission } : own(w));
  await clear(w, job);
  const versions = await designs(w, await onlyPart(w, job));
  const rule = kind === "choice" ? "ceo.choice" : "client.approval";
  const gate = await opened(w, job, { origin: "class", rule, seat_role: w.seat });
  const run = await take(w, gate);
  const id = await scalar(w.engine, "artifact_ask", run, kind, "First delivery", commission ? [versions[0]] : versions);

  async function answer() {
    if (!commission) return pick(id, versions[0]);
    await approve(w, id, versions[0], commission);
  }
  return { job, run, answer };
}
