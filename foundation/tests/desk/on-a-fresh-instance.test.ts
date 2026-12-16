import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { rows } from "./cases/rows.ts";
import { doors } from "./cases/doors.ts";
import { writers } from "./cases/writers.ts";
import { validation } from "./cases/validation.ts";
import { requests } from "./cases/requests.ts";
import { slice } from "./cases/slice.ts";
import { history } from "./cases/history.ts";
import { notes } from "./cases/notes.ts";
import { separation } from "./cases/separation.ts";
import { expired } from "./cases/expired.ts";
import { races } from "./cases/races.ts";
import { permissions } from "./cases/permissions.ts";

describe("piece 22 — the desk", () => instance((test, sysid) => {
  rows(test);
  doors(test);
  writers(test);
  validation(test);
  requests(test);
  slice(test);
  notes(test);
  history(test);
  separation(test);
  expired(test);
  races(test);
  permissions(test, sysid);
}));
