import { trial } from "./fixtures/trial.ts";
for (const mode of ["stream", "noise", "inputs", "offers"]) trial("head", "S Direct runtime — " + mode, mode);
for (const mode of ["minute", "separators", "embedded"]) trial("lines", "A Runtime output — " + mode, mode);
trial("grants", "A StructuredOutput is required exactly when outputFormat is given");
