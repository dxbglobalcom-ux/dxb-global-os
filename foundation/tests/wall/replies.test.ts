import { trial } from "./fixtures/trial.ts";
for (const mode of ["nothing", "nonsense", "excess", "wrong", "extra", "machine"]) trial("fault", "H File program — " + mode, mode);
