import type { Client } from "pg";
import { expect } from "vitest";
import { reachOf } from "../../separation/fixtures/attempts-cells.ts";
import { FORMS, answerTo, rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { asTheAuditor } from "../fixtures/the-auditor.ts";
import { auditorSet, callSaying } from "../fixtures/the-call.ts";
import { GROWN_IN_OS, GROWN_IN_THE_LEDGERS, GROWN_SEQUENCE, givenThePlainLogin, growTheChain, takeTheGrowthBack, takenFromThePlainLogin } from "../fixtures/the-growth.ts";
import { AUDITOR, ITEMS_IN_THE_THREE, THE_THREE } from "../fixtures/the-lists.ts";
import { COMMAND_MS, LOOK_MS, type Step, type TheRun } from "../fixtures/the-module.ts";
import { countOn } from "../fixtures/the-rows.ts";
import { countAsTheSuperuser } from "../fixtures/the-superuser.ts";
import { asTheThrowaway, withAThrowawayLogin } from "../fixtures/throwaway-logins.ts";

// SPEC §7.4 item 6 — a relation the chain adds later is not read until the call is run again — and §7.2 item 3: every
// row, whatever a row policy says, on a row seen hidden first (fixtures/the-growth.ts says why it is planted here).

/** What a session reads of what grew, in a transaction rolled back: each table's count, and the sequence read, advanced and set. */
const theGrowthAsRead = (client: Client): Promise<string[]> =>
  rolledBack(client, async () => [
    `${GROWN_IN_OS} ${await countOn(client, GROWN_IN_OS)}`,
    `${GROWN_IN_THE_LEDGERS} ${await countOn(client, GROWN_IN_THE_LEDGERS)}`,
    `read ${await answerTo(client, FORMS.read(GROWN_SEQUENCE))}`,
    `nextval ${await answerTo(client, FORMS.nextval(GROWN_SEQUENCE))}`,
    `setval ${await answerTo(client, FORMS.setval(GROWN_SEQUENCE))}`,
  ]);

const ITS_SEQUENCE = "42501 permission denied for sequence aud_grown_sequence";

export function theChainGrew(aCase: Step, run: TheRun): void {
  aCase("§7.4 item 6 a chain that grew, and §7.2 item 3 every row whatever a policy says: the owner makes a table in os whose one row a forced policy hides — a plain login holding USAGE and SELECT reads 0 rows of it, a superuser session 1 — the installer a table in os_chain, the owner a sequence in os_clock; the auditor is refused each (42501); auditor again → AUDITOR_SET; then it reads the hidden row (1, as the superuser) and the other table, reads the sequence and is refused nextval and setval (42501), each new object granted SELECT alone by its owner; what grew taken back, the grants with it", 3 * COMMAND_MS + 3 * LOOK_MS, async () => {
    await growTheChain();
    try {
      // The row is seen hidden first: what a login without BYPASSRLS meets, and what a superuser session sees.
      await withAThrowawayLogin("plain", async (plain) => {
        await givenThePlainLogin(plain.name);
        try {
          expect(await asTheThrowaway(plain, (client) => rolledBack(client, () => countOn(client, GROWN_IN_OS)))).toBe("0");
        } finally {
          await takenFromThePlainLogin(plain.name);
        }
      });
      expect([await countAsTheSuperuser(GROWN_IN_OS), await countAsTheSuperuser(GROWN_IN_THE_LEDGERS)]).toEqual(["1", "1"]);

      expect(await asTheAuditor(theGrowthAsRead)).toEqual([
        `${GROWN_IN_OS} refused 42501 permission denied for table aud_grown`,
        `${GROWN_IN_THE_LEDGERS} refused 42501 permission denied for table aud_grown`,
        `read ${ITS_SEQUENCE}`,
        `nextval ${ITS_SEQUENCE}`,
        `setval ${ITS_SEQUENCE}`,
      ]);
      await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
      expect(await asTheAuditor(theGrowthAsRead)).toEqual([`${GROWN_IN_OS} 1`, `${GROWN_IN_THE_LEDGERS} 1`, "read allowed", `nextval ${ITS_SEQUENCE}`, `setval ${ITS_SEQUENCE}`]);
      expect((await reachOf([AUDITOR], THE_THREE)).items).toEqual(
        [
          ...ITEMS_IN_THE_THREE,
          `table ${GROWN_IN_OS} SELECT to ${AUDITOR} by os_owner grantable=false`,
          `table ${GROWN_IN_THE_LEDGERS} SELECT to ${AUDITOR} by postgres grantable=false`,
          `sequence ${GROWN_SEQUENCE} SELECT to ${AUDITOR} by os_owner grantable=false`,
        ].sort(),
      );
    } finally {
      await takeTheGrowthBack();
    }
    expect((await reachOf([AUDITOR], THE_THREE)).items).toEqual(ITEMS_IN_THE_THREE);
  });
}
