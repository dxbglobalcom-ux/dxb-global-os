import { trial } from "./fixtures/trial.ts";
for (const mode of ["tasks", "file", "memory", "entries", "space"]) trial("ceilings", "H Limit — " + mode, mode);
trial("failed-look", "H A disk stop reaches a running file hand", "file");
trial("failed-look", "H A stalled periodic measurement ends the wall", "periodic");
