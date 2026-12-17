import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { signIn } from "../memory/fixtures/doors.ts";
import { reports } from "./cases/reports.ts";
import { decisions } from "./cases/decisions.ts";
import { competing } from "./cases/competing.ts";
import { witnesses } from "./cases/witnesses.ts";
import { quotations } from "./cases/quotations.ts";
import { slices } from "./cases/slices.ts";

describe("piece 25 — the worker reads the order under his rulings", () => instance((test, sysid) => {
  signIn(test, sysid);
  reports(test);
  decisions(test);
  competing(test);
  slices(test);
  witnesses(test);
  quotations(test);
}));
