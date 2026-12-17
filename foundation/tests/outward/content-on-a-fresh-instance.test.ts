import { describe } from "vitest";
import { signIn } from "../artifacts/fixtures/world.ts";
import { instance } from "../runs/fixtures/instance.ts";
import { binding } from "./cases/content-binding.ts";
import { faults } from "./cases/content-faults.ts";
import { limits } from "./cases/content-limits.ts";
import { matching } from "./cases/content-matching.ts";
import { privacy } from "./cases/content-privacy.ts";

describe("piece 27 — reading one exact delivery", () => instance((test, sysid) => {
  signIn(test, sysid);
  binding(test);
  matching(test);
  limits(test);
  faults(test);
  privacy(test);
}));
