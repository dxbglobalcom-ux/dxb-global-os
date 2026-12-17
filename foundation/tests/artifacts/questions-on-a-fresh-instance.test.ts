import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { questions } from "./cases/questions.ts";
import { signIn } from "./fixtures/world.ts";

describe("piece 26 — questions", () => instance((test, sysid) => {
  signIn(test, sysid);
  questions(test);
}));
