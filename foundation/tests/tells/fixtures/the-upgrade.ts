import { readFileSync } from "node:fs";
import { expect } from "vitest";
import { connectionString } from "@dxb-foundation/bench";
import { applyChain, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { ledgerToTheInstant, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { EXPECTED_REAL } from "../../snapshot/fixtures/the-chains.ts";
import { BIRTH, SCREEN, rootAt } from "./before-memory.ts";
import { THE_ROOT } from "./the-root.ts";

// The ledger row and the two new columns were written in the same transaction.
// On a fresh instance the xid epoch is zero. JSONB orders keys by length, then
// by bytes, so signed_in precedes job_type_id and contact_id comes last.
export async function withBirthColumns(before: string) {
  const xid = await onTheInstance(client =>
    valueOf(client, "select xmin::text from os_chain.ledger where file = $1", [BIRTH]));
  expect(xid).toMatch(/^[1-9]\d*$/);
  return before.split("\n").map(line => {
    if (line.startsWith("row os.principals ")) return line.slice(0, -1) + ', "contact_id": null}';
    if (line.startsWith("row os.books ")) return line.replace('"job_type_id":', `"signed_in": "${xid}", "job_type_id":`);
    return line;
  }).join("\n");
}

// Compare the full old ledger, including each row's original transaction.
export async function expectDelivery(history: string[] | "no ledger", added: string[]) {
  const after = await onTheInstance(ledgerToTheInstant);
  expect(after).toHaveLength(added.includes(ARTIFACTS) ? 23 : added.includes(SCREEN) ? 22 : 21);
  if (after === "no ledger") throw new Error("the ledger disappeared during delivery");
  expect(after.filter(entry => !added.some(file => entry.includes(file)))).toEqual(history);
}

const ARTIFACTS = "0022-what-a-job-makes.sql";

// The older cases must observe their open work through 0020. Only after
// those assertions may they end the job, since 0021 refuses every open job
// regardless of its parts. The final catalogue is still compared whole.
export async function endBeforeScreen(job: string) {
  await onTheInstance(async c => {
    await c.query("set role os_owner");
    expect(await valueOf(c, `select os.job_transition(j.id,'cancelled',j.owner_id,null,null)
      from os.jobs j where j.id=$1`, [job])).toMatch(/^[1-9]\d*$/);
  });
  await deliverScreen();
}

export async function deliverScreen() {
  const target = { connectionString: connectionString() };
  const history = await onTheInstance(ledgerToTheInstant);
  expect(history).toHaveLength(21);
  const before = await rowsOf(target);
  expect(await applyChain({ target, root: rootAt(21) })).toEqual({
    state: "applied", applied: [SCREEN], standing: 21, functions: 51, reference: 5,
  });
  await expectDelivery(history, [SCREEN]);
  // The new sequence names sort after all earlier rows and sequences.
  // Never print the signed-in principal in a difference.
  const expected = before + "sequence-position os.rulings_number_seq 1 called f ascending t\n"
    + "sequence-position os.screenings_number_seq 1 called f ascending t\n";
  expect((await rowsOf(target)) === expected, "complete rows text after 0021").toBe(true);
  await deliverArtifacts();
}

export async function deliverArtifacts() {
  const target = { connectionString: connectionString() };
  const history = await onTheInstance(ledgerToTheInstant);
  expect(history).toHaveLength(22);
  const before = await rowsOf(target);
  expect(await applyChain({ target, root: THE_ROOT })).toEqual({
    state: "applied", applied: [ARTIFACTS], standing: 22, functions: 62, reference: 5,
  });
  await expectDelivery(history, [ARTIFACTS]);
  // New nullable columns are present even on old rows. JSONB orders keys
  // by byte length, then bytes. Keep the signed-in rows out of diagnostics.
  const [header, ...lines] = before.trimEnd().split("\n");
  const widened = lines.map(line => {
    if (line.startsWith("row os.desk_inputs ")) return line.slice(0, -1) + ', "artifact": null}';
    if (line.startsWith("row os.tool_calls ")) return line.replace('"run_id":', '"job_id": null, "run_id":')
      .replace('"ended_at":', '"artifact": null, "ended_at":');
    return line;
  });
  for (const name of ["artifact_checks", "asks", "verdicts"]) {
    widened.push(`sequence-position os.${name}_number_seq 1 called f ascending t`);
  }
  widened.sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
  expect((await rowsOf(target)) === [header, ...widened, ""].join("\n"), "complete rows text after 0022").toBe(true);
  expect(await snapshotOf(target)).toBe(readFileSync(EXPECTED_REAL, "utf8"));
}
