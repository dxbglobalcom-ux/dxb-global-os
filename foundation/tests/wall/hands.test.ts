import { trial } from "./fixtures/trial.ts";
for (const mode of ["script", "lifetime", "edges", "retained", "output", "queue"]) trial("shell", "H Shell — " + mode, mode);
trial("held", "A Another hand holding both streams cannot delay the timed answer");
