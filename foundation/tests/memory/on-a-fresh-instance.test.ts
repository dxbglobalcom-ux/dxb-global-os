import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { signIn } from "./fixtures/doors.ts";
import { boundary } from "./cases/boundary.ts";
import { proposing } from "./cases/proposing.ts";
import { workers } from "./cases/workers.ts";
import { net } from "./cases/net.ts";
import { decisions } from "./cases/decisions.ts";
import { reading } from "./cases/reading.ts";
import { events } from "./cases/events.ts";
import { rows } from "./cases/rows.ts";
import { catalogue } from "./cases/catalogue.ts";
import { permissions } from "./cases/permissions.ts";

describe("piece 23 — memory", () => instance((test, sysid) => {
  signIn(test, sysid);
  boundary(test);
  net(test);
  proposing(test);
  workers(test);
  decisions(test);
  events(test);
  permissions(test);
  catalogue(test);
  rows(test);
  reading(test);
}));
