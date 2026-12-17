import { instance } from "../runs/fixtures/instance.ts";
import { starts } from "./cases/starts.ts";

instance(test => {
  starts(test);
});
