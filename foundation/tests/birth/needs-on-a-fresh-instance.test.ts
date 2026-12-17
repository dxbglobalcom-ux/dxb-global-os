import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { needs } from "./cases/needs.ts";
import { signing } from "./cases/signing.ts";

describe("piece 24 — needs", () => instance(test => {
  needs(test);
  signing(test);
}));
