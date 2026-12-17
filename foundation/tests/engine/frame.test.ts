import { instance } from "../runs/fixtures/instance.ts";
import { frames } from "./cases/frame.ts";

instance(test => {
  frames(test);
});
