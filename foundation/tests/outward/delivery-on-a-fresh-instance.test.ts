import { describe } from "vitest";
import { signIn } from "../artifacts/fixtures/world.ts";
import { instance } from "../runs/fixtures/instance.ts";
import { answerInput } from "./cases/delivery-answer-input.ts";
import { client } from "./cases/delivery-client.ts";
import { desk } from "./cases/delivery-desk.ts";
import { story } from "./cases/delivery-story.ts";
import { interrupted, voids } from "./cases/delivery-voids.ts";
import { waits } from "./cases/delivery-waits.ts";

describe("piece 27 — exact deliveries", () => instance((test, sysid) => {
  signIn(test, sysid);
  story(test);
  desk(test);
  answerInput(test);
  waits(test);
  voids(test);
  interrupted(test);
  client(test);
}));
