import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { rounds } from "./cases/gate-rounds.ts";
import { additionalGates, gates } from "./cases/gates.ts";
import { signIn } from "./fixtures/world.ts";

describe("piece 26 — gates", () => instance((test, sysid) => {
  signIn(test, sysid);
  gates(test);
  additionalGates(test);
  rounds(test);
}));
