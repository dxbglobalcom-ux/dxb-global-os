import { instance } from "../runs/fixtures/instance.ts";
import { startup } from "./cases/rest.ts";

instance(test => {
  startup(test);
});
