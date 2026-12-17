import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { hisAnswers } from "./cases/answers-his.ts";
import { signIn } from "./fixtures/world.ts";

describe("piece 26 — his choice and verdict", () => instance((test, sysid) => {
  signIn(test, sysid);
  hisAnswers(test);
}));
