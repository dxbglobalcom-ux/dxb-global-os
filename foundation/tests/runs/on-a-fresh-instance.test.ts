import { describe } from "vitest";
import { instance, instanceAt22 } from "./fixtures/instance.ts";
import { rows } from "./cases/rows.ts";
import { jobAlerts, law } from "./cases/law.ts";
import { beforeFirstStart, claims } from "./cases/claims.ts";
import { firstStarts, concurrentEnds } from "./cases/concurrent-ends.ts";
import { caps } from "./cases/caps.ts";
import { privateEnds } from "./cases/private-ends.ts";
import { endings } from "./cases/ends.ts";
import { fences } from "./cases/fences.ts";
import { atOnce } from "./cases/at-once.ts";
import { spending } from "./cases/spending.ts";
import { permissions } from "./cases/permissions.ts";

describe("piece 21 — runs, attempts and the claim", () => instance((test, sysid) => {
  beforeFirstStart(test);
  firstStarts(test);
  claims(test);
  law(test);
  endings(test);
  privateEnds(test);
  caps(test);
  fences(test);
  spending(test);
  atOnce(test);
  concurrentEnds(test);
  permissions(test, sysid);
  rows(test);
}));

describe("piece 21 — quiet release and delivery at 0022", () => instanceAt22(test => jobAlerts(test, true)));
