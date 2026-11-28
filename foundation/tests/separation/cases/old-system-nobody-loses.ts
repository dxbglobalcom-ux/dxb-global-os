import { expect } from "vitest";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { COMMAND_MS, LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller, expectChainSaid } from "../../snapshot/fixtures/changes.ts";
import { CLOSED_DEFINERS, RESTRICTED_BY_THE_OLD_CHAIN as PLANTED, type DefinerMatrix, cellsChanged, definerMatrixOf, storedAclOf } from "../fixtures/attempts-cells.ts";
import { EVERY_ROLE, OUTSIDE, ROLES } from "../fixtures/attempts-classes.ts";
import { rootOfTheFirstTwo } from "../fixtures/old-system-chain.ts";

// Piece 7b's SPEC §5 T2.5 — the contract carried from the old system's one-way window (§2): the chain's third file
// takes EXECUTE on the old definer functions from PUBLIC, and nobody of the old system loses a call, nobody gains one.
// Read as the old proof read it, the whole matrix before and after — has_function_privilege for every role of the
// cluster and PUBLIC on every definer routine outside the new side — on the bench's own mixed shape: 22 functions
// open, the others restricted by the old chain. Who is the old system's and who is handed nothing is the class table's
// to say (fixtures/attempts-classes.ts), never the file's own rule read back. And the comparison is seen to go red.

/** What the steps hand on: the matrix as the chain's first two files left it, and as the real chain left it. */
export type TheMatrices = { before?: DefinerMatrix; after?: DefinerMatrix };

/** The matrix an earlier step read: a step that reads one it was not left fails by saying so. */
function readEarlier(matrices: TheMatrices, when: keyof TheMatrices): DefinerMatrix {
  const matrix = matrices[when];
  if (matrix === undefined) throw new Error(`the matrix ${when} the chain's third file was read by no earlier step`);
  return matrix;
}

/** The roles of the old system and of its platform: each keeps every call it had. The sixteen the file hands the 22 to (§3 fact 2). */
const OF_THE_OLD_SYSTEM: readonly string[] = [...ROLES["old runtime"], ...ROLES.platform, ...ROLES.installer];

/** Who is handed nothing: PUBLIC, the chain's own five and the predefined roles — each held the 22 through PUBLIC alone. */
const HANDED_NOTHING: readonly string[] = ["PUBLIC", ...ROLES.new, ...ROLES.predefined];

/** Every cell the file may change, and must: the 22, lost by each of those who are handed nothing. */
const THE_LOSSES = HANDED_NOTHING.flatMap((role) => CLOSED_DEFINERS.map((closed) => `lost: ${role} ${closed}`)).sort();

/** The definer routines outside the new side, by schema, as they were counted before the file (`m1-before.out`): 96. */
const DEFINER_ROUTINES = { net: 2, pgbouncer: 1, public: 90, supabase_functions: 1, vault: 2 };

function countedBySchema(routines: readonly string[]): Record<string, number> {
  const counted: Record<string, number> = {};
  for (const routine of routines) {
    const schema = routine.slice(0, routine.indexOf("."));
    counted[schema] = (counted[schema] ?? 0) + 1;
  }
  return counted;
}

/** The routines `role` may execute: its row of the matrix. */
const rowOf = (matrix: DefinerMatrix, role: string): string[] => matrix.held.filter((cell) => cell.startsWith(`${role} `)).map((cell) => cell.slice(role.length + 1));

/** The roles among these that do not hold every one of the 22. */
const withoutAll22 = (matrix: DefinerMatrix, roles: readonly string[]): string[] =>
  roles.filter((role) => CLOSED_DEFINERS.some((closed) => !matrix.held.includes(`${role} ${closed}`)));

const THE_PLANTED_CELL = `anon ${PLANTED}`;

export function theMatrixBeforeTheThirdFile(step: Step, matrices: TheMatrices): void {
  step(`the chain's first two files alone (chain up --root <the first two>) → CHAIN_GREEN applied=2 standing=2; the matrix before the third: every role of the cluster and PUBLIC against the 96 definer routines outside the new side — PUBLIC holds the 22 and no other, every role of the old system holds them all, and the shape is mixed: ${PLANTED} is the installer's and not anon's`, COMMAND_MS + LOOK_MS, async () => {
    // A root of schema/ alone has no other pass to count: the verdict ends at the files standing.
    expectChainSaid(await chainCommand(["up", "--root", rootOfTheFirstTwo()], COMMAND_MS), "CHAIN_GREEN applied=2 standing=2", 0);
    const before = await definerMatrixOf(OUTSIDE);
    matrices.before = before;
    expect(before.roles).toEqual([...EVERY_ROLE, "PUBLIC"].sort());
    expect(countedBySchema(before.routines)).toEqual(DEFINER_ROUTINES);
    expect(rowOf(before, "PUBLIC")).toEqual([...CLOSED_DEFINERS].sort());
    expect(withoutAll22(before, [...OF_THE_OLD_SYSTEM, ...HANDED_NOTHING])).toEqual([]);
    expect([before.held.includes(`postgres ${PLANTED}`), before.held.includes(THE_PLANTED_CELL)]).toEqual([true, false]);
  });
}

export function nobodyLosesNobodyGains(step: Step, matrices: TheMatrices): void {
  step("T2.5 the real chain on top (chain up, no --root) → CHAIN_GREEN; nobody loses, nobody gains: no cell of a role of the old system changed, every one of them still holds the 22 — and the cells that changed are the 22, lost by PUBLIC, by the chain's five and by each predefined role, and no other; PUBLIC and the chain's five hold no definer routine outside", COMMAND_MS + LOOK_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    // How many files the real chain adds is the snapshot's to count: what they did to the old system is read here.
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=\d+ standing=\d+ /);
    expect(chain.code).toBe(0);
    const before = readEarlier(matrices, "before");
    const after = await definerMatrixOf(OUTSIDE);
    matrices.after = after;
    // No role and no routine came or went: the two matrices are of the same cells.
    expect([after.roles, after.routines]).toEqual([before.roles, before.routines]);
    const changed = cellsChanged(before, after);
    expect(changed.filter((cell) => OF_THE_OLD_SYSTEM.some((role) => cell.includes(`: ${role} `)))).toEqual([]);
    expect(withoutAll22(after, OF_THE_OLD_SYSTEM)).toEqual([]);
    expect(changed).toEqual(THE_LOSSES);
    expect(["PUBLIC", ...ROLES.new].flatMap((role) => rowOf(after, role).map((routine) => `${role} ${routine}`))).toEqual([]);
  });

  step(`T2.5 the comparison can go red: EXECUTE on ${PLANTED} granted to anon by the installer — a function the old chain restricts, a cell false before the file and after it — and the comparison names that one cell as gained, and as lost when it is read the other way; taken back: the 22's losses alone again, the function's ACL as it was`, 2 * LOOK_MS, async () => {
    const [before, after] = [readEarlier(matrices, "before"), readEarlier(matrices, "after")];
    expect([before.held.includes(THE_PLANTED_CELL), after.held.includes(THE_PLANTED_CELL)]).toEqual([false, false]);
    const aclBefore = await storedAclOf(PLANTED);
    await asTheInstaller(`grant execute on function ${PLANTED} to anon`);
    try {
      const planted = await definerMatrixOf(OUTSIDE);
      expect(cellsChanged(before, planted)).toEqual([...THE_LOSSES, `gained: ${THE_PLANTED_CELL}`].sort());
      expect(cellsChanged(planted, after)).toEqual([`lost: ${THE_PLANTED_CELL}`]);
    } finally {
      await asTheInstaller(`revoke execute on function ${PLANTED} from anon`);
    }
    expect(cellsChanged(before, await definerMatrixOf(OUTSIDE))).toEqual(THE_LOSSES);
    expect(await storedAclOf(PLANTED)).toEqual(aclBefore);
    expect(typeof aclBefore).toBe("string");
  });
}
