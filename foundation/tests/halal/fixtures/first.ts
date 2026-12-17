import { expect } from "vitest";
import { add, first, type Scene } from "../../birth/fixtures/scene.ts";
import { writeRuling } from "./rulings.ts";

export const screen = { kind: "check", origin: "class", rule: "halal.screen", lane: "seat" };

// A fresh birth scene already has the owner's work at 1, with no edges.
// Leave that work intact and make the independent seat claimable.
export async function screeningFirst(w: Scene) {
  await w.owner.query("begin");
  try {
    expect((await w.owner.query("update os.job_type_parts set place=2 where job_type_id=$1 and place=1",
      [w.type])).rowCount).toBe(1);
    await first(w, { ...screen, seat_role_id: w.otherSeat, headline: "Vellun", body: "Dovren" });
    await add(w, "principals", { kind: "agent", agent_id: w.otherAgent });
    await w.owner.query("commit");
  } finally { await w.owner.query("rollback"); }
}

// Bind his sign-in in the enclosing instance. A withdrawn key has no
// in-force row, but its latest version is still the next write's base.
export async function ready(w: Scene) {
  await screeningFirst(w);
  const key = "zunex";
  const { rows } = await w.owner.query(`select base,version,withdraws from os.rulings
    where key=$1 order by version desc limit 1`, [key]);
  const last = rows[0];
  // Replay our standing fixture, or write the next version after withdrawal.
  const base = last?.withdraws ? last.version : last?.base ?? 0;
  return writeRuling(w.owner, key, [], { base });
}
