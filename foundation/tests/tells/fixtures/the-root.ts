// Where piece 19's T4 takes the chain from (its SPEC §5 T4): the repository's own db/, found from this file's place
// and never from the working directory. The clean builds and the delivery over file 15 use it, the case of a word an
// event names runs it again, and the cases without the bench read its files from it. A red trial of the cases points
// this one line at a copy of db/ — in a working tree, never in a commit; the committed tests run against db/ alone.
import { REAL_ROOT } from "../../roles/fixtures/the-run.ts";

/** The chain root: the repository's own db/. */
export const THE_ROOT: string = REAL_ROOT;

/** `chain up` of that root, said as the house says it — no --root while the root is the repository's own. */
export const CHAIN_UP: readonly string[] = THE_ROOT === REAL_ROOT ? ["up"] : ["up", "--root", THE_ROOT];
