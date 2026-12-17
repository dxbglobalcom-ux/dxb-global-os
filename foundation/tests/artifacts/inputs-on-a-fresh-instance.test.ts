import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { inputs } from "./cases/inputs.ts";
import { signIn } from "./fixtures/world.ts";

describe("piece 26 — inputs", () => instance((test, sysid) => {
  signIn(test, sysid);
  inputs(test);
}));
