// The contract of @dxb-foundation/bench-command, whole (piece 13's SPEC §8.7): everything a caller may use is exported here.

export type { Called, Ran } from "./starter.ts";
export { startClosed } from "./starter.ts";

export type { Witness, WitnessSummary } from "./witness.ts";
export { theWitness } from "./witness.ts";

export type { Looks, Texts } from "./look.ts";
export { theLook } from "./look.ts";

export type { World } from "./world.ts";
export { theRealWorld } from "./world.ts";

export type { Ended } from "./command.ts";
export { theBenchCommand } from "./command.ts";

export { toldToStop } from "./stop.ts";

export { wordsOf } from "./words.ts";
