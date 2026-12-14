import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { asTheAuditor } from "../fixtures/the-auditor.ts";
import { definitionsOn, grantsOn, labelsOn, policiesOn, viewDefinitionOn } from "../fixtures/the-catalogue.ts";
import { FUNCTIONS, RELATIONS, SCHEMAS, THE_CHAINS_POLICIES, THE_ENUM, THE_PARTITION, THE_VIEW, THE_VIEWS_DEFINITION, signatureOf } from "../fixtures/the-lists.ts";
import { LOOK_MS, type Step } from "../fixtures/the-module.ts";
import { PLANTED, QUEUE_STATS_PARTITION, countOn, countsOn, plantARowInEveryTable, plantedStillStanding, takeThePlantedRowsOut, type KeptRowsTakenOut } from "../fixtures/the-rows.ts";
import { countAsTheSuperuser } from "../fixtures/the-superuser.ts";

// SPEC §7.4 item 3: it reads everything — every relation of the list, counted against a superuser session after a
// row is planted in every table; every function's definition, the enum's labels, every policy's text, every grant on
// the three schemas' objects, read as the installer reads them. The row a policy hides is item 6's (cases/the-chain-
// grew.ts): no relation of the three schemas carries a policy as the chain leaves them (measured first).

/** Every relation's count as a superuser session sees it, `<relation> <count>` — `refused <SQLSTATE> <message>` where it is refused. */
async function countsAsTheSuperuser(): Promise<string[]> {
  const counts: string[] = [];
  for (const relation of RELATIONS) counts.push(`${relation.name} ${await countAsTheSuperuser(relation.name)}`);
  return counts;
}

/** What the take-out's three removals of what the system tells must touch — the planted alert, the event it names, the planted word: one row each, spelled by hand. */
const ONE_EACH: KeptRowsTakenOut = { alert: 1, event: 1, word: 1 };

/** The view's refusal at its owner's half, met by every session that holds SELECT on the view itself — a superuser's among them. */
const AT_THE_OWNERS_HALF = "refused 42501 permission denied for table messages";

export function itReads(aCase: Step): void {
  aCase("§7.4 item 3 it reads every row: a row planted in every table of the list — os_clock.queue_stats given a partition of its own for the length of the case, the only way it takes one, the partition itself not granted — every relation's count as the auditor equals a superuser session's, every table's at least 1; the view refused alike to both at its owner's half; the planted rows taken out again in the finally of the try that plants them — the planted alert, the event it names and the planted word each removed by its key, one row each — the installer's own count of them, each thing planted once, all of them standing once planted and none after", 3 * LOOK_MS, async () => {
    let takenOut: KeptRowsTakenOut | undefined;
    try {
      await plantARowInEveryTable();
      expect(await plantedStillStanding()).toBe(PLANTED);
      const bySuperuser = await countsAsTheSuperuser();
      const byTheAuditor = await asTheAuditor(countsOn);
      expect(byTheAuditor).toEqual(bySuperuser);
      // A count of 0 equal to 0 proves nothing: every table holds a row, the partitioned ones through their partition.
      const tables = bySuperuser.filter((line) => !line.startsWith(`${THE_VIEW} `));
      expect(tables.filter((line) => !(Number(line.split(" ")[1]) >= 1))).toEqual([]);
      expect(tables).toHaveLength(RELATIONS.length - 1);
      expect(bySuperuser).toContain(`${THE_VIEW} ${AT_THE_OWNERS_HALF}`);
      // The partition of the case's own is read through its table alone: the auditor holds nothing on it.
      expect(await asTheAuditor((client) => rolledBack(client, () => countOn(client, QUEUE_STATS_PARTITION)))).toBe("refused 42501 permission denied for table aud_queue_stats_planted");
    } finally {
      takenOut = await takeThePlantedRowsOut();
    }
    expect(takenOut, "the three kept rows, each removed by its key").toEqual(ONE_EACH);
    expect(await plantedStillStanding()).toBe(0);
  });

  aCase(`§7.4 item 3 the partition: a row planted through ${THE_PARTITION.of} is read by the auditor in its partition ${THE_PARTITION.name} and through its table alike; the planted rows taken out in the finally of the try that plants them — the alert, its event and the word one row each — none standing after`, 2 * LOOK_MS, async () => {
    let takenOut: KeptRowsTakenOut | undefined;
    try {
      await plantARowInEveryTable();
      expect(await plantedStillStanding()).toBe(PLANTED);
      const read = await asTheAuditor((client) => rolledBack(client, async () => [await countOn(client, THE_PARTITION.of), await countOn(client, THE_PARTITION.name)]));
      expect(read).toEqual([await countAsTheSuperuser(THE_PARTITION.of), await countAsTheSuperuser(THE_PARTITION.name)]);
      expect(read.map(Number).every((count) => count >= 1)).toBe(true);
    } finally {
      takenOut = await takeThePlantedRowsOut();
    }
    expect(takenOut, "the three kept rows, each removed by its key").toEqual(ONE_EACH);
    expect(await plantedStillStanding()).toBe(0);
  });

  aCase("§7.4 item 3 the view: the auditor's SELECT on os.realtime_messages passes its own half — a login of the chain that may use os and holds no SELECT on it, os_engine, is refused at the view (42501 permission denied for view realtime_messages) — and meets its owner's: 42501 permission denied for table messages, as a superuser session does; no one reads through it", LOOK_MS, async () => {
    const theEngines = await asLogin(loginConnectionString("os_engine"), (client) => rolledBack(client, () => countOn(client, THE_VIEW)));
    expect(theEngines).toBe("refused 42501 permission denied for view realtime_messages");
    expect(await asTheAuditor((client) => rolledBack(client, () => countOn(client, THE_VIEW)))).toBe(AT_THE_OWNERS_HALF);
    expect(await countAsTheSuperuser(THE_VIEW)).toBe(AT_THE_OWNERS_HALF);
  });

  aCase("§7.4 item 3 every function's definition, the enum's labels, the view's definition, every policy's text and every grant on the three schemas' objects — read by the auditor as the installer reads them: thirteen definitions, six labels, the view as its text says, the chain's three policies, an ACL of each schema and relation", LOOK_MS, async () => {
    const signatures = FUNCTIONS.map(signatureOf);
    const reading = async (client: Parameters<typeof definitionsOn>[0]) => ({
      definitions: await definitionsOn(client, signatures),
      labels: await labelsOn(client, THE_ENUM.name),
      view: await viewDefinitionOn(client, THE_VIEW),
      policies: await policiesOn(client),
      grants: await grantsOn(client),
    });
    const byTheInstaller = await onTheInstance(reading);
    const byTheAuditor = await asTheAuditor(reading);
    expect(byTheAuditor).toEqual(byTheInstaller);
    expect(byTheAuditor.definitions.map((definition, at) => definition.startsWith(`CREATE OR REPLACE FUNCTION ${FUNCTIONS[at]?.name}(`))).toEqual(FUNCTIONS.map(() => true));
    expect(byTheAuditor.labels).toEqual([...THE_ENUM.labels]);
    expect(byTheAuditor.view).toEqual([THE_VIEWS_DEFINITION]);
    expect(byTheAuditor.policies.filter((policy) => policy.startsWith("os_"))).toEqual(THE_CHAINS_POLICIES);
    const objectsWithAnAcl = [...SCHEMAS.map((schema) => `schema ${schema.name} `), ...RELATIONS.map((relation) => `relation ${relation.name} `)];
    expect(objectsWithAnAcl.filter((object) => !byTheAuditor.grants.some((line) => line.startsWith(object) && !line.endsWith(" default")))).toEqual([]);
  });
}
