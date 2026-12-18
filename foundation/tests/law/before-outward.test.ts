import { describe } from "vitest";
import { signIn } from "../memory/fixtures/doors.ts";
import { instanceAt22 } from "../runs/fixtures/instance.ts";
import { atOnce } from "./cases/at-once.ts";
import { dependencies } from "./cases/dependencies.ts";
import { jobMatrix } from "./cases/pairs.ts";
import { delivery } from "./cases/questions.ts";
import { story } from "./cases/story.ts";

describe("piece 20 — the original release, approval and delivery moves at 0022", () => instanceAt22((test, sysid) => {
  signIn(test, sysid);
  jobMatrix(test, true);
  delivery(test);
  dependencies(test);
  atOnce(test);
  story(test);
}));
