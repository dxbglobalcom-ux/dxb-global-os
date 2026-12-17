import { expect } from "vitest";
import { ledgerToTheInstant, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { BIRTH } from "./before-memory.ts";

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
  expect(after).toHaveLength(21);
  if (after === "no ledger") throw new Error("the ledger disappeared after 0020");
  expect(after.filter(entry => !added.some(file => entry.includes(file)))).toEqual(history);
}
