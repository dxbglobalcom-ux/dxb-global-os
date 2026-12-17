import { trial } from "./fixtures/trial.ts";
for (const mode of ["fields", "parents", "race", "thread", "hard", "link", "fifo"]) {
  trial("opening", "O Opening and input checks — " + mode, mode);
}
trial("failed-look", "O No residue when the first probe cannot start", "opening");
