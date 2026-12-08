// The package's second entry, and no caller's contract (that is index.ts, whole): the bench's own Docker calls that
// make or remove, each handed the host lock, and the word that tells the work to stop. They stand here for one proof —
// that such a call keeps the host lock while it runs, its parent killed or not (piece 14's SPEC §6.2 item 4) — because
// a test reaches product code through its package: a path into this directory is an import no lock can protect.
// A removal made from here is checked by nothing: the bench's own removals go through selectRemovalTargets.

export { createBenchNetwork, removeBenchNetwork, removeContainer, removeVolume } from "./docker.ts";
export { stopTheWork } from "./run.ts";
