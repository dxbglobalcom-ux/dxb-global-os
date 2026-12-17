import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { answerRaces } from "./cases/answers-races.ts";
import { signIn } from "./fixtures/world.ts";

describe("piece 26 — answers at once", () => instance((test, sysid) => {
  signIn(test, sysid);
  answerRaces(test);
}));
