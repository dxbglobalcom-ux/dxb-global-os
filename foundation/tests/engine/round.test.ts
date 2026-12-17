import { instance } from "../runs/fixtures/instance.ts";
import { rounds } from "./cases/round.ts";
import { capacity } from "./cases/capacity.ts";
import { catalogue, composite } from "./cases/catalogue.ts";
import { collisions } from "./cases/collisions.ts";
import { reports } from "./cases/reports.ts";

instance(test => {
  rounds(test);
  capacity(test);
  catalogue(test);
  composite(test);
  collisions(test);
  reports(test);
});
