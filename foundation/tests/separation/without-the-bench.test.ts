import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll } from "vitest";
import { theRefusalAtItsObjectCases } from "./cases/attempts-refusal-at-its-object.ts";
import { theCheckCases } from "./cases/text-check-pure.ts";
import { theRealTextCases } from "./cases/text-real.ts";
import { theRealTextsPublicLinesOutside } from "./cases/text-real-public-outside.ts";
import { UNREADABLE, refusalCases } from "./cases/text-refusals.ts";

// Piece 7's SPEC §6 A, and §6 B.3 — which reads a file and no bench: the check as a pure function on texts written
// by hand, the command's refusals before any connection and its usage lines, and the real text held to §4's form, to
// the measurement of §3 and to the committed snapshot. Every file a case writes lies in a temporary directory outside
// the repository. Since piece 16's audit, the matcher of a refusal at the object, held on attempts written by hand
// (cases/attempts-refusal-at-its-object.ts).

const scratch = mkdtempSync(join(tmpdir(), "dxb-foundation-separation-"));
afterAll(() => {
  try {
    chmodSync(join(scratch, UNREADABLE), 0o600);
  } catch {
    // Not made: the case that makes it did not run.
  }
  rmSync(scratch, { recursive: true, force: true });
});

theCheckCases();
refusalCases(() => scratch);
theRealTextCases();
theRealTextsPublicLinesOutside();
theRefusalAtItsObjectCases();
