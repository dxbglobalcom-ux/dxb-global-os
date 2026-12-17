import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { foreignQuestion } from "./cases/questions.ts";
import { foreignWorker } from "./cases/versions-workers.ts";
import { signIn } from "./fixtures/world.ts";

// The foreign run permanently references the installer's service principal.
// Keep that login off the instances where Q1 and V9 need an unknown caller.
describe("piece 26 — another service opens the run", () => instance((test, sysid) => {
  signIn(test, sysid);
  foreignQuestion(test);
  foreignWorker(test);
}));
