// The pure decisions of SPEC §5b.8 and of piece 14's SPEC §6.2 (items 1 and 5), exported so that tests pin them. They
// live beside what they decide for and are named here for the contract: statusOf and the recorded database's mismatch
// in instance.ts; the exposure, config, network and two-servers checks in make.ts; the volumes a make would adopt in
// removal.ts. answerOf lives here — it stands above them all, and the command's file runs the command when loaded.
import { AuditorRefused } from "./auditor.ts";
import { CeoRefused } from "./ceo.ts";
import { TargetRefused } from "./guard.ts";
import { LockRefused } from "./lock.ts";
import { LoginsRefused } from "./logins.ts";
import { InstanceStands } from "./make.ts";
import { RemovalRefused } from "./removal.ts";
import { oneLine } from "./run.ts";

export { recordedDatabaseMismatch, statusOf } from "./instance.ts";
export { configMismatch, exposedBeyondLoopback, networkMismatch, twoServersAnswer } from "./make.ts";
export { adoptedVolumes } from "./removal.ts";

/** The line and the exit code of a call that did not end well (SPEC §4, the command's table). */
export function answerOf(failure: unknown): { line: string; exit: number } {
  if (failure instanceof LockRefused) return { line: "LOCK_REFUSED", exit: 2 };
  if (failure instanceof InstanceStands) return { line: "INSTANCE_STANDS", exit: 3 };
  if (failure instanceof TargetRefused) return { line: `TARGET_REFUSED reason=${failure.reason}`, exit: 4 };
  if (failure instanceof RemovalRefused) return { line: `REMOVAL_REFUSED ${oneLine(failure.message)}`, exit: 4 };
  // Every refusal of the install step (piece 5's SPEC §6): its reason says a role and a fault at most — never a secret.
  if (failure instanceof LoginsRefused) return { line: `LOGINS_REFUSED ${failure.reason}`, exit: 6 };
  // The auditor's call is refused as the install step is, with its own word (piece 13's SPEC §7.1).
  if (failure instanceof AuditorRefused) return { line: `AUDITOR_REFUSED ${failure.reason}`, exit: 6 };
  // The step of his sign-in is refused as the install step is, with its own word (piece 16's SPEC §4).
  if (failure instanceof CeoRefused) return { line: `CEO_REFUSED ${failure.reason}`, exit: 6 };
  return { line: oneLine(String(failure)), exit: 1 };
}
