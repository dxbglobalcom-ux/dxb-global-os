import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { decisionProbe } from "../identity/fixtures/the-decision.ts";
import { hisSession, say, type Key, type Request, type Token } from "../identity/fixtures/the-platform.ts";
import { compared } from "../principals/fixtures/the-comparison.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, type Act } from "../shape/fixtures/the-owners-acts.ts";
import { EXPECTED_REAL } from "../snapshot/fixtures/the-chains.ts";
import { rowsPrinted } from "../upgrade/fixtures/the-rows.ts";
import { gated, theRoadToFileEleven } from "./cases/the-road-to-file-eleven.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";
import {
  DELIVERED,
  EQUAL_TODAY,
  THE_SECOND_HUMANS,
  THE_SIX_AFTER,
  THE_SIX_KEYS,
  THE_SIX_LINES_AFTER,
  THE_SIX_LINES_AT_FILE_ELEVEN,
  aRoad,
  rowsWithoutHim,
  theChainSaid,
  theRowsKept,
  theSixRead,
  theSnapshotSays,
  withoutHim,
} from "./fixtures/the-rows-that-stand.ts";
import { THE_CEOS, THE_LOGINS_ROWS, agent, department, inserted, keysOf, seatRole, slugsOf } from "./fixtures/the-workers.ts";

// Piece 18's SPEC §5 T3, the road green (§2 decision 10; the-chain.md §9's first row, its second half; AS A2): the chain's
// first change to a table that holds rows, carried over the table's earlier form with its data. On an instance made for
// this module — `fresh` first, `down` last — the chain as it stood at file 11 with the CEO's row bound and a second
// human's written (cases/the-road-to-file-eleven.ts); then the whole chain, the repository's own db/, delivered over it.
// The cases after the delivery are not steps of one another: each runs once the delivery stood, and acts as the owner in
// a transaction it rolls back or only reads — so a case that fails stops no other. The expected values are written by
// hand from the contract and settled at evidence/TRIAL-2.md; his sign-in is never shown — `<bound>` in its place.
//
// What it does not prove, in the contract's words: a table changed while a door writes it — the five statements hold the
// table closed to every reader until the file's transaction ends, and with an engine running each call of os.fn_actor()
// waits for it —, a change that rewrites a value, and the company's instance.

const step = orderedSteps();
const road = aRoad();
let theDeliveryStood = false;
const aCase = gated(() => theDeliveryStood, "the delivery");

/** The eight identity sequences added since file 11, none drawn. */
const THE_ARTIFACT_CHECKS_NUMBER_SEQUENCE = "sequence-position os.artifact_checks_number_seq 1 called f ascending t";
const THE_ASKS_NUMBER_SEQUENCE = "sequence-position os.asks_number_seq 1 called f ascending t";
const THE_VERDICTS_NUMBER_SEQUENCE = "sequence-position os.verdicts_number_seq 1 called f ascending t";
const THE_DESK_SEQUENCE_UNDRAWN = "sequence-position os.desk_reads_id_seq 1 called f ascending t";
const THE_MEMORY_SEQUENCE_UNDRAWN = "sequence-position os.memory_reads_id_seq 1 called f ascending t";
const THE_RULINGS_SEQUENCE_UNDRAWN = "sequence-position os.rulings_number_seq 1 called f ascending t";
const THE_SCREENINGS_SEQUENCE_UNDRAWN = "sequence-position os.screenings_number_seq 1 called f ascending t";
const THE_LOGS_SEQUENCE_UNDRAWN = "sequence-position os.events_id_seq 1 called f ascending t";

/** The door of the data API a signed-in client may call, asked as piece 16's cases ask it. */
const isTheCeo = (bearer: Token | Key): Request => ({ method: "POST", path: "/rest/v1/rpc/fn_is_ceo", apikey: "the anon key", bearer, body: {} });

describe("piece 18 — the first change over rows that stand, on a fresh instance: the chain as it stood at file 11 with its rows — the CEO's bound, a second human's — and the whole chain delivered over it", () => {
  afterAll(async () => {
    removeTheChainRoots();
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    road.sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
    expect(readInstances()).toHaveLength(1);
  });

  theRoadToFileEleven(step, road);

  step(`T3 the delivery: chain up (the repository's db/, no --root) → ${DELIVERED}, exit 0 — the twelfth to twenty-second files applied over the rows that stand`, COMMAND_MS, async () => {
    theChainSaid(await chainCommand([...CHAIN_UP], COMMAND_MS), [DELIVERED], 0);
    theDeliveryStood = true;
  });

  aCase("T3 the rows are kept: rows --kept <the rows' text taken at file 11> → ROWS_KEPT rows=11 sequences=0, exit 0, and nothing else", COMMAND_MS, async () => {
    await theRowsKept(road);
  });

  aCase("T3 each earlier row of os.principals reads as it did, with no agent: the five seeded rows and the second human's, each read whole by its own key after the delivery, are each the row it was before with agent_id and contact_id null added and nothing else — the CEO's sign-in the one the install bound (said <bound>, never shown) — and are as the contract writes them: the five as 0008 seeded them and the second human as written, each with agent_id and contact_id null", LOOK_MS, async () => {
    const after = await theSixRead();
    expect(after.map((row) => row.id), "each of the six read by its own key").toEqual([...THE_SIX_KEYS]);
    expect(after.find((row) => row.id === THE_CEOS)?.sign_in === road.bound, "the CEO's sign-in is the one the install bound").toBe(true);
    const asItWas = road.sixBefore.map((row) => ({ ...row, agent_id: null, contact_id: null }));
    expect(rowsWithoutHim(after, road.bound), "each row as it was before, with agent_id and contact_id null").toEqual(rowsWithoutHim(asItWas, road.bound));
    expect(rowsWithoutHim(after, road.bound), "the six as the contract writes them").toEqual(THE_SIX_AFTER);
  });

  aCase('T3 the rows\' text after the delivery differs from the text before in nothing but "agent_id": null and "contact_id": null as the last keys of each principals\' line, and the eight sequences the delivery brings, never drawn: of the lines the two texts hold, those only before are exactly the six principals\' lines as they stood, those only after exactly the same six lines each ending , "agent_id": null, "contact_id": null} and the lines of os.artifact_checks_number_seq, os.asks_number_seq, os.desk_reads_id_seq, os.events_id_seq, os.memory_reads_id_seq, os.rulings_number_seq, os.screenings_number_seq and os.verdicts_number_seq at their start — every other line held by both; his sign-in said <bound> in both', COMMAND_MS, async () => {
    const after = await rowsPrinted();
    expect(after.code, withoutHim(after.stderr.slice(-1_500), road.bound)).toBe(0);
    expect(compared(withoutHim(road.before, road.bound), withoutHim(after.stdout, road.bound))).toEqual({
      onlyExpected: [...THE_SIX_LINES_AT_FILE_ELEVEN],
      onlyInTheDatabase: [...THE_SIX_LINES_AFTER, THE_ARTIFACT_CHECKS_NUMBER_SEQUENCE, THE_ASKS_NUMBER_SEQUENCE, THE_DESK_SEQUENCE_UNDRAWN, THE_LOGS_SEQUENCE_UNDRAWN, THE_MEMORY_SEQUENCE_UNDRAWN, THE_RULINGS_SEQUENCE_UNDRAWN, THE_SCREENINGS_SEQUENCE_UNDRAWN, THE_VERDICTS_NUMBER_SEQUENCE],
    });
  });

  aCase("T3 the rewritten rule holds for the rows that stood: six agents made by the case — a department, a walled seat role and the six agents in it, under keys of the case's own — and each of the six rows that stood before the delivery, the CEO's, the four logins' and the second human's, given an agent of its own, no other try's, is refused at the rule, each (23514 principals_stands_for_check): a try wrongly taken leaves the other five judged at the rule, not at the agent's unique key; every constraint asked; in a transaction rolled back, the six then read by their keys, each with no agent, and the six agents read back", LOOK_MS, async () => {
    const K = keysOf(33, 2);
    const { slug } = slugsOf(33, 2);
    const theSix: readonly (readonly [whose: string, id: string])[] = [
      ["the CEO's row", THE_CEOS],
      ["os_engine's row", THE_LOGINS_ROWS.os_engine],
      ["os_executor's row", THE_LOGINS_ROWS.os_executor],
      ["os_intake's row", THE_LOGINS_ROWS.os_intake],
      ["os_reader's row", THE_LOGINS_ROWS.os_reader],
      ["the second human's row", THE_SECOND_HUMANS],
    ];
    /** The agent of the `nth` try, under the case's key 10 + nth: no two tries name one agent. */
    const agents = theSix.map((_, nth) => agent(K(10 + nth), slug(`agent-${nth + 1}`), K(2), K(1), "active"));
    const acts: Act[] = [
      ["set-up: a department", inserted("departments", department(K(1), slug("studio"))), ACCEPTED],
      ["set-up: a walled seat role", inserted("seat_roles", seatRole(K(2), slug("walled"), "walled")), ACCEPTED],
      ...agents.map((one, nth): Act => [`set-up: agent ${nth + 1} in it`, inserted("agents", one), ACCEPTED]),
      ...theSix.map(([whose, id], nth): Act => [`${whose} given agent ${nth + 1}`, ["update os.principals set agent_id = $2 where id = $1", [id, K(10 + nth)]], "23514 principals_stands_for_check"]),
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(rowsWithoutHim(await byKeys(owner, "os.principals", THE_SIX_KEYS), road.bound)).toEqual(THE_SIX_AFTER);
      expect(await byKeys(owner, "os.agents", agents.map((one) => String(one.id)))).toEqual(agents);
    });
  });

  aCase(`T3 the snapshot equals the committed text: snapshot --check foundation/tests/snapshot/expected/real.snapshot.txt → ${EQUAL_TODAY}, exit 0, and nothing else — the delivery over rows leaves the database the clean build's`, COMMAND_MS, async () => {
    await theSnapshotSays(EXPECTED_REAL, EQUAL_TODAY);
  });

  aCase("T3 his token is still answered at rpc/fn_is_ceo after the delivery: a session of his own, signed in with the password the install step keeps, 200 true, and reaches argument validation at rpc/memory_decide — the anon key is refused at the schema on both calls (401 42501 permission denied for schema os)", LOOK_MS, async () => {
    const his = await hisSession();
    const answered = { his: await say(isTheCeo(his)), anonymous: await say(isTheCeo("the anon key")) };
    expect(answered).toEqual({ his: "200 true", anonymous: "401 42501 permission denied for schema os" });
    expect(await say(decisionProbe({ bearer: his }))).toBe("400 22023 os.memory_decide: give a proposal, an answer and a reason for a refusal");
    expect(await say(decisionProbe({ bearer: "the anon key" }))).toBe("401 42501 permission denied for schema os");
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
