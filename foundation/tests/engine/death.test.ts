import { stops } from "./cases/stops.ts";
import { instance } from "../runs/fixtures/instance.ts";
import { deaths } from "./cases/death.ts";
import { service } from "./cases/unit.ts";
import { ends } from "./cases/ends.ts";

instance(test => {
  deaths(test);
  service(test);
  ends(test);
  stops(test);
});
