import { instance } from "../runs/fixtures/instance.ts";
import { delivery } from "./cases/ends.ts";

instance(test => {
  delivery(test);
});
