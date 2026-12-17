import { trial } from "./fixtures/trial.ts";
for (const mode of ["control", "head-asked", "head-standing", "hand-asked", "hand-standing", "hand-half"]) {
  trial("death", mode === "control" ? "E Complete order leaves its mark" : "E Runner killed at " + mode, mode);
}
