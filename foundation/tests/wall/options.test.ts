import { trial } from "./fixtures/trial.ts";
for (const group of ["allowed", "environment", "refused"]) trial("options", "S Runtime options — " + group, group);
