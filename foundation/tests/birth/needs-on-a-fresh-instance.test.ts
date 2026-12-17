import { signIn } from "../memory/fixtures/doors.ts";
import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { needs } from "./cases/needs.ts";
import { finished } from "./cases/needs-finished.ts";
import { lastInstant } from "./cases/needs-races.ts";
import { signing } from "./cases/signing.ts";

describe("piece 24 — needs", () => instance((test, sysid) => {
  signIn(test, sysid);
  needs(test);
  signing(test);
  finished(test);
  lastInstant(test);
}));
