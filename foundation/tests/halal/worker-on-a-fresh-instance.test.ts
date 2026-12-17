import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { signIn } from "../memory/fixtures/doors.ts";
import { reports } from "./cases/reports.ts";
import { decisions } from "./cases/decisions.ts";
import { competing } from "./cases/competing.ts";
import { reconsideration } from "./cases/reconsideration.ts";
import { slices } from "./cases/slices.ts";

describe("piece 25 — a worker asks and only he decides", () => instance((test, sysid) => {
  signIn(test, sysid);
  reports(test);
  decisions(test);
  competing(test);
  slices(test);
  reconsideration(test);
}));
