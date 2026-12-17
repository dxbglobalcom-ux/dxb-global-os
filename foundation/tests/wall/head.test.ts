import { trial } from "./fixtures/trial.ts";
for (const mode of ["stream", "noise", "inputs", "offers"]) trial("head", "S Direct runtime — " + mode, mode);
