import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { signIn } from "../memory/fixtures/doors.ts";
import { words } from "./cases/desk.ts";
import { cards } from "./cases/desk-cards.ts";
import { slices } from "./cases/desk-slices.ts";

describe("piece 24 — the first desk", () => instance((test, sysid) => {
  signIn(test, sysid);
  words(test);
  cards(test);
  slices(test);
}));
