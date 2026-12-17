import type { Client } from "pg";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { grant, inserted, seatRole, theSeats, tool, signedNeed } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.4: the grants — the tools a seat role is given (§2 decision 12). A grant row carries the role's
// wall and the tool's reach under two composite keys, onto os.seat_roles (id, wall) and os.tools (id, reach), and a
// check, so that at the end of every statement no grant row pairs an unwalled seat role with a tool whose reach is the
// machine, and what a grant row says of the two is what their own rows say. Each refusal is judged at its own
// constraint, by name; each accepted change is read back with the rows it touched — the role, the tool and the grant
// rows. The expected answers are written here by hand from the contract and settled at evidence/trial-2-cases.txt.
// The owner's acts, in a transaction rolled back.

/** The grant rows of these seat roles, each whole, by role and tool. */
const grantsOf = (owner: Client, roles: readonly string[]) =>
  rowsOf(owner, "os.seat_role_tools", "t.seat_role_id = any($1::pg_catalog.uuid[]) order by t.seat_role_id, t.tool_id", [roles]);

/** One statement that turns a seat role unwalled and moves its grant rows with it — the form a door of stage 2 would say. */
const UNWALLED_WITH_ITS_GRANTS =
  "with r as (update os.seat_roles set wall = 'unwalled' where id = $1 returning id) update os.seat_role_tools g set seat_role_wall = 'unwalled' from r where g.seat_role_id = r.id";

export function theGrants(aCase: Step): void {
  aCase("T1.4 what may be given: a walled seat role given a tool whose reach is the machine and a door's tool, and an unwalled seat role given a door's tool — each accepted, every constraint asked, the three grant rows read back whole, each saying of its role and its tool what their own rows say; one grant twice refused (23505 seat_role_tools_pkey)", LOOK_MS, async () => {
    const S = theSeats(4, 1);
    const walledShell = grant(S.id.walled, "walled", S.id.shell, "machine");
    const walledDesk = grant(S.id.walled, "walled", S.id.deskRead, "door");
    const unwalledDesk = grant(S.id.unwalled, "unwalled", S.id.deskRead, "door");
    const acts: Act[] = [
      ...S.acts,
      ["the walled seat role given the tool whose reach is the machine", inserted("seat_role_tools", walledShell), ACCEPTED],
      ["the walled seat role given the door's tool", inserted("seat_role_tools", walledDesk), ACCEPTED],
      ["the unwalled seat role given the door's tool", inserted("seat_role_tools", unwalledDesk), ACCEPTED],
      ["the first grant twice", inserted("seat_role_tools", walledShell), "23505 seat_role_tools_pkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await grantsOf(owner, [S.id.walled, S.id.unwalled])).toEqual([walledShell, walledDesk, unwalledDesk]);
    });
  });

  aCase("T1.4 an unwalled seat role given a tool whose reach is the machine is refused three ways, each at its own constraint — each try with a machine's tool of its own, so that none meets another's grant: written truly — unwalled, machine — at the check (23514 seat_role_tools_wall_check); with the tool's reach written door, at the tool's key (23503 seat_role_tools_tool_fkey); with the role's wall written walled, at the seat role's key (23503 seat_role_tools_seat_role_fkey) — no grant of the unwalled role stands after", LOOK_MS, async () => {
    const S = theSeats(4, 2);
    const [secondShell, thirdShell] = [tool(S.K(6), S.toolSlug("shell_two"), "machine"), tool(S.K(7), S.toolSlug("shell_three"), "machine")];
    const acts: Act[] = [
      ...S.acts,
      ["set-up: a second tool whose reach is the machine", inserted("tools", secondShell), ACCEPTED],
      ["set-up: a third", inserted("tools", thirdShell), ACCEPTED],
      ["written truly: unwalled, machine", inserted("seat_role_tools", grant(S.id.unwalled, "unwalled", S.id.shell, "machine")), "23514 seat_role_tools_wall_check"],
      ["the second tool, its reach written door", inserted("seat_role_tools", grant(S.id.unwalled, "unwalled", S.K(6), "door")), "23503 seat_role_tools_tool_fkey"],
      ["the third tool, the role's wall written walled", inserted("seat_role_tools", grant(S.id.unwalled, "walled", S.K(7), "machine")), "23503 seat_role_tools_seat_role_fkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await grantsOf(owner, [S.id.unwalled])).toEqual([]);
    });
  });

  aCase("T1.4 under a standing grant, a statement that changes one side alone is refused: the walled role that holds the machine's tool turned unwalled, and so a walled role that holds a door's tool alone (23503 seat_role_tools_seat_role_fkey); the machine's tool turned door, and the door's tool turned machine (23503 seat_role_tools_tool_fkey); the granted tool removed (23503 seat_role_tools_tool_fkey) and the granting role removed (23503 seat_role_tools_seat_role_fkey). The instrument: a walled role that holds nothing turned unwalled, and a machine's tool no role holds turned door, each accepted alone — the roles, the tools and the grants read back", LOOK_MS, async () => {
    const S = theSeats(4, 3);
    const doorsOnly = seatRole(S.K(6), S.slug("doors-only"), "walled");
    const holdsNothing = seatRole(S.K(7), S.slug("holds-nothing"), "walled");
    const heldByNone = tool(S.K(8), S.toolSlug("loose_shell"), "machine");
    const walledShell = grant(S.id.walled, "walled", S.id.shell, "machine");
    const doorsOnlyDesk = grant(S.K(6), "walled", S.id.deskRead, "door");
    const acts: Act[] = [
      ...S.acts,
      ["set-up: a walled role that will hold a door's tool alone", inserted("seat_roles", doorsOnly), ACCEPTED],
      ["set-up: a walled role that holds nothing", inserted("seat_roles", holdsNothing), ACCEPTED],
      ["set-up: a tool whose reach is the machine, given to no role", inserted("tools", heldByNone), ACCEPTED],
      ["set-up: the walled role given the machine's tool", inserted("seat_role_tools", walledShell), ACCEPTED],
      ["set-up: the other walled role given the door's tool", inserted("seat_role_tools", doorsOnlyDesk), ACCEPTED],
      ["the role that holds the machine's tool turned unwalled, alone", ["update os.seat_roles set wall = 'unwalled' where id = $1", [S.id.walled]], "23503 seat_role_tools_seat_role_fkey"],
      ["the role that holds a door's tool alone turned unwalled, alone", ["update os.seat_roles set wall = 'unwalled' where id = $1", [S.K(6)]], "23503 seat_role_tools_seat_role_fkey"],
      ["the machine's tool turned door, alone", ["update os.tools set reach = 'door' where id = $1", [S.id.shell]], "23503 seat_role_tools_tool_fkey"],
      ["the door's tool turned machine, alone", ["update os.tools set reach = 'machine' where id = $1", [S.id.deskRead]], "23503 seat_role_tools_tool_fkey"],
      ["the granted machine's tool removed", ["delete from os.tools where id = $1", [S.id.shell]], "23503 seat_role_tools_tool_fkey"],
      ["the granting role removed", ["delete from os.seat_roles where id = $1", [S.id.walled]], "23503 seat_role_tools_seat_role_fkey"],
      ["the instrument: the role that holds nothing turned unwalled", ["update os.seat_roles set wall = 'unwalled' where id = $1", [S.K(7)]], ACCEPTED],
      ["the instrument: the machine's tool no role holds turned door", ["update os.tools set reach = 'door' where id = $1", [S.K(8)]], ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.seat_roles", [S.id.walled, S.K(6), S.K(7)])).toEqual([S.walled, doorsOnly, { ...holdsNothing, wall: "unwalled" }]);
      expect(await byKeys(owner, "os.tools", [S.id.shell, S.id.deskRead, S.K(8)])).toEqual([S.shell, S.deskRead, { ...heldByNone, reach: "door" }]);
      expect(await grantsOf(owner, [S.id.walled, S.K(6), S.K(7)])).toEqual([walledShell, doorsOnlyDesk]);
    });
  });

  aCase("T1.4 by one statement that moves the grant rows with it: a walled role that holds only door tools and has a signed need turned unwalled with its two grant rows — accepted, the statement touching the two; read back, the role unwalled, its two grants saying unwalled, the tools as they were; the same statement for a walled role that holds a tool whose reach is the machine — refused at the check (23514 seat_role_tools_wall_check), the role and its grants read back as they were", LOOK_MS, async () => {
    const S = theSeats(4, 4);
    const signed = signedNeed(S, S.K(6), S.id.deskRead);
    const doorsOnly = seatRole(S.K(6), S.slug("doors-only"), "walled");
    const deskWrite = tool(S.K(7), S.toolSlug("desk_write"), "door");
    const walledShell = grant(S.id.walled, "walled", S.id.shell, "machine");
    const walledDesk = grant(S.id.walled, "walled", S.id.deskRead, "door");
    const acts: Act[] = [
      ...S.acts,
      ["set-up: a walled role that will hold door's tools alone", inserted("seat_roles", doorsOnly), ACCEPTED],
      ["set-up: a second door's tool", inserted("tools", deskWrite), ACCEPTED],
      ["set-up: that role given the door's tool", inserted("seat_role_tools", grant(S.K(6), "walled", S.id.deskRead, "door")), ACCEPTED],
      ["set-up: that role given the second door's tool", inserted("seat_role_tools", grant(S.K(6), "walled", S.K(7), "door")), ACCEPTED],
      ["set-up: the walled role given the machine's tool", inserted("seat_role_tools", walledShell), ACCEPTED],
      ["set-up: the walled role given the door's tool", inserted("seat_role_tools", walledDesk), ACCEPTED],
      ...signed.acts,
      ["the role that holds door's tools alone turned unwalled with its grant rows, in one statement", [UNWALLED_WITH_ITS_GRANTS, [S.K(6)]], ACCEPTED, 2],
      ["the role that holds the machine's tool turned unwalled with its grant rows, in one statement", [UNWALLED_WITH_ITS_GRANTS, [S.id.walled]], "23514 seat_role_tools_wall_check"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.book_tools", "t.book_id = $1", [signed.version])).toEqual([signed.row]);
      expect(await byKeys(owner, "os.seat_roles", [S.id.walled, S.K(6)])).toEqual([S.walled, { ...doorsOnly, wall: "unwalled" }]);
      expect(await byKeys(owner, "os.tools", [S.id.shell, S.id.deskRead, S.K(7)])).toEqual([S.shell, S.deskRead, deskWrite]);
      expect(await grantsOf(owner, [S.id.walled, S.K(6)])).toEqual([
        walledShell,
        walledDesk,
        grant(S.K(6), "unwalled", S.id.deskRead, "door"),
        grant(S.K(6), "unwalled", S.K(7), "door"),
      ]);
    });
  });

  aCase("T1.4 a grant of a role no row holds refused at the seat role's key (23503 seat_role_tools_seat_role_fkey), of a tool no row holds at the tool's key (23503 seat_role_tools_tool_fkey); an empty column, each of the four — seat_role_id, seat_role_wall, tool_id, tool_reach — refused (23502 at that column) — none of them standing after", LOOK_MS, async () => {
    const S = theSeats(4, 5);
    const NONE = S.K(99);
    const acts: Act[] = [
      ...S.acts,
      ["a seat role no row holds", inserted("seat_role_tools", grant(NONE, "walled", S.id.shell, "machine")), "23503 seat_role_tools_seat_role_fkey"],
      ["a tool no row holds", inserted("seat_role_tools", grant(S.id.walled, "walled", NONE, "machine")), "23503 seat_role_tools_tool_fkey"],
      ["no seat role", inserted("seat_role_tools", grant(null, "walled", S.id.shell, "machine")), "23502 column seat_role_tools.seat_role_id"],
      ["no wall", inserted("seat_role_tools", grant(S.id.walled, null, S.id.shell, "machine")), "23502 column seat_role_tools.seat_role_wall"],
      ["no tool", inserted("seat_role_tools", grant(S.id.walled, "walled", null, "machine")), "23502 column seat_role_tools.tool_id"],
      ["no reach", inserted("seat_role_tools", grant(S.id.walled, "walled", S.id.shell, null)), "23502 column seat_role_tools.tool_reach"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await grantsOf(owner, [S.id.walled, S.id.unwalled, NONE])).toEqual([]);
    });
  });
}
