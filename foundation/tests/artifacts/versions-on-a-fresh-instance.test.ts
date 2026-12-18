import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { signIn } from "./fixtures/world.ts";
import { lists } from "./cases/versions-lists.ts";
import { afterPut, history } from "./cases/versions-history.ts";
import { afterCheck, checks } from "./cases/versions-checks.ts";
import { workers } from "./cases/versions-workers.ts";

describe("piece 26 — the bytes, their makers and their checks", () => instance((test, sysid) => {
  signIn(test, sysid);
  lists(test);
  afterPut(test);
  afterCheck(test);
  history(test);
  checks(test);
  workers(test);
}));
