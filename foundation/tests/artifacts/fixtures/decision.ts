import { expect } from "vitest";
import type { Scene } from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { call, claim, one, scalar } from "../../runs/fixtures/stage.ts";
import { end, make, rejected, refusal, rpc, start, still, type Kind } from "./world.ts";

export const kinds = ["choice", "approval"] as const;
export const lanes = ["seat", "studio", "machine"] as const;
export const pear = "artifact 1\nbf70552eb765992c6222a8c28b69f8ae8750bbcd0ee4afed34f0ca6db091d1d0 4 page.txt\n";

export async function pair(w: Scene) {
  const { job, run } = await start(w);
  expect(await make(w, run)).toBe(1);
  expect(await make(w, run, "pear", 0, "Pear", pear)).toBe(2);
  await end(w, run);
  return job;
}

export async function idle(w: Scene) {
  await still(w, async () => {
    for (const lane of lanes) {
      expect(await claim(w, w.engine, lane), lane)
        .toEqual({ answer: "nothing", run: null, job: null, part: null, agent: null });
    }
  });
}

export async function held(w: Scene, job: string, kind: Kind) {
  await still(w, async () => {
    expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "nothing", job: null });
  });
  await status(w, job, "waiting", kind);
  await idle(w);
}

export async function respond(w: Scene, kind: Kind, id: string, number: number, yes: boolean,
  words: string | null = yes ? null : "Revise") {
  if (kind === "choice") {
    expect(await rpc("choice_decide", { ask: id, picked: yes ? number : null, words }))
      .toEqual({ status: 200, body: yes ? "picked" : "none" });
  } else {
    const { at } = await one(w.reader, "select clock_timestamp()::text as at");
    expect(await scalar(w.owner, "fn_approval_give", id, number, w.deal, yes, words,
      w.source, w.use, w.authority, w.id(), "cd".repeat(32), at)).toBe(yes ? "approved" : "refused");
  }
}

export async function met(w: Scene, part: string, number: number | null) {
  expect(await scalar(w.owner, "fn_gate_met", part)).toBe(number);
}

export async function sentBack(w: Scene, run: string, state = "ready") {
  expect(await scalar(w.engine, "run_end", run, "done")).toBe(state);
  expect(await one(w.reader, `select r.outcome,p.status,p.attempts from os.parts p
    join os.runs r on p.id=r.part_id where r.id=$1`, [run]))
    .toEqual({ outcome: "done", status: state, attempts: 0 });
}

// The law's refusal propagates through the enclosing door.
export async function barred(w: Scene, q: ReturnType<typeof call>, door: string, rule: string, c = w.engine) {
  refusal(door, rule, await still(w, () => rejected(c, q)));
}

export async function fault(w: Scene, table: string, condition: string, q: ReturnType<typeof call>) {
  const change = ["jobs", "parts", "runs"].includes(table) ? "after update" : "after insert";
  await plant(w, change, table, `if ${condition} then raise exception 'Yarrow' using errcode='P0026'; end if;`,
    async () => {
      expect(await still(w, () => rejected(w.engine, q))).toMatchObject({ code: "P0026", message: "Yarrow" });
    });
}

export function spec(w: Scene, run: string, part: string, versions: number[], replaces: number | null = null) {
  return call("desk_write", run, w.id(), "spec", part, "Join", "Join pages", replaces, false,
    versions.map(() => null), versions.map(() => null), versions.map(() => "Layout"), versions);
}

export async function instruct(w: Scene, run: string, part: string, versions: number[], replaces: number | null = null) {
  return (await one(w.engine, ...spec(w, run, part, versions, replaces))).desk_write as number;
}

// The contract requires refusal but does not classify zero and negatives.
export async function missingNumber(w: Scene, q: ReturnType<typeof call>, absent: string) {
  const fields = await still(w, () => rejected(w.engine, q));
  const door = /os\.(\w+)\(/.exec(q[0])![1];
  refusal(door, fields.code === "22023" ? "22023" : absent, fields);
}
