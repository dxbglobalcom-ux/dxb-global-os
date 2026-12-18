import { readFileSync } from "node:fs";
import { expect } from "vitest";
import { connectionString } from "@dxb-foundation/bench";
import { applyChain, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { ledgerToTheInstant, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { EXPECTED_REAL } from "../../snapshot/fixtures/the-chains.ts";
import { ARTIFACTS, BIRTH, SCREEN, rootAt } from "./before-memory.ts";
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
  expect(after).toHaveLength(added.includes(OUTWARD) ? 24 : added.includes(ARTIFACTS) ? 23 : added.includes(SCREEN) ? 22 : 21);
  if (after === "no ledger") throw new Error("the ledger disappeared during delivery");
  expect(after.filter(entry => !added.some(file => entry.includes(file)))).toEqual(history);
}

const OUTWARD = "0023-the-outward-path.sql";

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
  await deliverOutward();
}

export async function deliverArtifacts() {
  const target = { connectionString: connectionString() };
  const history = await onTheInstance(ledgerToTheInstant);
  expect(history).toHaveLength(22);
  const before = await rowsOf(target);
  expect(await applyChain({ target, root: rootAt(22) })).toEqual({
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
}

// Earlier cases reach 0023 only after their jobs are terminal. Preserve every
// earlier value verbatim, inserting fields in JSONB key order (length, bytes).
export async function deliverOutward() {
  const target = { connectionString: connectionString() };
  const history = await onTheInstance(ledgerToTheInstant);
  expect(history).toHaveLength(23);
  const [header, ...lines] = (await rowsOf(target)).trimEnd().split("\n");
  expect(await applyChain({ target, root: THE_ROOT })).toEqual({
    state: "applied", applied: [OUTWARD], standing: 23, functions: 106, reference: 6,
  });
  await expectDelivery(history, [OUTWARD]);
  const widened = lines.map(line => {
    if (line.startsWith("row os.contacts ")) return line.slice(0, -1) + ', "route_generation": 0}';
    if (line.startsWith("row os.channels ")) return line.replace('"holder_company_id":', '"route_generation": 0, "holder_company_id":');
    if (line.startsWith("row os.parts ")) return line.replace('"seat_role_id":', '"request_id": null, "seat_role_id":');
    if (line.startsWith("row os.desk_reads ")) return line.replace('"left_out":', '"event_at": null, "left_out":')
      .replace('"characters":', '"slice_key": null, "characters":');
    if (line.startsWith("row os.asks ")) return line.replace('"asked_at":', '"sending": null, "asked_at":');
    if (line.startsWith("row os.screenings ")) return line.replace('"ruling_at":', '"subject": "order", "artifact": null, "ruling_at":')
      .slice(0, -1) + ', "delivery_run": null, "manifest_hash": null}';
    return line;
  });
  widened.push(
    'row os.action_rules {"risk": "locked", "class": "gated", "effect": "delivery", "revision": 1}',
    'row os.action_rules {"risk": "ordinary", "class": "autonomous", "effect": "probe", "revision": 1}',
    'sequence-position os.action_requests_number_seq 1 called f ascending t',
    'sequence-position os.outbox_number_seq 1 called f ascending t',
  );
  widened.sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
  expect((await rowsOf(target)) === [header, ...widened, ""].join("\n"), "complete rows text after 0023").toBe(true);
  expect(await snapshotOf(target)).toBe(readFileSync(EXPECTED_REAL, "utf8"));
}
