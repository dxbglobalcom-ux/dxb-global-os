import { describe } from "vitest";
import { instance } from "./fixtures/instance.ts";
import { rows } from "./cases/rows.ts";
import { law } from "./cases/law.ts";
import { claims } from "./cases/claims.ts";
import { endings } from "./cases/ends.ts";
import { fences } from "./cases/fences.ts";
import { atOnce } from "./cases/at-once.ts";
import { spending } from "./cases/spending.ts";
import { permissions } from "./cases/permissions.ts";

describe("piece 21 — runs, attempts and the claim", () => instance((test, sysid) => {
  claims(test); // The first case sees the unstarted engine.
  law(test);
  endings(test);
  fences(test);
  spending(test);
  atOnce(test);
  permissions(test, sysid);
  rows(test);
}));
