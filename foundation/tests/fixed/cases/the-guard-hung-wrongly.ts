import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { stands } from "../../shape/fixtures/the-owners-acts.ts";
import { ACCEPTED, THE_GUARD, actedOut, keysOf, type Act } from "../fixtures/the-guards-road.ts";

// Piece 19's SPEC §5 T1.6 — the guard hung wrongly (§2 decisions 3 and 22, SPEC §3): `create trigger` takes the guard
// however it is hung, and the guard speaks when a row is touched — a column the table does not have stops the statement
// (42703), a misspelled guard being loud; a trigger that names no column, or fires BEFORE, or once for the statement, or
// on DELETE, is no trigger it serves (39P01) — each in its own words, naming the trigger and the table; and a direct
// call is the server's to refuse (0A000). On a table the case makes in its transaction as the owner, rolled back — the
// table does not stand after. The instrument: the same table with the guard hung rightly is held by it.

const HUNG = "os.t1_6_hung";

/** What os.fn_fixed() says of a trigger that is no AFTER trigger of each row on INSERT or UPDATE naming its columns. */
const noTriggerItServes = (trigger: string): string =>
  `39P01 os.fn_fixed: the trigger ${trigger} on ${HUNG} is no AFTER trigger of each row on INSERT or UPDATE that names its columns`;

/** The guard hung as `how` says under the trigger's name, a row of the table touched by `touch`, the answer expected of the touch — and the trigger dropped again. */
const hungAndTouched = (trigger: string, how: string, touch: readonly [string, readonly unknown[]], answer: string): Act[] => [
  [`the guard hung: ${trigger}`, `create trigger ${trigger} ${how}`, ACCEPTED],
  [`a row touched under ${trigger}`, touch, answer],
  [`${trigger} dropped`, `drop trigger ${trigger} on ${HUNG}`, ACCEPTED],
];

export function theGuardHungWrongly(aCase: Step): void {
  aCase(`T1.6 the guard hung wrongly, on a table of the case's own (${HUNG}, made and rolled back): each trigger taken by create trigger; a row touched under it — for a column the table does not have, refused 42703 in the guard's words naming the column, the table and the trigger; with no column named, BEFORE, for each statement, and on DELETE, each refused 39P01 in the guard's words naming the trigger and the table; a direct call of os.fn_fixed() refused by the server, 0A000; the instrument — hung rightly, for both its columns, the table is held: its slug changed, refused 23001 naming slug of ${HUNG}; the row read back as written, and the table does not stand after`, LOOK_MS, async () => {
    const K = keysOf(6, 1);
    const update: readonly [string, readonly unknown[]] = [`update ${HUNG} set slug = 'b' where id = $1`, [K(1)]];
    const removal: readonly [string, readonly unknown[]] = [`delete from ${HUNG} where id = $1`, [K(1)]];
    const afterUpdateOfEachRow = `after update on ${HUNG} for each row execute function`;
    const acts: Act[] = [
      [`set-up: the table ${HUNG}`, `create table ${HUNG} (id pg_catalog.uuid primary key, slug pg_catalog.text not null)`, ACCEPTED],
      ["set-up: its row", [`insert into ${HUNG} (id, slug) values ($1, 'a')`, [K(1)]], ACCEPTED, 1],
      ...hungAndTouched("t1_6_no_such_column", `${afterUpdateOfEachRow} os.fn_fixed('id', 'name')`, update, `42703 os.fn_fixed: ${HUNG} has no column name for the trigger t1_6_no_such_column to hold`),
      ...hungAndTouched("t1_6_no_column_named", `${afterUpdateOfEachRow} os.fn_fixed()`, update, noTriggerItServes("t1_6_no_column_named")),
      ...hungAndTouched("t1_6_before", `before update on ${HUNG} for each row execute function os.fn_fixed('id', 'slug')`, update, noTriggerItServes("t1_6_before")),
      ...hungAndTouched("t1_6_for_the_statement", `after update on ${HUNG} for each statement execute function os.fn_fixed('id', 'slug')`, update, noTriggerItServes("t1_6_for_the_statement")),
      ...hungAndTouched("t1_6_on_delete", `after delete on ${HUNG} for each row execute function os.fn_fixed('id', 'slug')`, removal, noTriggerItServes("t1_6_on_delete")),
      ["a direct call of the guard", "select os.fn_fixed()", "0A000 trigger functions can only be called as triggers"],
      ...hungAndTouched("t1_6_rightly", `${afterUpdateOfEachRow} os.fn_fixed('id', 'slug')`, update, THE_GUARD.fixed("t1_6_hung", "slug")),
    ];
    await actedOut(acts, async (owner) => {
      expect((await owner.query(`select t.id, t.slug from ${HUNG} t where t.id = $1`, [K(1)])).rows).toEqual([{ id: K(1), slug: "a" }]);
    });
    expect(await stands(HUNG)).toBe(false);
  });
}
