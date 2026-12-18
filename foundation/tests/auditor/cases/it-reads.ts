import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { asTheAuditor } from "../fixtures/the-auditor.ts";
import { definitionsOn, grantsOn, labelsOn, policiesOn, viewDefinitionOn } from "../fixtures/the-catalogue.ts";
import { AUDITOR, FUNCTIONS, RELATIONS, SCHEMAS, THE_CHAINS_POLICIES, THE_ENUM, THE_PARTITION, THE_VIEW, THE_VIEWS_DEFINITION, signatureOf } from "../fixtures/the-lists.ts";
import { LOOK_MS, type Step } from "../fixtures/the-module.ts";
import { PLANTED, QUEUE_STATS_PARTITION, countOn, countsOn, plantTheRemovableRows, plantedStillStanding, takeThePlantedRowsOut } from "../fixtures/the-rows.ts";
import { countAsTheSuperuser, readTheKeptRows } from "../fixtures/the-superuser.ts";

// SPEC §7.4 item 3: it reads everything — every relation of the list, counted against a superuser session on the
// login and, with the kept rows planted, inside the transaction that rolls those rows back. Every function's definition,
// the enum's labels, every policy's text and every grant read as the installer reads them. The row a policy hides is item 6's (cases/the-chain-
// grew.ts): no relation of the three schemas carries a policy as the chain leaves them (measured first).

/** Every relation's count as a superuser session sees it, `<relation> <count>` — `refused <SQLSTATE> <message>` where it is refused. */
async function countsAsTheSuperuser(): Promise<string[]> {
  const counts: string[] = [];
  for (const relation of RELATIONS) counts.push(`${relation.name} ${await countAsTheSuperuser(relation.name)}`);
  return counts;
}

// In the separate sessions the kept tables and the job type templates must be empty. Inside the owner's uncommitted plant they must
// have one job, five parts, one dependency, one event, one alert, one engine, eight runs, one attempt, one call,
// two desk entries, two inputs, three desk reads and a memory proposal with its decision, entry and read.
// The signed second version has one need. The type has two parts and one dependency.
// A contact's principal gives the job on one deal through one source, all named by the birth.
// The run reports one question, naming the signed ruling whose term marked the order. He allows it.
// Of two versions he chooses the second. Its check, tool call, spec input, approval and verdict all name it.
// Two requests, one void, one receipt. The corrections and completion records exercise the remaining keys.
// Rollback restores both the session identity and the rows.
const EMPTY_WHILE_APART = [
  "os.action_requests 0",
  "os.action_voids 0",
  "os.alerts 0",
  "os.approvals 0",
  "os.artifact_checks 0",
  "os.artifacts 0",
  "os.ask_versions 0",
  "os.asks 0",
  "os.book_tools 0",
  "os.choices 0",
  "os.commission_terms 0",
  "os.completion_profiles 0",
  "os.correction_inputs 0",
  "os.correction_returns 0",
  "os.deals 0",
  "os.delivery_accounts 0",
  "os.delivery_faults 0",
  "os.delivery_reads 0",
  "os.delivery_receipts 0",
  "os.desk_entries 0",
  "os.desk_inputs 0",
  "os.desk_reads 0",
  "os.engines 0",
  "os.events 0",
  "os.job_births 0",
  "os.job_completion_terms 0",
  "os.job_completions 0",
  "os.job_corrections 0",
  "os.job_type_part_needs 0",
  "os.job_type_parts 0",
  "os.jobs 0",
  "os.memory_decisions 0",
  "os.memory_entries 0",
  "os.memory_proposals 0",
  "os.memory_reads 0",
  "os.message_sources 0",
  "os.outbox 0",
  "os.part_dependencies 0",
  "os.parts 0",
  "os.program_cases 0",
  "os.program_executions 0",
  "os.program_inputs 0",
  "os.releases 0",
  "os.reply_dispositions 0",
  "os.reply_holds 0",
  "os.ruling_terms 0",
  "os.rulings 0",
  "os.run_attempts 0",
  "os.runs 0",
  "os.screening_answers 0",
  "os.screening_rulings 0",
  "os.screenings 0",
  "os.tool_calls 0",
  "os.verdicts 0",
];
const WITH_THE_PLANT = "1|5|1|1|1|1|8|1|1|2|2|3|1|1|1|1|1|1|1|1|2|1|1|1|2|1|1|2|1|2|3|1|1|1|1|2|1|1|1|1|1|1|1|1|2|1|1|1|1|1|1|1|1|1|1|1|1|2|1|1|1|1|1|1|1|2|1|2|3|1|1|1|1|1|1|2|1|1|1|1|1|1|1|1|1|1|1|1|1|1|1|1|1|1|1|2|1|1|1|1|1|1|1|1|1|1|1|1|1|1|1|1";

/** Keep the parents until the readings finish, and remove them even after a partial plant. */
async function withThePlant(read: () => Promise<void>): Promise<void> {
  try {
    await plantTheRemovableRows();
    expect(await plantedStillStanding()).toBe(PLANTED);
    expect(await readTheKeptRows()).toEqual({
      rows: [
        `supabase_admin|supabase_admin|on|${WITH_THE_PLANT}`,
        `${AUDITOR}|${AUDITOR}|off|${WITH_THE_PLANT}`,
        "supabase_admin|supabase_admin|on|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0|0",
      ],
    });
    await read();
  } finally {
    await takeThePlantedRowsOut();
  }
  expect(await plantedStillStanding()).toBe(0);
}

/** The view's refusal at its owner's half, met by every session that holds SELECT on the view itself — a superuser's among them. */
const AT_THE_OWNERS_HALF = "refused 42501 permission denied for table messages";

export function itReads(aCase: Step): void {
  aCase("§7.4 item 3 every relation's count over the auditor's own connection equals a superuser's, the view refused alike. Every table holds a row during its reading, kept rows read under both identities before rollback, the case's own partition read only through its table", 3 * LOOK_MS, () =>
    withThePlant(async () => {
      const bySuperuser = await countsAsTheSuperuser();
      const byTheAuditor = await asTheAuditor(countsOn);
      expect(byTheAuditor).toEqual(bySuperuser);
      const tables = bySuperuser.filter((line) => !line.startsWith(`${THE_VIEW} `));
      expect(tables.filter((line) => !(Number(line.split(" ")[1]) >= 1))).toEqual(EMPTY_WHILE_APART);
      expect(tables).toHaveLength(RELATIONS.length - 1);
      expect(bySuperuser).toContain(`${THE_VIEW} ${AT_THE_OWNERS_HALF}`);
      // The partition of the case's own is read through its table alone: the auditor holds nothing on it.
      expect(await asTheAuditor((client) => rolledBack(client, () => countOn(client, QUEUE_STATS_PARTITION)))).toBe("refused 42501 permission denied for table aud_queue_stats_planted");
    }),
  );

  aCase(`§7.4 item 3 the partition: a row planted through ${THE_PARTITION.of} is read by the auditor in its partition ${THE_PARTITION.name} and through its table alike. The plant leaves no rows behind`, 2 * LOOK_MS, () =>
    withThePlant(async () => {
      const read = await asTheAuditor((client) => rolledBack(client, async () => [await countOn(client, THE_PARTITION.of), await countOn(client, THE_PARTITION.name)]));
      expect(read).toEqual([await countAsTheSuperuser(THE_PARTITION.of), await countAsTheSuperuser(THE_PARTITION.name)]);
      expect(read.map(Number).every((count) => count >= 1)).toBe(true);
    }),
  );

  aCase("§7.4 item 3 the view: the auditor's SELECT on os.realtime_messages passes its own half — a login of the chain that may use os and holds no SELECT on it, os_engine, is refused at the view (42501 permission denied for view realtime_messages) — and meets its owner's: 42501 permission denied for table messages, as a superuser session does; no one reads through it", LOOK_MS, async () => {
    const theEngines = await asLogin(loginConnectionString("os_engine"), (client) => rolledBack(client, () => countOn(client, THE_VIEW)));
    expect(theEngines).toBe("refused 42501 permission denied for view realtime_messages");
    expect(await asTheAuditor((client) => rolledBack(client, () => countOn(client, THE_VIEW)))).toBe(AT_THE_OWNERS_HALF);
    expect(await countAsTheSuperuser(THE_VIEW)).toBe(AT_THE_OWNERS_HALF);
  });

  aCase("§7.4 item 3 every function's definition, the enum's labels, the view's definition, every policy's text and every grant on the three schemas' objects — read by the auditor as the installer reads them: all definitions, six labels, the view as its text says, the chain's three policies, an ACL of each schema and relation", LOOK_MS, async () => {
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
