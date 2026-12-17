import { trial } from "./fixtures/trial.ts";
for (const mode of ["start", "shell", "head", "time"]) trial("fault", "H/S Bounds — " + mode, mode);
