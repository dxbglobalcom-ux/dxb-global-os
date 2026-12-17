import { trial } from "./fixtures/trial.ts";
for (const mode of ["kill", "term", "error", "done"]) trial("death", "E Runner death — " + mode, mode);
