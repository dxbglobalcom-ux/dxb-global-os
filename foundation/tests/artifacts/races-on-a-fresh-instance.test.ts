import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { sweep } from "./cases/sweep.ts";
import { races } from "./cases/races.ts";
import { signIn } from "./fixtures/world.ts";

describe("piece 26 — races", () => instance((test, sysid) => {
  signIn(test, sysid);
  races(test);
  sweep(test);
}));
