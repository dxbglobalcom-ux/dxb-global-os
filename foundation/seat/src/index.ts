// The seat's trial (piece 12's SPEC, `.planning/quick/20261117-temel/stage-0/piece-12/SPEC.md`): the tool
// door served in the runner's own process, per-turn usage, and what a bare seat can reach — tried live,
// on demand. `trial.ts` is its command; this is what the command is made of.
export { codeOf, errorSaid } from "./finding.ts";
export { CANARY, DEFAULT_MODEL } from "./options.ts";
export { receiptLines, receiptOf } from "./receipt.ts";
export type { Receipt, Stamp } from "./receipt.ts";
export { newTrial, tryTheSeat } from "./the-trial.ts";
export type { Standing, Trial } from "./the-trial.ts";
