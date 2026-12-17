import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { story } from "./cases/story.ts";
import { signIn } from "./fixtures/world.ts";

describe("piece 26 — story", () => instance((test, sysid) => {
  signIn(test, sysid);
  story(test);
}));
