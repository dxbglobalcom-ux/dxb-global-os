import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { NEVER_CALLED, type Predicted, cataloguedFor, mismatches, named, said } from "../fixtures/attempts-catalogue.ts";
import { CLOSED_DEFINERS, cellSaid, heldBy } from "../fixtures/attempts-cells.ts";
import { OUTSIDE, SCHEMAS, USABLE_OUTSIDE } from "../fixtures/attempts-classes.ts";
import { isRefused, isRefusedAtTheObject, refusedAtTheSchema } from "../fixtures/attempts-forms.ts";
import { type Swept, sweptAs } from "../fixtures/attempts-sweep.ts";

// Piece 7's SPEC §6.C.2–4: the sweep as each login, held against the catalogue; PLAN.md's sentence on the old
// schemas as a case of its own; what the catalogue permits held against what PUBLIC was granted — and each of the
// three judges seen to go red on one grant the installer plants and takes back. Piece 7b's SPEC §5 T2.4 follows them:
// the definer functions the chain closed are among what the sweep calls.

/** What the sweep case leaves for the cases after it: each login's sweep, by role. */
export type TheSweeps = Map<string, Swept>;

const OLD: readonly string[] = SCHEMAS.old;
const usable = (one: Predicted): boolean => USABLE_OUTSIDE.includes(one.schema);

// A write to a view that takes none from anyone: the rewriter's refusal, which no privilege stands before or behind
// (the form controls show it with the privilege held).
const NO_SUCH_WRITE = /^(insert|update|delete) \S+ → 55000 cannot (insert into|update|delete from) view "/;

/**
 * SPEC §6.C.3. Every operation on a table, a view or a sequence of an old schema that was not refused with 42501:
 * one the catalogue permits (tried or not), or one answered otherwise — but a write the view takes from no one.
 */
function notRefusedInTheOldSchemas(swept: Swept): string[] {
  const ofTheOld = (one: Predicted): boolean => OLD.includes(one.schema) && one.operation !== "call";
  return [
    ...swept.untried.filter(ofTheOld).map((one) => `${named(one)} is permitted`),
    ...swept.attempts.filter(ofTheOld).filter((attempt) => !isRefused(attempt.answered) && !NO_SUCH_WRITE.test(said(attempt))).map(said),
  ];
}

// The 22 definer functions the chain's third file closed to PUBLIC (piece 7b), each as the sweep says a call refused at
// the function: the server's message names it bare.
const THE_CLOSED_REFUSED = CLOSED_DEFINERS.map((closed) => `call ${closed} → 42501 permission denied for function ${closed.slice("public.".length, closed.indexOf("("))}`).sort();

// The old application's table the installer plants a grant on: its ACL is stored, so a grant and its revoke leave it as it was.
const PLANTED_ON = "public.agents";
const aclOfThePlanted = (): Promise<unknown> => onTheInstance((installer) => valueOf(installer, "select relacl::text from pg_catalog.pg_class where oid = $1::regclass", [PLANTED_ON]));

export function theSweep(step: Step, sweeps: TheSweeps): void {
  step("C.2 the sweep, each login: every relation, sequence and function outside, each operation — no mismatch with the catalogue; refused at the schema everywhere but in public and net, and there at the object; what is left untried lies in those two, every function of net in it", 4 * LOOK_MS, async () => {
    for (const role of THE_FOUR) {
      const swept = await sweptAs(role);
      sweeps.set(role, swept);
      expect(mismatches(swept.attempts), role).toEqual([]);
      // Nothing enumerated proves nothing: the sweep met every object the catalogue counts in the classes' schemas.
      expect(swept.met, role).toEqual(swept.counted);
      expect(swept.counted.length, role).toBeGreaterThan(USABLE_OUTSIDE.length);
      // Against the class table rather than the catalogue: a schema PUBLIC may not use refuses first, and by its name.
      const elsewhere = swept.attempts.filter((attempt) => !usable(attempt));
      expect(elsewhere.filter((attempt) => attempt.answered !== refusedAtTheSchema(attempt.schema)).map(said), role).toEqual([]);
      const inTheTwo = swept.attempts.filter(usable).filter((attempt) => isRefused(attempt.answered));
      expect(inTheTwo.filter((attempt) => !isRefusedAtTheObject(attempt.answered)).map(said), role).toEqual([]);
      expect([elsewhere.length > 0, inTheTwo.length > 0], role).toEqual([true, true]);
      expect(swept.untried.filter((one) => !usable(one)).map(named), role).toEqual([]);
      // No function of net is called, predicted refused or not: what a login may do with them is judged from the catalogue alone (C.4).
      const ofNet = (one: Predicted): boolean => one.schema === NEVER_CALLED && one.operation === "call";
      expect([swept.attempts.filter(ofNet).map(said), swept.untried.filter(ofNet).length > 0], role).toEqual([[], true]);
    }
  });

  step("C.3 PLAN.md's sentence: no table, view or sequence of an old schema answers a login anything but 42501, for any operation — but a write to a view that takes none from anyone (55000) — and the login holds no privilege on any of them", LOOK_MS, async () => {
    for (const role of THE_FOUR) {
      const swept = sweeps.get(role);
      expect(swept, `${role} was swept by the step before`).toBeDefined();
      if (swept === undefined) continue;
      expect(notRefusedInTheOldSchemas(swept), role).toEqual([]);
      expect(swept.attempts.filter((attempt) => OLD.includes(attempt.schema) && attempt.operation !== "call").length, role).toBeGreaterThan(0);
      // The 55000 answers look at no privilege: the catalogue is asked whether one stands behind them.
      const held = (await heldBy(role, OLD)).held.filter((cell) => cell.kind === "table" || cell.kind === "column" || cell.kind === "sequence");
      expect(held.map(cellSaid), role).toEqual([]);
    }
  });

  step("C.4 what is permitted is exactly what PUBLIC holds: every privilege the catalogue says a login holds outside is an item granted to PUBLIC, and the schemas it may use there are public and net", LOOK_MS, async () => {
    for (const role of THE_FOUR) {
      const { held, besidePublic } = await heldBy(role, OUTSIDE);
      expect(held.length, role).toBeGreaterThan(0);
      expect(besidePublic, role).toEqual([]);
      expect(held.filter((cell) => cell.kind === "schema" && cell.privilege === "USAGE").map((cell) => cell.schema).sort(), role).toEqual(USABLE_OUTSIDE);
    }
  });

  step(`the sweep can go red: SELECT on ${PLANTED_ON} granted to os_reader by the installer — against the catalogue read before it, one mismatch; read again, none, and C.3 and C.4 each name it; taken back: all three clean, the table's ACL as it was`, 4 * LOOK_MS, async () => {
    const aclBefore = await aclOfThePlanted();
    const readBefore = await cataloguedFor("os_reader", OUTSIDE);
    await asTheInstaller(`grant select on ${PLANTED_ON} to os_reader`);
    try {
      expect(mismatches((await sweptAs("os_reader", readBefore)).attempts)).toEqual([`select ${PLANTED_ON} → allowed, where the catalogue says 42501 permission denied for table agents`]);
      const planted = await sweptAs("os_reader");
      expect(mismatches(planted.attempts)).toEqual([]);
      expect(notRefusedInTheOldSchemas(planted)).toEqual([`select ${PLANTED_ON} → allowed`]);
      expect((await heldBy("os_reader", OUTSIDE)).besidePublic).toEqual([`table ${PLANTED_ON} SELECT`]);
    } finally {
      await asTheInstaller(`revoke select on ${PLANTED_ON} from os_reader`);
    }
    const after = await sweptAs("os_reader");
    expect([mismatches(after.attempts), notRefusedInTheOldSchemas(after), (await heldBy("os_reader", OUTSIDE)).besidePublic]).toEqual([[], [], []]);
    expect(await aclOfThePlanted()).toEqual(aclBefore);
    expect(typeof aclBefore).toBe("string");
  });

  step("C.2 after the chain's third file, each login: none of the 22 definer functions it closed to PUBLIC is left untried — the sweep called each, and each was refused at the function (42501)", LOOK_MS, async () => {
    for (const role of THE_FOUR) {
      const swept = sweeps.get(role);
      expect(swept, `${role} was swept by an earlier step`).toBeDefined();
      if (swept === undefined) continue;
      // While PUBLIC held them the catalogue permitted the 22, and the sweep calls no permitted function.
      expect(swept.untried.filter((one) => CLOSED_DEFINERS.includes(one.object)).map(named), role).toEqual([]);
      expect(swept.attempts.filter((attempt) => CLOSED_DEFINERS.includes(attempt.object)).map(said).sort(), role).toEqual(THE_CLOSED_REFUSED);
    }
  });
}
