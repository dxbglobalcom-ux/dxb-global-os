import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { signIn } from "../memory/fixtures/doors.ts";
import { cost } from "./cases/cost.ts";
import { form } from "./cases/form.ts";
import { stacking } from "./cases/stacking.ts";
import { matching } from "./cases/matching.ts";
import { rulings } from "./cases/rulings.ts";
import { lifecycle, together } from "./cases/signing.ts";

describe("piece 25 — rulings and the code step", () => instance((test, sysid) => {
  signIn(test, sysid);
  form(test);
  stacking(test);
  matching(test);
  cost(test);
  lifecycle(test);
  rulings(test);
  together(test);
}));
