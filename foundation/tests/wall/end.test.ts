import { trial } from "./fixtures/trial.ts";
for (const mode of ["close", "abort", "race", "killed", "starting", "none", "two"]) trial("end", "E End — " + mode, mode);
for (const room of ["hand", "head"]) trial("closed", "A Close during 30 starts — " + room, room);
trial("disk", "A Persistent scope at close permanently refuses collection", "stuck");
trial("end", "A Controller aborted before options ends the wall", "aborted");
trial("end", "A Two granted hands work and each omitted hand is refused", "partial");
