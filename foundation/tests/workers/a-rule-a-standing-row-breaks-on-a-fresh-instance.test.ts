import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { columnOf, standingOf } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut } from "../shape/fixtures/the-owners-acts.ts";
import { EXPECTED_REAL } from "../snapshot/fixtures/the-chains.ts";
import { gated, theRoadToFileEleven } from "./cases/the-road-to-file-eleven.ts";
import { CHAIN_UP } from "./fixtures/the-root.ts";
import {
  DELIVERED,
  EQUAL_AT_FILE_ELEVEN,
  EQUAL_TODAY,
  FAILED_AT_0012,
  THE_RULE_AS_0008_WROTE_IT,
  THE_SERVICE_BRANCH,
  THE_SERVICE_BRANCH_ASKING_AN_AGENT,
  THE_TEN,
  THE_TEXT_AT_FILE_ELEVEN,
  aCopyOfTheWholeRoot,
  aRoad,
  theChainSaid,
  theRowsKept,
  theSnapshotSays,
  whereTheCopyDiffers,
} from "./fixtures/the-rows-that-stand.ts";

// Piece 18's SPEC §5 T3, red twin one (the blind pass's F6: the delivery must be seen to judge the rows that stand): a
// rule a standing row breaks. On an instance made for this module — `fresh` first, `down` last — the road of the green
// file (cases/the-road-to-file-eleven.ts): the chain as it stood at file 11, the logins, the CEO's row bound, a second
// human's written, the rows' text taken. Then a copy of the whole root, made by the case in a temporary directory, whose
// 0012 differs from the true file in ONE place — its rewritten check asks an agent of a service's row, which each of the
// four service rows that stand breaks — is delivered and refused at that file; what the refused file left is read, each
// fact a case of its own, the server's SQLSTATE among them — said apart, since the chain's line carries the message and
// no code; then the true files go up over it. Expected values from the contract and evidence/TRIAL-2.md.
// What the road does not prove is said in the green file (the-change-over-rows-that-stand-on-a-fresh-instance.test.ts).

const step = orderedSteps();
const road = aRoad();
let theRefusalStood = false;
let theTrueFilesStood = false;
/** The copy twin one delivered, kept for the case that says its rule again. */
let theTwinsCopy = "";
/** The opening of 0012's rewritten rule, its statement to the end of the file. */
const THE_RULES_OWN_STATEMENT = "alter table os.principals add constraint principals_stands_for_check check (";
const afterTheRefusal = gated(() => theRefusalStood, "the refused delivery");
const afterTheTrueFiles = gated(() => theTrueFilesStood, "the true files' delivery");

/** principals' constraints as 0008 made them, by name (the text at file 11). */
const ZERO_EIGHTS_CONSTRAINTS = [
  "principals_ceo_check",
  "principals_kind_check",
  "principals_login_check",
  "principals_login_key",
  "principals_pkey",
  "principals_sign_in_key",
  "principals_stands_for_check",
];

describe("piece 18 — red twin one, on a fresh instance: a 0012 whose rule a standing row breaks is refused at that file and leaves the chain at file 11 and its rows as they stood; the true files then go up over it", () => {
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

  step(`T3 red twin one: a copy of the whole root — every file of db/, in a temporary directory — whose 0012 differs from the true file in ONE place, its line 86: the rewritten check asks an agent of a service's row (when 'service' then … and agent_id is not null); chain up --root <the copy> → ${FAILED_AT_0012}, then CHAIN_RED file-failed applied=0, exit 1 — the delivery fails at that file`, COMMAND_MS, async () => {
    const copy = aCopyOfTheWholeRoot(THE_SERVICE_BRANCH, THE_SERVICE_BRANCH_ASKING_AN_AGENT);
    expect(whereTheCopyDiffers(copy), "the copy's 0012 against the true file").toEqual([`86 ${THE_SERVICE_BRANCH} → ${THE_SERVICE_BRANCH_ASKING_AN_AGENT}`]);
    theChainSaid(await chainCommand(["up", "--root", copy], COMMAND_MS), [FAILED_AT_0012, "CHAIN_RED file-failed applied=0"], 1);
    theTwinsCopy = copy;
    theRefusalStood = true;
  });

  afterTheRefusal("T3 red twin one, after the refusal: the ledger holds positions 0 to 11 — its own row and the eleven schema files, each by its file and kind — and no row for 0012 and none after 11: the refused file's row was rolled back with it", LOOK_MS, async () => {
    const ledger = await onTheInstance(async (installer) => ({
      held: await columnOf(installer, "select l.position::pg_catalog.text || ' ' || l.file || ' ' || l.kind from os_chain.ledger l where l.position between 0 and 11 order by l.position"),
      beyond: await columnOf(installer, "select l.position::pg_catalog.text || ' ' || l.file from os_chain.ledger l where l.position > 11 or l.file = '0012-who-works.sql' order by l.position"),
    }));
    expect(ledger).toEqual({
      held: [
        "0 (ledger) ledger",
        "1 0001-roles.sql schema",
        "2 0002-os.sql schema",
        "3 0003-definer-functions-closed.sql schema",
        "4 0004-liveness.sql schema",
        "5 0005-broadcast.sql schema",
        "6 0006-clock.sql schema",
        "7 0007-clock-engine.sql schema",
        "8 0008-principals.sql schema",
        "9 0009-his-sign-in.sql schema",
        "10 0010-who-is-dealt-with.sql schema",
        "11 0011-accounts.sql schema",
      ],
      beyond: [],
    });
  });

  afterTheRefusal("T3 red twin one, after the refusal: none of the ten tables stands — departments, tools, seat_roles, seat_role_tools, agents, job_types, books, book_tools, model_makers, models, each asked by its name in os — where os.principals, the instrument, does: 0012 was refused whole, and 0013 never ran", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => standingOf(installer, "os.principals", ...THE_TEN.map((table) => `os.${table}`)))).toEqual(["os.principals"]);
  });

  afterTheRefusal("T3 red twin one, after the refusal: os.principals is as 0008 left it — its columns id, kind, login, sign_in, is_ceo and no agent_id; its constraints 0008's seven, no principals_agent_id_key and no principals_agent_id_fkey; and its rule, principals_stands_for_check, validated and reading as 0008 wrote it — a service's row a login and no sign-in, a human's no login, else nothing", LOOK_MS, async () => {
    const read = await onTheInstance(async (installer) => ({
      columns: await columnOf(installer, "select a.attname::pg_catalog.text from pg_catalog.pg_attribute a where a.attrelid = 'os.principals'::pg_catalog.regclass and a.attnum > 0 and not a.attisdropped order by a.attnum"),
      constraints: await columnOf(installer, `select k.conname::pg_catalog.text from pg_catalog.pg_constraint k where k.conrelid = 'os.principals'::pg_catalog.regclass order by k.conname::pg_catalog.text collate "C"`),
      rule: await columnOf(
        installer,
        "select k.convalidated::pg_catalog.text || ' ' || pg_catalog.pg_get_constraintdef(k.oid) from pg_catalog.pg_constraint k where k.conrelid = 'os.principals'::pg_catalog.regclass and k.conname = 'principals_stands_for_check'",
      ),
    }));
    expect(read).toEqual({
      columns: ["id", "kind", "login", "sign_in", "is_ceo"],
      constraints: ZERO_EIGHTS_CONSTRAINTS,
      rule: [`true ${THE_RULE_AS_0008_WROTE_IT.replaceAll("\\n", "\n")}`],
    });
  });

  afterTheRefusal("T3 red twin one, after the refusal: the rows are kept — rows --kept <the rows' text taken at file 11> → ROWS_KEPT rows=11 sequences=0, exit 0, and nothing else", COMMAND_MS, async () => {
    await theRowsKept(road);
  });

  afterTheRefusal(`T3 red twin one, after the refusal: the snapshot equals the chain's form at file 11 — snapshot --check foundation/tests/workers/expected/the-chain-at-file-11.snapshot.txt → ${EQUAL_AT_FILE_ELEVEN}, exit 0, and nothing else`, COMMAND_MS, async () => {
    await theSnapshotSays(THE_TEXT_AT_FILE_ELEVEN, EQUAL_AT_FILE_ELEVEN);
  });

  afterTheRefusal("T3 red twin one, its SQLSTATE apart: the chain's line carries the server's message and no code, so the twin's own 0012 is said again by the owner on the same instance, in a transaction rolled back — its statements before the rewritten rule taken whole, then its own alter table os.principals add constraint principals_stands_for_check refused 23514 at principals_stands_for_check, the constraint the delivery's FAILED line names; nothing of it stays: none of the ten tables stands after, where os.principals does", LOOK_MS, async () => {
    const twins = readFileSync(join(theTwinsCopy, "schema", "0012-who-works.sql"), "utf8");
    const at = twins.indexOf(THE_RULES_OWN_STATEMENT);
    expect(at, "the twin's 0012 holds its rewritten rule's statement").toBeGreaterThan(0);
    expect(twins.slice(at), "the rule's statement is the file's last").toMatch(/^alter table os\.principals add constraint principals_stands_for_check check \([^;]*;\n?$/);
    await actedOut([
      ["the twin's 0012, its statements before the rewritten rule", twins.slice(0, at), ACCEPTED],
      ["the twin's rewritten rule, as its 0012 says it", twins.slice(at), "23514 principals_stands_for_check"],
    ]);
    expect(await onTheInstance((installer) => standingOf(installer, "os.principals", ...THE_TEN.map((table) => `os.${table}`)))).toEqual(["os.principals"]);
  });

  step(`T3 red twin one, then the true files go up over it: chain up (the repository's db/, no --root) → ${DELIVERED}, exit 0`, COMMAND_MS, async () => {
    theChainSaid(await chainCommand([...CHAIN_UP], COMMAND_MS), [DELIVERED], 0);
    theTrueFilesStood = true;
  });

  afterTheTrueFiles("T3 red twin one, after the true files: the rows are kept — rows --kept <the rows' text taken at file 11> → ROWS_KEPT rows=11 sequences=0, exit 0, and nothing else", COMMAND_MS, async () => {
    await theRowsKept(road);
  });

  afterTheTrueFiles(`T3 red twin one, after the true files: the snapshot equals today's committed text — snapshot --check foundation/tests/snapshot/expected/real.snapshot.txt → ${EQUAL_TODAY}, exit 0, and nothing else`, COMMAND_MS, async () => {
    await theSnapshotSays(EXPECTED_REAL, EQUAL_TODAY);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
