import { expect } from "vitest";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { NEVER_CALLED, type Predicted, cataloguedFor, mismatches, named, said } from "../fixtures/attempts-catalogue.ts";
import { heldBy } from "../fixtures/attempts-cells.ts";
import { OUTSIDE, USABLE_OUTSIDE } from "../fixtures/attempts-classes.ts";
import { FORMS, isRefused, isRefusedAtTheObject, refusedAtTheSchema } from "../fixtures/attempts-forms.ts";
import { answeredAs, sweptAs } from "../fixtures/attempts-sweep.ts";

// Piece 7's SPEC §6.C.2 and §6.C.4: the sweep as each login, held against the catalogue; what the catalogue permits
// held against what PUBLIC was granted — and both judges seen to go red on one grant the installer plants and takes
// back. The schema public stands empty on this bench, and net's relations are PUBLIC's whole: what a refusal at the
// object is met on there, the cases plant in public themselves — a table and a function of the installer's — and drop.

const usable = (one: Predicted): boolean => USABLE_OUTSIDE.includes(one.schema);

/** A table and an invoker function the installer plants in public: born giving a login of the new side nothing. */
const PLANTED_ON = "public.sep_swept";
const PLANTED_FUNCTION = "public.sep_swept_echo";
const PLANT = [`create table ${PLANTED_ON} (id integer)`, `create function ${PLANTED_FUNCTION}(n integer) returns integer language sql as 'select n'`];
const DROP = [`drop table if exists ${PLANTED_ON}`, `drop function if exists ${PLANTED_FUNCTION}(integer)`];

/** What each login is answered on the two planted, written by hand — not taken from the catalogue: SELECT on the table and EXECUTE on the function refused at the object. */
const THE_PLANTED_REFUSED = ["42501 permission denied for table sep_swept", "42501 permission denied for function sep_swept_echo"];

export function theSweep(step: Step): void {
  step(`C.2 the sweep, each login: every relation, sequence and function outside — ${PLANTED_ON} and a function beside it planted in public by the installer among them — each operation: no mismatch with the catalogue; refused at the schema everywhere but in public and net, and there at the object; what is left untried lies in those two, every function of net in it; by the test's own hand besides, each login is refused SELECT on the planted table and EXECUTE on the planted function, 42501, after the same forms succeeded on the fixture on that connection; the plant dropped`, 4 * LOOK_MS, async () => {
    await asTheInstaller(...PLANT);
    try {
      for (const role of THE_FOUR) {
        expect(await answeredAs(role, [FORMS.select(PLANTED_ON), FORMS.call(PLANTED_FUNCTION, ["integer"])]), role).toEqual(THE_PLANTED_REFUSED);
        const swept = await sweptAs(role);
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
    } finally {
      await asTheInstaller(...DROP);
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

  step(`the sweep can go red: ${PLANTED_ON} planted again, and SELECT on it granted to os_reader by the installer — against the catalogue read before it, one mismatch; read again, none, and C.4 names it; taken back: both clean; the plant dropped`, 4 * LOOK_MS, async () => {
    await asTheInstaller(...PLANT);
    try {
      const readBefore = await cataloguedFor("os_reader", OUTSIDE);
      await asTheInstaller(`grant select on ${PLANTED_ON} to os_reader`);
      try {
        expect(mismatches((await sweptAs("os_reader", readBefore)).attempts)).toEqual([`select ${PLANTED_ON} → allowed, where the catalogue says 42501 permission denied for table sep_swept`]);
        expect(mismatches((await sweptAs("os_reader")).attempts)).toEqual([]);
        expect((await heldBy("os_reader", OUTSIDE)).besidePublic).toEqual([`table ${PLANTED_ON} SELECT`]);
      } finally {
        await asTheInstaller(`revoke select on ${PLANTED_ON} from os_reader`);
      }
      expect([mismatches((await sweptAs("os_reader")).attempts), (await heldBy("os_reader", OUTSIDE)).besidePublic]).toEqual([[], []]);
    } finally {
      await asTheInstaller(...DROP);
    }
  });
}
