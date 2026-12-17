import { instance } from "../runs/fixtures/instance.ts";
import { rest } from "./cases/rest.ts";

instance(test => {
  rest(test);
});
