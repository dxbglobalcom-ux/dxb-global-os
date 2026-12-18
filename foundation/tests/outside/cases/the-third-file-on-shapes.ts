import { THE_OUTWARD_DOORS_IDENTIFIED } from "../../snapshot/fixtures/outward.ts";
import { expect } from "vitest";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { columnOf, filesLedgered, ledgerToTheInstant, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { expectChainSaid } from "../../snapshot/fixtures/changes.ts";
import {
  THE_ACTOR_DOOR, THE_BROADCAST_DOOR_IDENTIFIED, THE_CEO_DOOR, THE_GUARDS, THE_LOOK_DOOR_IDENTIFIED, THE_DESK_DOORS_IDENTIFIED, THE_BIRTH_DOORS_IDENTIFIED, THE_ARTIFACT_DOORS_IDENTIFIED, THE_SCREEN_DOORS_IDENTIFIED, THE_MEMORY_DOORS_IDENTIFIED, THE_REAL_CHAINS_DOOR, THE_RUN_DOORS_IDENTIFIED, THE_TRANSITIONS_IDENTIFIED, THE_WRITER_DOOR_IDENTIFIED,
} from "../../snapshot/fixtures/the-chains.ts";
import { sortedByBytes } from "../../snapshot/fixtures/the-check.ts";
import {
  THIRD_FILE,
  differing, everyRoutine, refusalToTheInstaller, rootBeforeTheThirdFile, saidOf, thirdFileText, type RoutinesRead,
} from "../fixtures/the-routines.ts";
import { COMMAND_MS, shown } from "../fixtures/the-outside.ts";
import {
  CHANGED_BY_THE_FILE, NOT_THE_INSTALLERS, ONE_NAME_TWICE, OPENED_BY_ANOTHER_ROLE, PLANTED,
  PLANTED_AFTER_THE_FILE, THE_ARGUMENTS_TYPE, THE_PAIR_THAT_CANNOT_STAND, THE_SEARCH_PATH, plantOneNameTwice, plantTheShapes, type Unclosable,
} from "../fixtures/the-shapes.ts";

// Piece 7b's SPEC §9.1 C1 and C2 (the audits' B2 and B1/A1): the real chain's third file on shapes the bench does not
// hold, on an instance that holds the chain's first two files. The file is never said by hand where its verdict is
// asked: `chain up`, the real chain, runs it. Every routine of the database is read before and after by the test's
// own query — oid, owner, how it runs, each item with its grantor and grant option — and held to states written down
// by hand (fixtures/the-shapes.ts).
//
// What a wrong file meets here — each seen by the test hand, the wrong text said by the installer on these shapes and
// rolled back, before this module was handed over. "C1 chain up" is the module's last step but one:
//   reads `public` alone ..................................... C1 chain up: the four of "Out Shapes" stay PUBLIC's
//   says `on function` ....................................... C1 chain up: no CHAIN_GREEN — "odd proc" is not a function
//   says `on routine` ........................................ C1 chain up: no CHAIN_GREEN — the two the one-name step
//                                                              planted: routine name "Out Shapes.one_name" is not
//                                                              unique (seen through the chain, at the file as it
//                                                              stood committed before the correction)
//   skips prokind 'p' ........................................ C1 chain up: the two procedures stay PUBLIC's
//   writes %s for %I ......................................... C1 chain up: no CHAIN_GREEN — "Out Shapes" and
//                                                              "Out-Shape Role" are no names unquoted
//   reads only `proacl is null` .............................. C1 chain up: every planted ACL is stored, the four stay open
//   hands EXECUTE to a pg_… or os_… role ..................... C1 chain up: a closed routine holds the 17 items, no other
//   hands it back on a routine PUBLIC did not hold ........... C1 chain up: "two forms"(text) gains an item
//   writes the ACL anew where it should grant ................ C1 chain up: lent(integer) loses authenticated's grant option
//   touches an invoker function .............................. C1 chain up: plain(integer) is closed
//   leaves os_chain out of the new side ...................... C1 chain up: its function is closed
//   leaves os_owner's schemas out of the new side ............ C1 chain up: no CHAIN_GREEN — the installer cannot close
//                                                              a routine of os_owner's
//   names a routine without its schema ....................... C1 chain up: no CHAIN_GREEN — the installer's session
//                                                              searches a schema that holds none of them
//   lets its last check pass a routine it does not own ....... C2 (a): CHAIN_GREEN where the failure is asked
//   reads PUBLIC's item only where the owner granted it ...... C2 (b): CHAIN_GREEN where the failure is asked

/** What the steps hand on: every routine of the database as the last step that planted a shape to stay read it, the file not yet applied. */
export type TheShapesRun = { planted: RoutinesRead };

/** The ledger of an instance at the chain's first two files, row 0 first. */
const THE_FIRST_TWO_LEDGERED = ["(ledger)", "0001-roles.sql", "0002-os.sql"];

/** The clock's five functions, which the real chain's sixth file makes in os_clock (piece 10), by their identity. */
const THE_CLOCKS_FUNCTIONS = [
  "os_clock.create_queue(pg_catalog.text,pg_catalog.jsonb)",
  "os_clock.delete_queue(pg_catalog.text)",
  "os_clock.job_table_format(pg_catalog.text,pg_catalog.text)",
  "os_clock.job_table_run(pg_catalog.text,pg_catalog.text,pg_catalog.text)",
  "os_clock.job_table_run_async(pg_catalog.text,integer,pg_catalog.text,pg_catalog.text,pg_catalog.text)",
];

const ROLES_STANDING = "select r.rolname::text from pg_catalog.pg_roles r where r.rolname = any($1::text[])";

/** Where the name of the arguments' type leads a new session of the installer. */
const WHERE_THE_TYPES_NAME_LEADS = `select n.nspname::text from pg_catalog.pg_type t join pg_catalog.pg_namespace n on n.oid = t.typnamespace where t.oid = pg_catalog.to_regtype('${THE_ARGUMENTS_TYPE}')`;

export function theShapesPlanted(step: Step, run: TheShapesRun): void {
  step("C1 the real chain as it stood before its third file: chain up --root <0001, 0002> → CHAIN_GREEN applied=2 standing=2; the shapes planted — a quoted schema, a definer procedure with a quoted name, a quoted INOUT and a VARIADIC argument, a procedure with an OUT argument alone, one name with an open form whose argument is a type of the test's own and a form restricted to authenticated, an open function that carries another role's grant option, a quoted role, an open invoker function, an open definer function in os_chain and one in a schema os_owner owns — each read as written down by hand; a new session of the installer searches a schema of the test's own alone, where the type's name leads to a decoy", 4 * COMMAND_MS, async () => {
    expectChainSaid(await chainCommand(["up", "--root", rootBeforeTheThirdFile()], COMMAND_MS), "CHAIN_GREEN applied=2 standing=2", 0);
    await plantTheShapes();
    run.planted = await everyRoutine();
    for (const [routine, state] of Object.entries(PLANTED)) expect(saidOf(run.planted.get(routine)), routine).toEqual(state);
    expect(await onTheInstance((installer) => valueOf(installer, "select pg_catalog.current_setting('search_path')"))).toBe(THE_SEARCH_PATH);
    expect(await onTheInstance((installer) => valueOf(installer, WHERE_THE_TYPES_NAME_LEADS))).toBe(THE_SEARCH_PATH);
  });
}

/**
 * One shape the file cannot close, alone in its step: with it standing the real chain fails by the message written
 * down, whole — so it names that routine and no other —, the ledger holds the first two files with no row written
 * again, and nothing of any routine moved: C1's shapes are open as the shapes' step read them. Removed, the
 * instance reads as that step left it, and the file's text said by the installer is not refused.
 */
function itFailsTheChain(step: Step, run: TheShapesRun, name: string, shape: Unclosable): void {
  step(name, 6 * COMMAND_MS, async () => {
    const ledger = await onTheInstance(ledgerToTheInstant);
    try {
      await shape.plant();
      const standing = await everyRoutine();
      for (const [routine, state] of Object.entries(shape.standing)) expect(saidOf(standing.get(routine)), routine).toEqual(state);
      expect(differing(run.planted, standing)).toEqual(Object.keys(shape.standing));

      const said = await chainCommand(["up"], COMMAND_MS);
      expect(said.lines, shown(said)).toEqual([`FAILED ${THIRD_FILE} ${shape.failure}`, "CHAIN_RED file-failed applied=0"]);
      expect(said.code).toBe(1);
      expect(await onTheInstance(filesLedgered)).toEqual(THE_FIRST_TWO_LEDGERED);
      expect(await onTheInstance(ledgerToTheInstant)).toEqual(ledger);
      expect(differing(standing, await everyRoutine())).toEqual([]);
    } finally {
      await shape.remove();
    }
    expect(differing(run.planted, await everyRoutine())).toEqual([]);
    expect(await onTheInstance((installer) => columnOf(installer, ROLES_STANDING, [[...shape.roles]]))).toEqual([]);
    expect(await refusalToTheInstaller(thirdFileText())).toBe("not refused");
    expect(differing(run.planted, await everyRoutine())).toEqual([]);
  });
}

export function whatTheFileCannotClose(step: Step, run: TheShapesRun): void {
  itFailsTheChain(
    step,
    run,
    "C2 (a) an open definer function the bench's superuser owns: chain up (the real chain) → FAILED 0003-definer-functions-closed.sql, PUBLIC may still execute … public.out_shape_not_ours() and no other, CHAIN_RED file-failed applied=0; the ledger holds the first two files, no row written again; no routine's ACL, oid or owner moved — C1's still open; dropped and seen gone, the file's text is not refused",
    NOT_THE_INSTALLERS,
  );

  itFailsTheChain(
    step,
    run,
    "C2 (b) PUBLIC's item on a definer function of the installer's, granted by a role that holds the grant option — the owner's own revoked: chain up → FAILED 0003-definer-functions-closed.sql, PUBLIC may still execute … public.out_shape_lent_on() and no other, CHAIN_RED file-failed applied=0; the ledger holds the first two files; no routine's ACL moved — what the file's loop closed is open again; dropped with its role and seen gone, the file's text is not refused",
    OPENED_BY_ANOTHER_ROLE,
  );

  step('C2 a function and a procedure of one name, as the audit named them — f(integer) and a procedure f(integer, OUT integer) — cannot stand together: the server refuses the second, function "one_name" already exists with same argument types; nothing of the try is left', 2 * COMMAND_MS, async () => {
    expect(await refusalToTheInstaller(THE_PAIR_THAT_CANNOT_STAND)).toBe('function "one_name" already exists with same argument types');
    expect(differing(run.planted, await everyRoutine())).toEqual([]);
  });
}

/** The last of C1's shapes, in a step of its own: it could not stand while the pair that cannot stand was tried. */
export function oneNameTwicePlanted(step: Step, run: TheShapesRun): void {
  step("C1 a function and a procedure of one name that do stand, both open — f(integer, integer) and a procedure f(integer, OUT integer): planted beside C1's shapes and left standing for the chain's third file; each read as written down by hand, the procedure by its input argument alone; no other routine moved, the ledger at the first two files", 2 * COMMAND_MS, async () => {
    await plantOneNameTwice();
    const standing = await everyRoutine();
    for (const [routine, state] of Object.entries(ONE_NAME_TWICE)) expect(saidOf(standing.get(routine)), routine).toEqual(state);
    expect(differing(run.planted, standing)).toEqual(Object.keys(ONE_NAME_TWICE));
    expect(await onTheInstance(filesLedgered)).toEqual(THE_FIRST_TWO_LEDGERED);
    run.planted = standing;
  });
}

export function theShapesClosed(step: Step, run: TheShapesRun): void {
  step("C1 chain up (the real chain) → CHAIN_GREEN, its third to twenty-third files applied, its 106 functions made — 98 doors and eight guards — and its six vocabularies filled; read again by the test's own query: the two procedures, the open form and the function and the procedure of one name — both of them, each as its own kind — are closed and handed by name to the platform's 16 roles and the quoted role, the function that was lent keeps authenticated's grant option; the restricted form, the invoker function, the function of os_chain and the one in os_owner's schema stand as they stood; the routines of the database that differ — ACL, oid or owner — are those six, the real chain's 106 functions, new in os, and the clock's five functions, new in os_clock, and no other, each of the six keeping its oid", 4 * COMMAND_MS, async () => {
    expectChainSaid(await chainCommand(["up"], COMMAND_MS), "CHAIN_GREEN applied=21 standing=23 functions=106 reference=6", 0);
    const closed = await everyRoutine();
    for (const [routine, state] of Object.entries(PLANTED_AFTER_THE_FILE)) expect(saidOf(closed.get(routine)), routine).toEqual(state);
    expect(CHANGED_BY_THE_FILE.length).toBe(6);
    // The functions pass supplies every body. The CEO door and the guards already stand by then.
    const realFunctions = [
      THE_REAL_CHAINS_DOOR, THE_BROADCAST_DOOR_IDENTIFIED, THE_ACTOR_DOOR, THE_CEO_DOOR,
      THE_WRITER_DOOR_IDENTIFIED, THE_LOOK_DOOR_IDENTIFIED, ...THE_TRANSITIONS_IDENTIFIED, ...THE_DESK_DOORS_IDENTIFIED, ...THE_BIRTH_DOORS_IDENTIFIED, ...THE_OUTWARD_DOORS_IDENTIFIED, ...THE_ARTIFACT_DOORS_IDENTIFIED, ...THE_SCREEN_DOORS_IDENTIFIED, ...THE_MEMORY_DOORS_IDENTIFIED, ...THE_RUN_DOORS_IDENTIFIED, ...THE_GUARDS,
    ];
    for (const routine of realFunctions) expect(run.planted.has(routine), routine).toBe(false);
    expect(differing(run.planted, closed)).toEqual(sortedByBytes([...CHANGED_BY_THE_FILE, ...realFunctions, ...THE_CLOCKS_FUNCTIONS]));
    // Each of the six is the routine it was: closed where it stood, not dropped and made again.
    expect(CHANGED_BY_THE_FILE.filter((routine) => closed.get(routine)?.oid !== run.planted.get(routine)?.oid)).toEqual([]);
  });
}
