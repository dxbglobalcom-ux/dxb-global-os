import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, stands, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { agent, inserted, theSeats } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.6 (§2 decision 7): the key a part will use — a part names its seat role and, where the call sheet
// names one, its agent, under one key onto os.agents (id, seat_role_id), so the database refuses an agent named for a
// seat that is not its own, and refuses the change of seat for an agent a part names. Tried on an ordinary table of os
// the case makes for itself, as the owner, inside its transaction that is rolled back: PostgreSQL refuses a temporary
// table a key onto a permanent one (42P16, piece 17's SPEC §3). Each case ends by showing its table does not stand.
// A two-column key is MATCH SIMPLE: it is not checked at all when one of its columns is empty — so when a part names no
// agent its seat role is held by nothing but a key of its own onto os.seat_roles (id), which the whole table carries.
// A part's seat role is never empty — a part always names its seat role (decision 7) — so the other way round, an agent
// named with no seat role, is refused at the column before any key is asked: the job's probe (T1.9), whose type may be
// empty, needs a check for it; a part's needs none. Every key is named by the case, so a refusal is judged at it by name.

const PARTS = "os.t1_6_parts";

/** The table whole, as a later part's table holds the two: the seat role by its own key — `t1_6_parts_seat_role_fkey` — and the pair by the two-column key — `t1_6_parts_fkey`. */
const THE_TABLE_WHOLE = `create table ${PARTS} (seat_role_id uuid not null, agent_id uuid,
  constraint t1_6_parts_seat_role_fkey foreign key (seat_role_id) references os.seat_roles (id),
  constraint t1_6_parts_fkey foreign key (agent_id, seat_role_id) references os.agents (id, seat_role_id))`;

const aPart = (seat_role_id: string | null, agent_id: string | null) => [`insert into ${PARTS} (seat_role_id, agent_id) values ($1, $2)`, [seat_role_id, agent_id]] as const;

export function whatAPartWillPointAt(aCase: Step): void {
  aCase(`T1.6 why a part's table carries a key onto os.seat_roles (id) of its own — the pair's key onto os.agents (id, seat_role_id) is skipped when the agent is empty (MATCH SIMPLE): on a table of the case's own with that key alone, a seat role no row holds with no agent is accepted and read back; the table does not stand after`, LOOK_MS, async () => {
    const S = theSeats(6, 1);
    const NONE = S.K(99);
    const acts: Act[] = [
      [`the table ${PARTS}, with the pair's key alone`, `create table ${PARTS} (seat_role_id uuid not null, agent_id uuid, constraint t1_6_parts_fkey foreign key (agent_id, seat_role_id) references os.agents (id, seat_role_id))`, ACCEPTED],
      ["a seat role no row holds, with no agent", aPart(NONE, null), ACCEPTED, 1],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, PARTS, "true")).toEqual([{ seat_role_id: NONE, agent_id: null }]);
    });
    expect(await stands(PARTS)).toBe(false);
  });

  aCase(`T1.6 the key a part will use, on an ordinary table of the case's own made in its transaction and rolled back — a seat role and an agent under one key onto os.agents (id, seat_role_id), and the seat role under its own key onto os.seat_roles (id): an agent with its own seat role taken; the same agent with another seat role refused (23503 t1_6_parts_fkey); a seat role with no agent taken — the pair's key skipped, so the seat role is held by its own key alone, which refuses a seat role no row holds (23503 t1_6_parts_seat_role_fkey); no seat role, with no agent and with the agent, refused at the column (23502 column t1_6_parts.seat_role_id) — a part's seat role is never empty, so the pair's key is never skipped while an agent is named; the seat role of the agent the table names changed, refused (23503 t1_6_parts_fkey), while an agent no part names is moved to another seat role (the OPEN case of T1.14 asks it alone); the rows read back; the table does not stand after`, LOOK_MS, async () => {
    const S = theSeats(6, 2);
    const NONE = S.K(99);
    const named = agent(S.K(10), S.slug("named"), S.id.walled, S.id.home, "active");
    const unnamed = agent(S.K(11), S.slug("unnamed"), S.id.walled, S.id.home, "active");
    const acts: Act[] = [
      ...S.acts,
      ["set-up: an agent in the walled seat role, which the table will name", inserted("agents", named), ACCEPTED],
      ["set-up: another agent in it, which nothing names", inserted("agents", unnamed), ACCEPTED],
      [`the table ${PARTS}, whole`, THE_TABLE_WHOLE, ACCEPTED],
      ["the agent with its own seat role", aPart(S.id.walled, S.K(10)), ACCEPTED, 1],
      ["the agent with another seat role", aPart(S.id.unwalled, S.K(10)), "23503 t1_6_parts_fkey"],
      ["a seat role with no agent", aPart(S.id.unwalled, null), ACCEPTED, 1],
      ["a seat role no row holds, with no agent", aPart(NONE, null), "23503 t1_6_parts_seat_role_fkey"],
      ["no seat role and no agent", aPart(null, null), "23502 column t1_6_parts.seat_role_id"],
      ["no seat role, with the agent", aPart(null, S.K(10)), "23502 column t1_6_parts.seat_role_id"],
      ["the seat role of the agent the table names changed", ["update os.agents set seat_role_id = $2 where id = $1", [S.K(10), S.id.unwalled]], "23503 t1_6_parts_fkey"],
      ["the seat role of the agent nothing names changed", ["update os.agents set seat_role_id = $2 where id = $1", [S.K(11), S.id.unwalled]], ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, PARTS, "true order by t.seat_role_id")).toEqual([
        { seat_role_id: S.id.walled, agent_id: S.K(10) },
        { seat_role_id: S.id.unwalled, agent_id: null },
      ]);
      expect(await byKeys(owner, "os.agents", [S.K(10), S.K(11)])).toEqual([named, { ...unnamed, seat_role_id: S.id.unwalled }]);
    });
    expect(await stands(PARTS)).toBe(false);
  });
}
