import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { signIn } from "./fixtures/world.ts";
import { racing } from "./cases/versions-racing.ts";
import { locks } from "./cases/versions-locks.ts";

describe("piece 26 — the worker doors while another session acts", () => instance((test, sysid) => {
  signIn(test, sysid);
  racing(test);
  locks(test);
}));
