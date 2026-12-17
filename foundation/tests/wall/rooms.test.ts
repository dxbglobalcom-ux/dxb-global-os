import { trial } from "./fixtures/trial.ts";
for (const mode of ["file", "variable"]) trial("rooms", "B Both rooms — " + mode, mode);
trial("launch", "B Launch, scope ceilings and periodic and final looks");
