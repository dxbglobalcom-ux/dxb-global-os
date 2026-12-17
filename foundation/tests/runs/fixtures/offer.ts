import { createHash } from "node:crypto";
import type { Client } from "pg";
import { expect } from "vitest";
import { one, ready, scalar, take, type Stage } from "./stage.ts";

// Each small sample contains its name, in ASCII.
export async function sample(c: Client, run: string, name: string) {
  const digest = createHash("sha256").update(name).digest("hex");
  const list = `artifact 1\n${digest} ${name.length} sample.txt\n`;
  const { artifact_put } = await one(c, "select os.artifact_put($1,$2,0,$2,$3)", [run, name, list]);
  expect(artifact_put).toBeGreaterThan(0);
  return artifact_put as number;
}

export async function designs(w: Stage, part: string) {
  const run = await take(w, part);
  const versions = [await sample(w.engine, run, "design-a"), await sample(w.engine, run, "design-b")];
  expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
  return versions;
}

// The runs cases stage parts independently of birth. Leave a real gate's
// run open so the case can put the question at its own commit barrier.
export async function prepareChoice(w: Stage, job: string) {
  const versions = await designs(w, (await ready(w, job)).part);
  const gate = await ready(w, job, { origin: "class", rule: "ceo.choice", agent_id: w.agent });
  const run = await take(w, gate.part);
  return () => scalar(w.engine, "artifact_ask", run, "choice", "Choose a design", versions);
}
