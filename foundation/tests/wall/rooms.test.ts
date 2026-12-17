import { trial } from "./fixtures/trial.ts";
for (const mode of ["file", "variable"]) trial("rooms", "B Both rooms — " + mode, mode);
trial("launch", "B Launch, scope ceilings and periodic and final looks");
for (const room of ["hand", "head"]) trial("sockets", "A Socket kinds and private VSOCK listener — " + room, room);
trial("allocation", "A Both rooms refuse fallocate without side effects and allow POSIX allocation");
