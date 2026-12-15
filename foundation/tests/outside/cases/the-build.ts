import { expect } from "vitest";
import { connectionString } from "@dxb-foundation/bench";
import { inventoryOf } from "@dxb-foundation/chain";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { dropTheRealChainsDoors, expectChainSaid } from "../../snapshot/fixtures/changes.ts";
import { byBytes, sortedByBytes } from "../../snapshot/fixtures/the-check.ts";
import { giveTheRows } from "../../upgrade/fixtures/the-rows-given.ts";
import { fixtureRoot, rootB } from "../../upgrade/fixtures/the-roots.ts";
import { LEFT_OUT, inventoryOffencesOf } from "../fixtures/the-outside-form.ts";
import type { RoutineAcls } from "../fixtures/the-routines.ts";
import {
  COMMAND_MS, EXPECTED_FIXTURE, EXPECTED_FURTHER, EXPECTED_REAL,
  expectOutsideEqual, inventoryPrinted, keptAside, outsideSaid, printedBy, rootFurther, shown, textOf,
} from "../fixtures/the-outside.ts";
import { afterTheFifthFile } from "./the-fifth-file.ts";
import { afterTheNinthFile } from "./the-ninth-file.ts";
import { afterTheThirdFile, beforeTheThirdFile } from "./the-third-file.ts";

// Piece 6c's SPEC §6 B.1–B.5: the inventory obeys its form and reads every catalogue; the fresh instance's inventory
// is kept aside; the real chain changes what its text says and nothing else — its third file takes PUBLIC's EXECUTE
// out of the installer's default privileges on routines (piece 7b; cases/the-third-file.ts), its fifth puts three policies on
// realtime.messages and grants the owner of os INSERT on it (piece 9; cases/the-fifth-file.ts), its ninth makes the read
// policy ask a door and gives the data API's login its schema list (piece 16; cases/the-ninth-file.ts) — and so does the
// fixture chain; an upgrade that changes only os adds no line; 9006 changes what further.outside.txt says.

/**
 * What the steps hand on: the inventories kept aside, each a file outside the repository, and the ACL of every routine
 * outside the new side as the test itself read it on the fresh instance.
 */
export type TheRun = { fresh: string; built: string; nothing: string; freshAcls: RoutineAcls };

/** The lines of a text after its first. */
const bodyOf = (text: string): string[] => text.split("\n").slice(1, -1);

/** The catalogues of the server, asked by the test itself: every relation of kind r in pg_catalog. */
const CATALOGUES = "select c.relname::text from pg_catalog.pg_class c where c.relnamespace = 'pg_catalog'::pg_catalog.regnamespace and c.relkind = 'r'";

/** What 9003 makes in os, by the identity pg_identify_object gives it — each read, marked in, and no line of the outside text. */
const MADE_IN_OS_BY_9003 = [
  "pg_class table os.kinds",
  "pg_class table os.widgets",
  "pg_class view os.widgets_view",
  "pg_class sequence os.ticket_seq",
  "pg_class sequence os.widgets_id_seq",
  "pg_class index os.widgets_kind_idx",
  "pg_type type os.mood",
  "pg_type type os.code",
  "pg_collation collation os.bytes",
  "pg_trigger trigger widgets_touch on os.widgets",
  "pg_policy policy widgets_read on os.widgets",
  "pg_policy policy widgets_write on os.widgets",
  "pg_proc function os.widgets_touch()",
  "pg_description table os.widgets",
  "pg_default_acl default acl for role os_owner in schema os on tables",
];

/**
 * Five catalogues that hold no toast or temporary row, whose read line the test holds to its own count (the audit's
 * B4, SPEC §10.1 row 6): a product that dropped a row and its count together would pass the check of read lines
 * against row lines above, and not this one.
 */
const COUNTED = ["pg_authid", "pg_database", "pg_extension", "pg_language", "pg_proc"] as const;

const escaped = (text: string): string => text.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The two lines of the fixture's outside text that name os: its trigger outside calls os.widgets_touch() (9004), and the
 * real chain's read policy on realtime.messages asks os.fn_is_ceo() (its ninth file, piece 16).
 */
const THE_LINES_NAMING_OS = [
  "added row pg_depend policy os_broadcast_read on realtime.messages -> function os.fn_is_ceo() n",
  "added row pg_depend trigger owned_touch on snap_elsewhere.owned -> function os.widgets_touch() n",
];

export function theBuild(step: Step, run: TheRun): void {
  step("B.1 an inventory obeys its form; its read and left-out lines name every relation of kind r in pg_catalog; five read lines are the test's own counts; nothing is in before the chain; read twice, and by the library, the same bytes — kept aside", 4 * COMMAND_MS, async () => {
    const first = await inventoryPrinted();
    expect(inventoryOffencesOf(first)).toEqual([]);
    const lines = bodyOf(first);
    const catalogues = await onTheInstance((client) => columnOf(client, CATALOGUES));
    expect(catalogues.length).toBeGreaterThan(60);
    const read = lines.filter((line) => line.startsWith("read ")).map((line) => line.split(" ")[1] ?? "");
    const leftOut = lines.filter((line) => line.startsWith("left-out ")).map((line) => line.split(" ")[1] ?? "");
    expect(leftOut).toEqual([...LEFT_OUT]);
    expect([...read, ...leftOut].sort(byBytes)).toEqual(sortedByBytes(catalogues));
    // Each read line counts the row lines of its catalogue.
    for (const line of lines.filter((one) => one.startsWith("read "))) {
      const [, catalogue, count] = line.split(" ");
      expect(lines.filter((one) => one.startsWith(`row in ${catalogue} `) || one.startsWith(`row out ${catalogue} `)).length, line).toBe(Number(count));
    }
    for (const catalogue of COUNTED) {
      const counted = await onTheInstance((client) => valueOf(client, `select pg_catalog.count(*)::text from pg_catalog.${catalogue}`));
      expect(lines.filter((line) => line.startsWith(`read ${catalogue} `)), "the read line against the test's own count").toEqual([`read ${catalogue} ${String(counted)}`]);
    }
    // Nothing is covered before the chain: not one line is marked in.
    expect(lines.filter((line) => line.split(" ")[1] === "in")).toEqual([]);
    const second = await inventoryPrinted();
    expect(second === first, "read twice with nothing between: the same bytes").toBe(true);
    const library = await inventoryOf({ connectionString: connectionString() });
    expect(library === first, "the library's text is the command's").toBe(true);
    run.fresh = keptAside("fresh.inventory.txt", first);
    run.nothing = keptAside("nothing.outside.txt", "outside-format 1\n");
  });

  beforeTheThirdFile(step, run);

  step("B.2 chain up (the real chain) → CHAIN_GREEN, its third to fifteenth files applied, its eight functions made — six doors and two guards — and its four vocabularies filled; outside --before <fresh> prints expected/real.outside.txt, byte for byte; --check → OUTSIDE_EQUAL lines=26; what the chain made is read, marked in", 4 * COMMAND_MS, async () => {
    expectChainSaid(await chainCommand(["up"], COMMAND_MS), "CHAIN_GREEN applied=13 standing=15 functions=8 reference=4", 0);
    const printed = await printedBy(["outside", "--before", run.fresh]);
    expect(printed.stdout, printed.stderr.slice(-1_500)).toBe(textOf(EXPECTED_REAL));
    expect(printed.code).toBe(0);
    const said = await outsideSaid(run.fresh, EXPECTED_REAL);
    expect(said.lines, shown(said)).toEqual(["OUTSIDE_EQUAL lines=26"]);
    expect(said.code).toBe(0);
    const now = await inventoryPrinted();
    expect(now).toMatch(/^row in pg_namespace [0-9a-f]{64} schema os$/m);
    expect(now).toMatch(/^row in pg_namespace [0-9a-f]{64} schema os_chain$/m);
    expect(now).toMatch(/^row in pg_authid [0-9a-f]{64} role os_owner$/m);
    expect(now).toMatch(/^owner in pg_namespace schema os is os_owner$/m);
    expect(now).toMatch(/^row in pg_class [0-9a-f]{64} table os_chain\.ledger$/m);
    expect(now).not.toMatch(/^held out \S+ [0-9a-f]{64} os_chain\.ledger$/m);
  });

  afterTheThirdFile(step, run);
  afterTheFifthFile(step);
  afterTheNinthFile(step);

  step("B.3 the real chain's four doors the fixture chain holds no file of dropped by the owner (os.fn_actor() and os.fn_is_ceo() since piece 16, and the guards os.fn_fixed() and os.fn_keep() since piece 19, are the fixture chain's own files too); chain up --root <the fixture chain> → CHAIN_GREEN; --check expected/fixture.outside.txt → OUTSIDE_EQUAL; what 9003 makes in os is read, marked in, and no line of the text", 4 * COMMAND_MS, async () => {
    await dropTheRealChainsDoors();
    expectChainSaid(await chainCommand(["up", "--root", fixtureRoot()], COMMAND_MS), "CHAIN_GREEN applied=2 standing=17 functions=7 reference=5", 0);
    await expectOutsideEqual(run.fresh, EXPECTED_FIXTURE);
    const now = await inventoryPrinted();
    for (const made of MADE_IN_OS_BY_9003) {
      const [catalogue, ...identity] = made.split(" ");
      expect(now, made).toMatch(new RegExp(`^row in ${catalogue} [0-9a-f]{64} ${escaped(identity.join(" "))}$`, "m"));
    }
    const printed = await printedBy(["outside", "--before", run.fresh]);
    expect(printed.stdout === textOf(EXPECTED_FIXTURE), "the printed text is the committed one").toBe(true);
    expect(bodyOf(printed.stdout).filter((line) => /(^| )os(_chain)?\./.test(line))).toEqual(THE_LINES_NAMING_OS);
  });

  step("B.4 the rows of 6b given; chain up --root <B> → CHAIN_GREEN; --check expected/fixture.outside.txt still OUTSIDE_EQUAL: an upgrade that changes only os adds no line", 4 * COMMAND_MS, async () => {
    await giveTheRows();
    await expectOutsideEqual(run.fresh, EXPECTED_FIXTURE);
    expectChainSaid(await chainCommand(["up", "--root", rootB()], COMMAND_MS), "CHAIN_GREEN applied=1 standing=18 functions=7 reference=5", 0);
    await expectOutsideEqual(run.fresh, EXPECTED_FIXTURE);
  });

  step("B.5 chain up --root <B with 9006> → CHAIN_GREEN; --check expected/further.outside.txt → OUTSIDE_EQUAL; the built inventory kept aside, and against it nothing", 4 * COMMAND_MS, async () => {
    expectChainSaid(await chainCommand(["up", "--root", rootFurther()], COMMAND_MS), "CHAIN_GREEN applied=1 standing=19 functions=7 reference=5", 0);
    await expectOutsideEqual(run.fresh, EXPECTED_FURTHER);
    run.built = keptAside("built.inventory.txt", await inventoryPrinted());
    await expectOutsideEqual(run.built, run.nothing);
  });
}
