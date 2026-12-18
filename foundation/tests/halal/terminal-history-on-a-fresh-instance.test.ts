import { describe } from "vitest";
import { signIn } from "../memory/fixtures/doors.ts";
import { instanceAt22 } from "../runs/fixtures/instance.ts";
import { orphanWaitAt22, separateWaits } from "./cases/decisions.ts";
import { otherStates } from "./cases/turns.ts";

describe("piece 25 — earlier waits and finishes at file 22", () => instanceAt22((test, sysid) => {
  signIn(test, sysid);
  otherStates(test, true);
  separateWaits(test, true);
  orphanWaitAt22(test);
}));
