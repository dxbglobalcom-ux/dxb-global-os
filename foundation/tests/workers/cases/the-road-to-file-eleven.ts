import { expect, it } from "vitest";
import { UUID, boundOn, ceo } from "../../bench/fixtures/the-ceo-step.ts";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { OS_SERVED, thePlatformIsRead, untilTheApiServesOs } from "../../identity/fixtures/the-platform.ts";
import { guarded, logins, tailOf } from "../../roles/fixtures/bench-command.ts";
import { COMMAND_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, asExpected, committed, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { rowsPrinted } from "../../upgrade/fixtures/the-rows.ts";
import {
  AT_FILE_ELEVEN,
  BOUND,
  THE_ROWS_AT_FILE_ELEVEN,
  THE_SECOND_HUMAN,
  THE_SIX_AT_FILE_ELEVEN,
  keptAsBefore,
  rowsWithoutHim,
  theChainAtFileEleven,
  theChainSaid,
  theSixRead,
  withoutHim,
  type TheRoad,
} from "../fixtures/the-rows-that-stand.ts";
import { inserted } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T3, the road each of its three files on an instance walks before the change (fixtures/
// the-rows-that-stand.ts): the chain as it stood at file 11, built from nothing on the file's own fresh instance; then
// piece 16's order — the platform's address and keys read from the bench's stack and the data API waited for until it
// serves os (the install step proves its binding by asking os.fn_is_ceo() over that API), `logins`, `ceo`, which binds
// the CEO's row as the company's will be; then the second human's row written and committed, the six rows read by their
// keys, and the rows' text taken. Ordered steps: once one has failed, every later one fails at once and does nothing.

/** The data API is waited for this long after the chain stands (piece 16's bound). */
const SERVED_WITHIN_MS = 30_000;

/** A case that runs once the step it stands on stood, whatever the cases before it did: one that fails stops no other. */
export const gated =
  (stood: () => boolean, what: string): Step =>
  (name, timeoutMs, body) => {
    it(name, { timeout: timeoutMs }, async () => {
      if (!stood()) throw new Error(`not run: ${what} did not stand`);
      await body();
    });
  };

/** The road's steps, in order, on the instance whose identifier the file's `fresh` kept in `road.sysid`. */
export function theRoadToFileEleven(step: Step, road: TheRoad): void {
  step(`T3 the chain as it stood at file 11: chain up --root <its eleven schema files, four function files and three vocabulary files, each listed by name, read from db/> → ${AT_FILE_ELEVEN}, exit 0; the bench's stack says its API address and keys, and the data API serves the schema os — waited for, ${SERVED_WITHIN_MS} ms at most; logins → LOGINS_SET logins=4; ceo → CEO_BOUND sign_in=<uuid> sysid=<the instance's>, exit 0 — the CEO's row bound by the install step`, 4 * COMMAND_MS + SERVED_WITHIN_MS, async () => {
    theChainSaid(await chainCommand(["up", "--root", theChainAtFileEleven()], COMMAND_MS), [AT_FILE_ELEVEN], 0);
    await thePlatformIsRead();
    const served = await untilTheApiServesOs(SERVED_WITHIN_MS);
    expect(served.said, `the data API, waited for at most ${SERVED_WITHIN_MS} ms after chain up, serves the schema os`).toBe(OS_SERVED);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toMatch(/^LOGINS_SET logins=4 /);
    expect(said.code).toBe(0);
    const bound = await ceo();
    // Asked as a boolean, the step's own output shown with the sign-in its answer carries said <bound>: a red here prints none.
    const shownWithoutTheSignIn = tailOf(bound).replace(/sign_in=[0-9a-f-]{36}/g, `sign_in=${BOUND}`);
    expect(boundOn(road.sysid).test(bound.lastLine), `CEO_BOUND sign_in=<uuid> sysid=${road.sysid}, said: ${shownWithoutTheSignIn}`).toBe(true);
    expect(bound.code).toBe(0);
    road.bound = boundOn(road.sysid).exec(bound.lastLine)?.[1] ?? "";
  });

  step("T3 the rows that stand before the change: a second human's row — no login, a sign-in of the case's own, not the CEO, five columns as the table has them at file 11 — written and committed by the case, read back whole; the six rows read each by its own key, each whole: the five as 0008 seeded them, the CEO's with the sign-in the install bound (said <bound>), and the second human's, none with an agent; rows → the rows' text at file 11, exit 0: its eleven rows — the holding's, the three resident processes', the six principals', the clock's version — his sign-in said <bound>; kept for rows --kept in a file of a temporary directory. The second human's row is left standing: the instance is the file's own, and is removed with it", 2 * COMMAND_MS, async () => {
    expect(UUID.test(road.bound), "the set-up kept the sign-in the install bound").toBe(true);
    const written: Act[] = [["the second human's row", inserted("principals", THE_SECOND_HUMAN), ACCEPTED]];
    expect(await committed(written), "the second human's row, committed").toEqual([...asExpected(written), `commit: ${ACCEPTED}`]);
    road.sixBefore = await theSixRead();
    expect(rowsWithoutHim(road.sixBefore, road.bound)).toEqual(THE_SIX_AT_FILE_ELEVEN);
    const taken = await rowsPrinted();
    expect(taken.code, withoutHim(taken.stderr.slice(-1_500), road.bound)).toBe(0);
    expect(withoutHim(taken.stdout, road.bound)).toBe(THE_ROWS_AT_FILE_ELEVEN);
    keptAsBefore(road, taken.stdout);
  });
}
