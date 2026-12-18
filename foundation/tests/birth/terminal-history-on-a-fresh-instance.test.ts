import { describe } from "vitest";
import { signIn } from "../memory/fixtures/doors.ts";
import { instanceAt22 } from "../runs/fixtures/instance.ts";
import { throughReview } from "./cases/before.ts";
import { mirroredCards } from "./cases/desk-cards.ts";
import { toolWaits } from "./cases/needs.ts";
import { finished } from "./cases/needs-finished.ts";
import { expanded, loads } from "./cases/parts.ts";
import { reassigned } from "./cases/replay.ts";

// These unconfigured histories predate release requests and completion terms.
describe("piece 24 — earlier waits and finishes at file 22", () => instanceAt22((test, sysid) => {
  signIn(test, sysid);
  throughReview(test);
  expanded(test);
  loads(test, true);
  reassigned(test, true);
  mirroredCards(test);
  toolWaits(test, true);
  finished(test, true);
}));
