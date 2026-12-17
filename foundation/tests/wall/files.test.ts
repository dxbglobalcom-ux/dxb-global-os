import { trial } from "./fixtures/trial.ts";
for (const mode of ["text", "images"]) trial("read", "H File pages — " + mode, mode);
for (const mode of ["links", "replace", "atomic"]) trial("files", "H File tools — " + mode, mode);
