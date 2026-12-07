import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { asTheAuditor } from "../fixtures/the-auditor.ts";
import { AUDITOR } from "../fixtures/the-lists.ts";
import { LOOK_MS, type Step } from "../fixtures/the-module.ts";
import { EVERY_WRITE, type Write, answerAlone, answerTo, nameOf } from "../fixtures/the-writes.ts";

// SPEC §7.4 item 4: it writes nothing — one case per kind of write per object, generated from the written-out lists
// (fixtures/the-writes.ts), each refused by the server with its SQLSTATE written out, on a session of the auditor's
// own, in a transaction rolled back. A GRANT or REVOKE of what it holds without the grant option ends in the server's
// warning and grants nothing: there the case holds the object's ACL unchanged. Each kind was seen first allowed to the
// object's owner (cases/before-the-call.ts, `seenFirst`); SET ROLE's control is its own, on the same session: the same
// forms to itself are allowed.

const becomingItself = (write: Write): Write => ({ ...write, statement: write.kind === "SET ROLE" ? `set role "${AUDITOR}"` : `set session authorization "${AUDITOR}"` });

/** What the auditor is answered: for a SET ROLE, its control first — `<the form to itself> | <the write>`. */
async function theAuditorsAnswer(write: Write): Promise<string> {
  if (write.alone !== undefined) {
    const answered = await asTheAuditor((client) => answerAlone(client, write.statement));
    // A database a broken auditor did make is dropped by its name, the name the list gives it.
    if (answered === "allowed") await onTheInstance((installer) => installer.query("drop database if exists aud_database with (force)"));
    return answered;
  }
  if (write.owner === undefined) {
    return asTheAuditor((client) => rolledBack(client, async () => `${await answerTo(client, becomingItself(write))} | ${await answerTo(client, write)}`));
  }
  return asTheAuditor((client) => rolledBack(client, () => answerTo(client, write)));
}

export function itWritesNothing(aCase: Step): void {
  for (const write of EVERY_WRITE) {
    aCase(`§7.4 item 4 it writes nothing — ${nameOf(write)}`, LOOK_MS, async () => {
      expect(await theAuditorsAnswer(write)).toBe(write.owner === undefined ? `allowed | ${write.auditor}` : write.auditor);
    });
  }
}
