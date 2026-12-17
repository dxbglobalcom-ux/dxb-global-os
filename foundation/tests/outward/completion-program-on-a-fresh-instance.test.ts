import { describe } from "vitest";
import { signIn } from "../artifacts/fixtures/world.ts";
import { instance } from "../runs/fixtures/instance.ts";
import { commissionedPrograms } from "./cases/completion-program-client.ts";
import { programReports } from "./cases/completion-program.ts";

describe("piece 27 — the program checked, used or accepted", () => instance((test, sysid) => {
  signIn(test, sysid);
  programReports(test);
  commissionedPrograms(test);
}));
