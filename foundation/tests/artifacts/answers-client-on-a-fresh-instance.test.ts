import { describe } from "vitest";
import { instanceAt22 } from "../runs/fixtures/instance.ts";
import { clientAnswers } from "./cases/answers-client.ts";
import { signIn } from "./fixtures/world.ts";
import { terminalVerdict } from "./cases/answers-his.ts";
import { crossClientAt22 } from "./cases/answers-races.ts";
import { voicesAt22, refusalAt22 } from "./cases/letters.ts";
import { waits, missingToolAt22 } from "./cases/questions.ts";
import { gates } from "./cases/gates.ts";
import { rounds } from "./cases/gate-rounds.ts";
import { handoff } from "./cases/races.ts";
import { sweep } from "./cases/sweep.ts";
import { questionRowsAt22 } from "./cases/tables-rows.ts";
import { afterPut } from "./cases/versions-history.ts";
import { afterCheck } from "./cases/versions-checks.ts";

// At file 22 an unconfigured gate could ask without any sending. Keep
// its exact history, including repeat questions on the very same version.
describe("piece 26 — the client’s words at file 22", () => instanceAt22((test, sysid) => {
  signIn(test, sysid);
  clientAnswers(test);
  crossClientAt22(test);
  waits(test, ["approval"]);
  missingToolAt22(test);
  gates(test, ["approval"]);
  rounds(test, ["approval"]);
  handoff(test, ["approval"]);
  sweep(test, ["approval"]);
  voicesAt22(test);
  refusalAt22(test);
  terminalVerdict(test, true);
  afterPut(test);
  afterCheck(test, true);
  questionRowsAt22(test);
}));
