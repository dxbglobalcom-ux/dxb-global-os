import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { signIn } from "../memory/fixtures/doors.ts";
import { intake } from "./cases/intake.ts";
import { allowance } from "./cases/allowance.ts";
import { atomic } from "./cases/atomic.ts";
import { parts } from "./cases/parts.ts";

describe("piece 25 — birth and the first part", () => instance((test, sysid) => {
  signIn(test, sysid);
  intake(test);
  allowance(test);
  atomic(test);
  parts(test);
}));
