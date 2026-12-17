import { describe } from "vitest";
import { signIn } from "../artifacts/fixtures/world.ts";
import { instance } from "../runs/fixtures/instance.ts";
import { decisions } from "./cases/authority-decision.ts";
import { identity } from "./cases/authority-identity.ts";
import { autonomous } from "./cases/authority-probe.ts";
import { races } from "./cases/authority-races.ts";
import { classifier } from "./cases/authority-route.ts";
import { workers } from "./cases/authority-workers.ts";

describe("piece 27 — authority, identity and atomic release", () => instance((test, sysid) => {
  signIn(test, sysid);
  classifier(test);
  autonomous(test);
  workers(test);
  identity(test);
  decisions(test);
  races(test);
}));
