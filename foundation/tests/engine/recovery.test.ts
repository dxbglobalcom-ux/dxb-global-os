import { instance } from "../runs/fixtures/instance.ts";
import { loss, missingAnswers } from "./cases/database.ts";

instance(test => {
  loss(test);
  missingAnswers(test);
});
