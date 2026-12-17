import { trial } from "./fixtures/trial.ts";
for (const mode of ["fields", "parents", "race", "thread", "hard", "link", "fifo"]) {
  trial("opening", "O Opening and input checks — " + mode, mode);
}
trial("opening", "A Opening below the 150 GiB reserve leaves nothing", "reserve");
trial("failed-look", "O No residue when the first probe cannot start", "opening");
trial("clearing", "A One failed clearing step preserves the first refusal and the other removals");
