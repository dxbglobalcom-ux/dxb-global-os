import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { catalogue, checks } from "./cases/tables-catalogue.ts";
import { doors } from "./cases/tables-doors.ts";
import { records } from "./cases/tables-rows.ts";
import { confirmedAnswers } from "./cases/confirmed.ts";
import { signIn } from "./fixtures/world.ts";

describe("piece 26 — the rows and grants", () => instance((test, sysid) => {
  signIn(test, sysid);
  catalogue(test);
  doors(test);
  confirmedAnswers(test);
  records(test);
  // The expressions run over the real records above, including both
  // kinds of desk input and a measured and an unmeasured tool call.
  checks(test);
}));
