import { trial } from "./fixtures/trial.ts";
for (const mode of ["close", "abort", "race", "killed", "starting", "none", "two"]) trial("end", "E End — " + mode, mode);
for (const room of ["hand", "head"]) trial("closed", "A Close during 30 starts — " + room, room);
