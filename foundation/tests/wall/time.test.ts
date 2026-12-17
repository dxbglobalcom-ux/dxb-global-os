import { trial } from "./fixtures/trial.ts";
for (const mode of ["start", "shell", "head", "time"]) trial("fault", "H/S Bounds — " + mode, mode);
for (const spare of [2, 6, 9]) trial("descriptors", "A Launch with only " + spare + " descriptors free", String(spare));
