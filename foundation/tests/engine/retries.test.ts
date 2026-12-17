import { instance } from "../runs/fixtures/instance.ts";
import { frameRetry } from "./cases/frame.ts";
import { mute } from "./cases/ends.ts";
import { again } from "./cases/collisions.ts";

instance(test => {
  frameRetry(test);
  mute(test);
  again(test);
});
