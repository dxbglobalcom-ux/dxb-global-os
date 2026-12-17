import { instance } from "../runs/fixtures/instance.ts";
import { loss, missingAnswers } from "./cases/database.ts";
import { reconnect } from "./cases/reconnect.ts";

instance(test => {
  loss(test);
  missingAnswers(test);
  reconnect(test);
});
