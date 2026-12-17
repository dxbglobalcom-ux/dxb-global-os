import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { clientAnswers } from "./cases/answers-client.ts";
import { signIn } from "./fixtures/world.ts";

describe("piece 26 — the client’s words", () => instance((test, sysid) => {
  signIn(test, sysid);
  clientAnswers(test);
}));
