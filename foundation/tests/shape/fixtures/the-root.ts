// Where piece 17's tests take the chain from (its SPEC §5 T1): the repository's own db/, found from this file's place
// and never from the working directory. Every instance of this directory is built from it, the vocabularies' files are
// read from it, and the copies T1.10 makes are made of it. A red trial of the cases points this one line at a copy of
// db/ with one constraint taken out — in a working tree, never in a commit; the committed tests run against db/ alone.
import { REAL_ROOT } from "../../roles/fixtures/the-run.ts";

/** The chain root: the repository's own db/. */
export const THE_ROOT: string = REAL_ROOT;

/** `chain up` of that root, said as the house says it — no --root while the root is the repository's own. */
export const CHAIN_UP: readonly string[] = THE_ROOT === REAL_ROOT ? ["up"] : ["up", "--root", THE_ROOT];
