import { signIn } from "../memory/fixtures/doors.ts";
import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { birthRows } from "./cases/table-births.ts";
import { tableCatalogue } from "./cases/table-catalogue.ts";
import { tableChecks } from "./cases/table-checks.ts";
import { tablePermissions } from "./cases/table-permissions.ts";
import { tableRows } from "./cases/table-rows.ts";

describe("piece 24 — the tables and the grants", () => instance((test, sysid) => {
  signIn(test, sysid);
  birthRows(test);
  tableRows(test);
  tableCatalogue(test);
  tableChecks(test);
  tablePermissions(test);
}));
