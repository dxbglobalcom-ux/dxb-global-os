import { trial } from "./fixtures/trial.ts";

for (const mode of ["good", "early", "bad", "Agent", "Task"]) {
  trial("sdk", "S SDK query and in-process handler — " + mode, mode);
}
