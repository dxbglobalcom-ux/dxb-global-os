import { expect } from "vitest";
import { theRowKept, putBack as putTheLivenessRowBack } from "../../liveness/fixtures/the-table.ts";
import { COMMAND_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { EQUAL, EXPECTED_CLEAN, theDatabaseComparedWith } from "../fixtures/the-comparison.ts";
import { KEY_OF, putThePrincipalBack, theOwnerSays, thePrincipalKept } from "../fixtures/the-principals.ts";

// Piece 15's SPEC §5 T1.9 (ASTRA A2): the comparison of fixtures/the-comparison.ts can go red, three ways, each apart.
// On the clean instance, as the owner, each change is planted and undone in turn; the lines each must name are
// written here by hand from SPEC §4 and the rows' form.

/** The read login's row of §4: the seeded row removed. */
const THE_READERS_LINE = 'row os.principals {"id": "00000000-0000-4000-8000-000000000014", "kind": "service", "login": "os_reader", "is_ceo": false, "sign_in": null, "agent_id": null, "contact_id": null}';

/** One more principal: a human, not the CEO, with no login and no sign-in. */
const ONE_MORE = "00000000-0000-4000-8000-0000000000f9";
const ONE_MORE_LINE = 'row os.principals {"id": "00000000-0000-4000-8000-0000000000f9", "kind": "human", "login": null, "is_ceo": false, "sign_in": null, "agent_id": null, "contact_id": null}';

/** The engine's row of os.liveness as the chain wrote it, and as the owner marks it observed — at a fixed time, so its line can be written. */
const THE_ENGINE_AS_BUILT = 'row os.liveness {"id": "engine", "kind": "process", "login": "os_engine", "failure": null, "observed": null, "readiness": null, "observed_at": null}';
const THE_ENGINE_OBSERVED = 'row os.liveness {"id": "engine", "kind": "process", "login": "os_engine", "failure": null, "observed": "answers", "readiness": null, "observed_at": "2026-12-08T12:00:00+00:00"}';
const MARK_THE_ENGINE_OBSERVED = "update os.liveness set observed_at = '2026-12-08 12:00:00+00', observed = 'answers' where id = 'engine'";

export function theComparisonGoesRed(aCase: Step): void {
  aCase("T1.9 the comparison can go red, three ways, apart: on the clean instance, as the owner, each planted and undone in turn — one seeded row removed (the read login's): that one line only expected, nothing else; one more principal: that one line only in the database; an earlier value changed (the engine's row of os.liveness marked observed): its old line only expected and its new line only in the database. Equal before, between and after the three", 8 * COMMAND_MS, async () => {
    expect(await theDatabaseComparedWith(EXPECTED_CLEAN), "before anything is planted").toEqual(EQUAL);

    const theReadersRow = await thePrincipalKept(KEY_OF.os_reader);
    expect(theReadersRow).toEqual(expect.any(String));
    try {
      await theOwnerSays("delete from os.principals where id = $1::pg_catalog.uuid", [KEY_OF.os_reader]);
      expect(await theDatabaseComparedWith(EXPECTED_CLEAN), "a seeded row removed").toEqual({ onlyExpected: [THE_READERS_LINE], onlyInTheDatabase: [] });
    } finally {
      await putThePrincipalBack(theReadersRow);
    }
    expect(await theDatabaseComparedWith(EXPECTED_CLEAN), "the seeded row put back").toEqual(EQUAL);

    try {
      await theOwnerSays("insert into os.principals (id, kind) values ($1::pg_catalog.uuid, 'human')", [ONE_MORE]);
      expect(await theDatabaseComparedWith(EXPECTED_CLEAN), "one more principal").toEqual({ onlyExpected: [], onlyInTheDatabase: [ONE_MORE_LINE] });
    } finally {
      await theOwnerSays("delete from os.principals where id = $1::pg_catalog.uuid", [ONE_MORE]);
    }
    expect(await theDatabaseComparedWith(EXPECTED_CLEAN), "the principal removed").toEqual(EQUAL);

    const theEnginesRow = await theRowKept("engine");
    expect(theEnginesRow).toEqual(expect.any(String));
    try {
      await theOwnerSays(MARK_THE_ENGINE_OBSERVED);
      expect(await theDatabaseComparedWith(EXPECTED_CLEAN), "an earlier value changed").toEqual({ onlyExpected: [THE_ENGINE_AS_BUILT], onlyInTheDatabase: [THE_ENGINE_OBSERVED] });
    } finally {
      await putTheLivenessRowBack(theEnginesRow);
    }
    expect(await theDatabaseComparedWith(EXPECTED_CLEAN), "after the three").toEqual(EQUAL);
  });
}
