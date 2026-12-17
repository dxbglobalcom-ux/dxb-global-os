import { describe } from "vitest";
import { signIn } from "../artifacts/fixtures/world.ts";
import { instance } from "../runs/fixtures/instance.ts";
import { closure } from "./cases/completion-site-close.ts";
import { corrections } from "./cases/completion-site-corrections.ts";
import { replies } from "./cases/completion-site-replies.ts";

describe("piece 27 — site acceptance and client corrections", () => instance((test, sysid) => {
  signIn(test, sysid);
  closure(test);
  replies(test);
  corrections(test);
}));
