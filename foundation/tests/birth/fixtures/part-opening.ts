import { expect } from "vitest";
import { call, one } from "../../runs/fixtures/stage.ts";
import type { Row, Scene } from "./scene.ts";

export function open(w: Scene, job: string, change: Row = {}) {
  const p = { job, actor: w.worker, run: null, kind: "work", origin: "own", reason: null, rule: null,
    mandatory: true, lane: "seat", seat_role: null, agent: null, cap: 3, needs: null, before: null, ...change };
  return call("fn_part_open", p.job, p.actor, p.run, p.kind, p.origin, p.reason, p.rule,
    p.mandatory, p.lane, p.seat_role, p.agent, p.cap, p.needs, p.before);
}

export const called = (w: Scene) => ({ origin: "called", reason: "Inspect", seat_role: w.otherSeat, agent: w.otherAgent });

export async function opened(w: Scene, job: string, change: Row) {
  const values = Object.values(await one(w.owner, ...open(w, job, change)));
  expect(values).toEqual([expect.any(String)]);
  return values[0] as string;
}
