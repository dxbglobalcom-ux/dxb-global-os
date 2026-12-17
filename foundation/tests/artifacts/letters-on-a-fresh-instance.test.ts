import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { letters } from "./cases/letters.ts";
import { signIn } from "./fixtures/world.ts";

describe("piece 26 — letters", () => instance((test, sysid) => {
  signIn(test, sysid);
  letters(test);
}));
