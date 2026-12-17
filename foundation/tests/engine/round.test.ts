import { instance } from "../runs/fixtures/instance.ts";
import { rounds } from "./cases/round.ts";
import { capacity } from "./cases/capacity.ts";
import { catalogue } from "./cases/catalogue.ts";
import { collisions } from "./cases/collisions.ts";

instance(test => {
  rounds(test);
  capacity(test);
  catalogue(test);
  collisions(test);
});
