import { expect } from "vitest";
import { one, insert } from "../../runs/fixtures/stage.ts";
import { bookRow, first, put, type Scene } from "./scene.ts";

export async function expand(w: Scene) {
  // Reverse insert order and leave gaps so neither row order nor contiguous
  // numbering can accidentally substitute for place.
  await first(w, { place: 20, kind: "check", origin: "class", rule: "quality.review", seat_role_id: w.otherSeat,
    headline: "Last", body: "Inspect", cap: 2 });
  await first(w, { place: 5, lane: "studio", headline: "Middle", body: "Produce", cap: 4 });
  for (const [place, needs_place] of [[20, 1], [20, 5], [5, 1]]) {
    await put(w, "job_type_part_needs", { job_type_id: w.type, place, needs_place });
  }
}

export const need = (w: Scene, book_id: string, seat_role_id: string, tool_id = w.tool) =>
  insert("book_tools", { book_id, seat_role_id, tool_id, seat_role_wall: "walled", tool_reach: "door" });

export async function version(w: Scene, seats: string[], number = 2) {
  const id = w.id();
  await w.owner.query("begin");
  try {
    await bookRow(w, id, number);
    for (const seat of seats) await w.owner.query(...need(w, id, seat));
    await w.owner.query("commit");
  } finally { await w.owner.query("rollback"); }
  return id;
}

export const give = (w: Scene, seat_role_id = w.seat) => put(w, "seat_role_tools", {
  seat_role_id, seat_role_wall: "walled", tool_id: w.tool, tool_reach: "door",
});

export const revoke = (w: Scene, seat = w.seat) => one(w.owner,
  "delete from os.seat_role_tools where seat_role_id=$1 and tool_id=$2 returning tool_id", [seat, w.tool]);

export async function plant(w: Scene, action: string, table: string, body: string, test: () => Promise<void>) {
  await w.owner.query(`create function os.birth_probe() returns trigger language plpgsql as $$
    begin ${body} return new; end $$;
    create trigger birth_probe ${action} on os.${table} for each row execute function os.birth_probe()`);
  try { await test(); }
  finally {
    await w.owner.query(`drop trigger birth_probe on os.${table}; drop function os.birth_probe()`);
  }
}

export async function onlyPart(w: Scene, job: string) {
  const { id } = await one(w.reader, "select id from os.parts where job_id=$1", [job]);
  expect(id).toBeTypeOf("string");
  return id as string;
}
