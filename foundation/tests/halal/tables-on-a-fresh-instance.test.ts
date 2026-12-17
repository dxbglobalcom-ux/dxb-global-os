import { describe } from "vitest";
import { instance } from "../runs/fixtures/instance.ts";
import { catalogue, checks } from "./cases/catalogue.ts";
import { permissions } from "./cases/permissions.ts";
import { probes } from "./cases/row-probes.ts";

describe("piece 25 — the records and grants", () => instance(test => {
  catalogue(test);
  checks(test);
  permissions(test);
  probes(test);
}));
